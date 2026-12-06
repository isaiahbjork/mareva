// WebGL photo reveal for the Tide Table: a single quad, two textures, a noisy "tide-edge" wipe and a
// ripple displacement that follows cursor velocity. Raw WebGL1 (~3 KB gzip) instead of three.js (~150 KB),
// because one textured plane does not need a scene graph. Loaded lazily when the menu nears the viewport.

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D uA, uB;
uniform float uMix, uShow, uTime;
uniform vec2 uVel;
const float B = .0968; // bleed: canvas is 124% of the photo box
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return n(p)*.6 + n(p*2.1+3.7)*.3 + n(p*4.3+1.3)*.1; }
void main(){
  vec2 uv = (v - B) / (1. - 2.*B);
  uv.y = 1. - uv.y;
  // bend the plane with the cursor's velocity, like a photo dragged through water
  uv.x -= uVel.x * .10 * sin(clamp(uv.y,0.,1.) * 3.14159);
  uv.y -= uVel.y * .10 * sin(clamp(uv.x,0.,1.) * 3.14159);
  float nz = fbm(uv * 3.2 + vec2(uTime * .15, -uTime * .08));
  // reveal: a ragged tide edge grows out from the centre
  float d = length((uv - .5) * vec2(1., 1.25));
  float edge = uShow * 1.35 - d * 1.5 - nz * .35 + .12;
  float mask = smoothstep(0., .045, edge);
  float inBox = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
  float ring = smoothstep(.22, 0., abs(edge - .03)) * (1. - uShow * .7);
  vec2 disp = (uv - .5) * ring * .09 + (vec2(nz) - .5) * .05 * (1. - uShow);
  // photo swap: a wave line sweeps left to right
  float t = smoothstep(0., 1., uMix * 1.6 - uv.x * .45 - nz * .25 + .05);
  float sweep = smoothstep(.25, 0., abs(t - .5)) * (1. - abs(uMix - .5) * 2.);
  vec2 dv = vec2(0., (nz - .5) * .12 * sweep);
  vec3 ca = texture2D(uA, clamp(uv + disp + dv * (1. + t), 0., 1.)).rgb;
  vec3 cb = texture2D(uB, clamp(uv + disp - dv * (2. - t), 0., 1.)).rgb;
  vec3 c = mix(ca, cb, t);
  // a thin coral rim on the advancing edge (the accent, once)
  float rim = smoothstep(.0, .02, edge) - smoothstep(.02, .05, edge);
  c = mix(c, vec3(.886, .447, .357), rim * .85 * (1. - smoothstep(.85, 1., uShow)));
  float a = mask * inBox;
  gl_FragColor = vec4(c * a, a);
}`;

export function createGL(box, { gsap }) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k) => gl.getUniformLocation(prog, k);
  const u = { A: U('uA'), B: U('uB'), mix: U('uMix'), show: U('uShow'), time: U('uTime'), vel: U('uVel') };
  gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1);
  box.prepend(canvas);

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  addEventListener('resize', resize);

  // textures
  const cache = new Map();
  const blank = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([13, 42, 46, 255]));
  const load = (url) => {
    if (cache.has(url)) return cache.get(url);
    const pr = new Promise((res, rej) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        res(t);
      };
      im.onerror = rej;
      im.src = url;
    });
    cache.set(url, pr);
    return pr;
  };

  const state = { mix: 0, show: 0, vx: 0, vy: 0, tvx: 0, tvy: 0 };
  let texA = blank, texB = blank, want = null, running = false, t0 = performance.now();
  const bind = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB); };
  const frame = (now) => {
    state.vx += (state.tvx - state.vx) * 0.12; state.vy += (state.tvy - state.vy) * 0.12;
    state.tvx *= 0.85; state.tvy *= 0.85;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    bind();
    gl.uniform1f(u.mix, state.mix); gl.uniform1f(u.show, state.show);
    gl.uniform1f(u.time, (now - t0) / 1000); gl.uniform2f(u.vel, state.vx, state.vy);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // the loop stops itself once hidden and still (no idle GPU work)
    if (state.show > 0.001 || Math.abs(state.vx) + Math.abs(state.vy) > 0.001) requestAnimationFrame(frame);
    else { running = false; gl.clear(gl.COLOR_BUFFER_BIT); }
  };
  const kick = () => { if (!running && !document.hidden) { running = true; requestAnimationFrame(frame); } };

  let showTween, mixTween;
  return {
    preload: (url) => load(url).catch(() => {}),
    velocity(dx, dy) { state.tvx = Math.max(-1, Math.min(1, state.tvx + dx / 120)); state.tvy = Math.max(-1, Math.min(1, state.tvy + dy / 120)); kick(); },
    async show(url) {
      want = url;
      const tex = await load(url).catch(() => null);
      if (!tex || want !== url) return;
      kick();
      if (state.show < 0.05) {
        mixTween?.kill(); texA = tex; state.mix = 0;
        showTween?.kill();
        showTween = gsap.to(state, { show: 1, duration: 1.1, ease: 'expo.out' });
      } else {
        showTween?.kill();
        showTween = gsap.to(state, { show: 1, duration: 0.6, ease: 'expo.out' });
        if (state.mix > 0) { texA = texB; state.mix = 0; }
        texB = tex;
        mixTween?.kill();
        mixTween = gsap.to(state, { mix: 1, duration: 0.85, ease: 'power3.inOut', onComplete: () => { texA = texB; state.mix = 0; } });
      }
    },
    hide() {
      want = null;
      showTween?.kill();
      showTween = gsap.to(state, { show: 0, duration: 0.55, ease: 'power2.in' });
      kick();
    },
  };
}
