function e(e,{gsap:t}){let n=document.createElement(`canvas`),r=n.getContext(`webgl`,{premultipliedAlpha:!0,antialias:!1,alpha:!0,powerPreference:`low-power`});if(!r)return null;let i=(e,t)=>{let n=r.createShader(e);if(r.shaderSource(n,t),r.compileShader(n),!r.getShaderParameter(n,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(n));return n},a=r.createProgram();if(r.attachShader(a,i(r.VERTEX_SHADER,`attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`)),r.attachShader(a,i(r.FRAGMENT_SHADER,`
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
}`)),r.linkProgram(a),!r.getProgramParameter(a,r.LINK_STATUS))return null;r.useProgram(a);let o=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,o),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),r.STATIC_DRAW);let s=r.getAttribLocation(a,`p`);r.enableVertexAttribArray(s),r.vertexAttribPointer(s,2,r.FLOAT,!1,0,0);let c=e=>r.getUniformLocation(a,e),l={A:c(`uA`),B:c(`uB`),mix:c(`uMix`),show:c(`uShow`),time:c(`uTime`),vel:c(`uVel`)};r.uniform1i(l.A,0),r.uniform1i(l.B,1),e.prepend(n);let u=()=>{let e=Math.min(devicePixelRatio||1,1.5),t=n.getBoundingClientRect();n.width=Math.round(t.width*e),n.height=Math.round(t.height*e),r.viewport(0,0,n.width,n.height)};u(),addEventListener(`resize`,u);let d=new Map,f=r.createTexture();r.bindTexture(r.TEXTURE_2D,f),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,new Uint8Array([13,42,46,255]));let p=e=>{if(d.has(e))return d.get(e);let t=new Promise((t,n)=>{let i=new Image;i.decoding=`async`,i.onload=()=>{let e=r.createTexture();r.bindTexture(r.TEXTURE_2D,e),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,i),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),t(e)},i.onerror=n,i.src=e});return d.set(e,t),t},m={mix:0,show:0,vx:0,vy:0,tvx:0,tvy:0},h=f,g=f,_=null,v=!1,y=performance.now(),b=()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,h),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,g)},x=e=>{m.vx+=(m.tvx-m.vx)*.12,m.vy+=(m.tvy-m.vy)*.12,m.tvx*=.85,m.tvy*=.85,r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),b(),r.uniform1f(l.mix,m.mix),r.uniform1f(l.show,m.show),r.uniform1f(l.time,(e-y)/1e3),r.uniform2f(l.vel,m.vx,m.vy),r.drawArrays(r.TRIANGLE_STRIP,0,4),m.show>.001||Math.abs(m.vx)+Math.abs(m.vy)>.001?requestAnimationFrame(x):(v=!1,r.clear(r.COLOR_BUFFER_BIT))},S=()=>{!v&&!document.hidden&&(v=!0,requestAnimationFrame(x))},C,w;return{preload:e=>p(e).catch(()=>{}),velocity(e,t){m.tvx=Math.max(-1,Math.min(1,m.tvx+e/120)),m.tvy=Math.max(-1,Math.min(1,m.tvy+t/120)),S()},async show(e){_=e;let n=await p(e).catch(()=>null);n&&_===e&&(S(),m.show<.05?(w?.kill(),h=n,m.mix=0,C?.kill(),C=t.to(m,{show:1,duration:1.1,ease:`expo.out`})):(C?.kill(),C=t.to(m,{show:1,duration:.6,ease:`expo.out`}),m.mix>0&&(h=g,m.mix=0),g=n,w?.kill(),w=t.to(m,{mix:1,duration:.85,ease:`power3.inOut`,onComplete:()=>{h=g,m.mix=0}})))},hide(){_=null,C?.kill(),C=t.to(m,{show:0,duration:.55,ease:`power2.in`}),S()}}}export{e as createGL};