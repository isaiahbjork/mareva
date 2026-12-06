// The Tide Table: today's menu drawn along a tide line, with photo reveals.
// - 768px and up: pinned, vertical scroll moves the track sideways (GSAP ScrollTrigger); the line draws itself to a
//   coral pen at the reading point, and its height is fitted to the screen so the dishes use the whole chart.
// - Under 768px: no pin. The same markup becomes a list, the line runs down the left edge through a dot per dish and
//   draws itself as you read.
// - Reduced motion (wide): a native sideways scroller with the same markup.
// Photos: every dish shows a small thumbnail; hover, focus or tap brings up the large one through a WebGL ripple
// (CSS crossfade fallback), placed on the far side of the line from the dish so it never covers what you read.

export function initTide(ctx) {
  const { gsap, ScrollTrigger, reduce } = ctx;
  const section = document.querySelector('[data-tide]');
  if (!section) return;
  const pin = section.querySelector('[data-tide-pin]');
  const viewport = section.querySelector('[data-tide-viewport]');
  const track = section.querySelector('[data-tide-track]');
  const list = track.querySelector('.tide_list');
  const svg = section.querySelector('[data-tide-wave]');
  const P = (k) => svg.querySelector(`[data-tide-${k}]`);
  const line = P('line'), lineBg = P('line-bg'), water = P('water'), pen = P('pen');
  const bar = section.querySelector('[data-tide-progress]');
  const heads = [...list.querySelectorAll('.tide_group-head')];
  const links = [...section.querySelectorAll('[data-group-link]')];
  const dishes = [...list.querySelectorAll('.tide_dish')];
  const items = [...list.querySelectorAll('.tide_item')];
  const narrow = matchMedia('(max-width: 767px)');
  const navH = () => document.querySelector('[data-nav]')?.offsetHeight || 64;
  let mode = '', reveal = null, st = null, tween = null, listST = null;

  const smooth = (pts) => {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  };
  let lut = [], len = 0, D = 0;
  const setPath = (pts, waterD, axis) => {
    const d = smooth(pts);
    line.setAttribute('d', d); lineBg.setAttribute('d', d); water.setAttribute('d', waterD(d));
    len = line.getTotalLength();
    line.style.strokeDasharray = `${len} ${len}`;
    lut = [];
    for (let i = 0; i <= 160; i++) { const l = (len * i) / 160; const p = line.getPointAtLength(l); lut.push([axis === 'x' ? p.x : p.y, l]); }
  };
  const lenAt = (v) => {
    if (!lut.length || v <= lut[0][0]) return 0;
    for (let i = 1; i < lut.length; i++) if (lut[i][0] >= v) { const [a, la] = lut[i - 1], [b, lb] = lut[i]; return la + ((v - a) / (b - a || 1)) * (lb - la); }
    return len;
  };
  const penAt = (l) => { line.style.strokeDashoffset = String(len - l); const p = line.getPointAtLength(l); pen.setAttribute('cx', p.x); pen.setAttribute('cy', p.y); };
  const setCurrent = (g) => links.forEach((a) => (a.dataset.groupLink === g ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));

  // ---------- sideways chart (pin and static) ----------
  let shift = 0;
  function layoutH() {
    const W = track.scrollWidth, H = viewport.clientHeight;
    D = Math.max(0, W - viewport.clientWidth);
    // fit the tide to the screen: the tallest card plus its tick sits about 20px under the top of the chart
    const ch = Math.max(...dishes.map((d) => d.offsetHeight));
    const tick = list.querySelector('.tide_tick')?.offsetHeight || 20;
    const amp = Math.round(Math.max(22, Math.min(150, H / 2 - ch - tick - 6 - 20)));
    section.style.setProperty('--amp', `${amp}px`);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mid = H / 2, pts = [[0, mid]];
    for (const el of list.children) {
      const x = list.offsetLeft + el.offsetLeft;
      if (el.classList.contains('tide_group-head')) pts.push([x, mid]);
      else pts.push([x + 12, el.classList.contains('is-up') ? mid - amp : mid + amp]);
    }
    pts.push([W, mid]);
    setPath(pts, (d) => `${d} L${W},${H} L0,${H} Z`, 'x');
  }
  function drawH(x) {
    shift = x;
    penAt(lenAt(x + viewport.clientWidth * 0.62));
    bar.style.transform = `scaleX(${D ? x / D : 1})`;
    let cur = heads[0];
    for (const h of heads) if (list.offsetLeft + h.offsetLeft <= x + viewport.clientWidth * 0.5) cur = h;
    setCurrent(cur.dataset.group);
    reveal?.onTrackMove(x);
  }

  // ---------- list (phones) ----------
  const RAIL = () => svg.clientWidth || 36;
  const naturalTop = (el) => { const prev = el.previousElementSibling; const mt = parseFloat(getComputedStyle(el).marginTop) || 0; return (prev ? prev.offsetTop + prev.offsetHeight : 0) + mt; };
  function layoutV() {
    const H = track.offsetHeight, R = RAIL();
    svg.setAttribute('viewBox', `0 0 ${R} ${H}`);
    const lo = 8, hi = R - 10, midX = (lo + hi) / 2;
    const pts = [];
    for (const el of list.children) {
      if (el.classList.contains('tide_group-head')) { pts.push([midX, list.offsetTop + naturalTop(el) + 18]); continue; }
      const thumb = el.querySelector('.tide_thumb');
      const dy = thumb ? thumb.offsetTop + thumb.offsetHeight / 2 : 48;
      const x = el.classList.contains('is-up') ? lo : hi;
      el.style.setProperty('--dot', `${dy}px`);
      el.style.setProperty('--dx', `${x}px`);
      pts.push([x, list.offsetTop + el.offsetTop + dy]);
    }
    pts.push([midX, H]);
    setPath(pts, (d) => `${d} L0,${H} L0,${pts[0][1]} Z`, 'y');
  }
  function drawV() {
    const top = track.getBoundingClientRect().top;
    penAt(lenAt(innerHeight * 0.62 - top));
    let cur = heads[0];
    for (const h of heads) if (list.getBoundingClientRect().top + naturalTop(h) <= navH() + 80) cur = h;
    setCurrent(cur.dataset.group);
    reveal?.onListScroll();
  }

  // ---------- modes ----------
  function teardown() {
    if (st) { st.kill(true); tween?.kill(); st = tween = null; }
    if (listST) { listST.kill(); listST = null; }
    gsap.set(track, { clearProps: 'transform' });
    section.classList.remove('is-static', 'is-list');
    items.forEach((el) => { el.style.removeProperty('--dot'); el.style.removeProperty('--dx'); });
    section.style.removeProperty('--amp');
    viewport.removeAttribute('role'); viewport.removeAttribute('aria-label'); viewport.setAttribute('tabindex', '-1');
  }
  function setup() {
    teardown();
    reveal?.hide();
    mode = narrow.matches ? 'list' : reduce ? 'static' : 'pin';
    if (mode === 'pin') {
      layoutH();
      tween = gsap.to(track, {
        x: () => -D, ease: 'none',
        scrollTrigger: {
          trigger: section, pin, start: 'top top', anticipatePin: 1, invalidateOnRefresh: true, scrub: 0.6,
          end: () => `+=${Math.min(D, innerHeight * 3.6)}`,
          onRefreshInit: () => gsap.set(track, { x: 0 }),
          onRefresh: () => { layoutH(); drawH(-gsap.getProperty(track, 'x')); },
        },
        onUpdate: () => drawH(-gsap.getProperty(track, 'x')),
      });
      st = tween.scrollTrigger;
      drawH(0);
    } else if (mode === 'static') {
      section.classList.add('is-static');
      viewport.setAttribute('tabindex', '0');
      viewport.setAttribute('role', 'region');
      viewport.setAttribute('aria-label', 'Today’s menu, scroll sideways');
      layoutH(); drawH(viewport.scrollLeft);
    } else {
      section.classList.add('is-list');
      layoutV();
      listST = ScrollTrigger.create({ trigger: list, start: 'top bottom', end: 'bottom top', onUpdate: drawV, onRefresh: () => { layoutV(); drawV(); } });
      drawV();
    }
  }
  setup();
  narrow.addEventListener('change', () => { setup(); ScrollTrigger.refresh(); });
  viewport.addEventListener('scroll', () => { if (mode === 'static') drawH(viewport.scrollLeft); }, { passive: true });
  addEventListener('resize', () => { if (mode === 'static') { layoutH(); drawH(viewport.scrollLeft); } });
  // focus must never scroll the clipped containers of the pinned chart
  [viewport, pin, section].forEach((el) => el.addEventListener('scroll', () => { if (mode === 'pin') { el.scrollLeft = 0; el.scrollTop = 0; } }));

  // scroll so that track-x position `x` sits at the reading point (sideways modes)
  const goTo = (x, immediate) => {
    x = Math.max(0, Math.min(D, x));
    if (mode === 'static') return viewport.scrollTo({ left: x, behavior: immediate || reduce ? 'auto' : 'smooth' });
    ctx.scrollTo(st.start + (x / D) * (st.end - st.start), { immediate });
  };
  // section tabs. stopPropagation keeps Lenis's anchor handler from also scrolling to the (off-screen) group head
  links.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const h = document.getElementById(`tide-${a.dataset.groupLink}`);
    if (mode === 'list') {
      const y = list.getBoundingClientRect().top + scrollY + naturalTop(h) - navH();
      ctx.scrollTo(Math.round(y));
    } else goTo(list.offsetLeft + h.offsetLeft - 24);
    setCurrent(a.dataset.groupLink);
  }));
  // keyboard: a focused dish is brought to the reading point
  list.addEventListener('focusin', (e) => {
    if (mode === 'list') return;
    const item = e.target.closest('.tide_item, .tide_group-head');
    if (!item || !e.target.matches(':focus-visible')) return; // keyboard only; taps and clicks never move the page
    const x = list.offsetLeft + item.offsetLeft;
    const vw = viewport.clientWidth;
    if (x < shift + 40 || x + 360 > shift + vw) goTo(x - vw * 0.3, true);
  });

  // ---------- photo reveal ----------
  const box = section.querySelector('[data-tide-reveal]');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  reveal = createReveal({ ctx, box, dishes, section, viewport, fine, reduce, getMode: () => mode, navH });
  if (!reduce) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
      idle(() => import('./reveal-gl.js').then((m) => reveal.upgrade(m.createGL(box, ctx))).catch(() => {}));
    }, { rootMargin: '60% 0px' });
    io.observe(section);
  }
}

function createReveal({ ctx, box, dishes, section, viewport, fine, reduce, getMode, navH }) {
  const { gsap } = ctx;
  const img = box.querySelector('[data-reveal-img]');
  const src = (key) => `${ctx.base}img/${key}-${innerWidth < 768 || devicePixelRatio < 1.5 ? 480 : 800}.webp`;
  let tapX = 0, tapY = 0, gl = null, current = null, mx = innerWidth / 2, my = innerHeight / 2, inside = false;
  const qx = gsap.quickTo(box, 'x', { duration: reduce ? 0 : 0.55, ease: 'power3' });
  const qy = gsap.quickTo(box, 'y', { duration: reduce ? 0 : 0.55, ease: 'power3' });
  box.classList.add('is-ready', 'is-css');
  // never under the nav, and in the phone list never over the sticky group head either
  const clampY = (y, h) => Math.max(navH() + (getMode() === 'list' ? 92 : 8), Math.min(innerHeight - h - 8, y));

  // x follows the pointer; y sits on the other side of the tide line from the dish
  const place = (x, dish, instant) => {
    const w = box.offsetWidth, h = box.offsetHeight;
    let tx = x + 28, ty;
    if (tx + w > innerWidth - 16) tx = x - w - 28;
    tx = Math.max(16, tx);
    if (getMode() === 'list') {
      const r = dish.getBoundingClientRect();
      ty = r.top + r.height / 2 - h / 2;
    } else {
      const v = viewport.getBoundingClientRect(), mid = v.top + v.height / 2;
      ty = dish.closest('.tide_item').classList.contains('is-up') ? mid + 22 : mid - h - 22;
    }
    ty = clampY(ty, h);
    if (instant) { gsap.set(box, { x: tx, y: ty }); qx(tx); qy(ty); } else { qx(tx); qy(ty); }
  };
  const swap = (dish) => {
    dishes.forEach((d) => d.classList.toggle('is-active', d === dish));
    const url = src(dish.dataset.img);
    if (gl) gl.show(url); else { img.src = url; box.classList.add('is-on'); }
  };
  const show = (dish, x, instant) => {
    if (current === dish) return;
    const first = !current;
    current = dish;
    place(x, dish, first || instant);
    swap(dish);
  };
  const hide = () => {
    if (!current) return;
    current.classList.remove('is-active');
    current = null;
    if (gl) gl.hide(); else box.classList.remove('is-on');
  };

  if (fine) {
    section.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY; inside = true;
      const d = e.target.closest?.('.tide_dish');
      if (d) show(d, mx); else hide();
      if (current) place(mx, current);
      gl?.velocity(e.movementX, e.movementY);
    });
    section.addEventListener('pointerleave', () => { inside = false; hide(); });
  } else {
    // touch: tap a dish to see it large, tap again (or anywhere else, or scroll on) to put it away
    section.addEventListener('click', (e) => {
      const d = e.target.closest('.tide_dish');
      if (!d || d === current) return hide();
      const r = d.getBoundingClientRect();
      const w = box.offsetWidth, h = box.offsetHeight;
      const y = r.top > innerHeight / 2 ? r.top - h - 12 : r.bottom + 12;
      current && hide();
      current = d; tapY = scrollY;
      gsap.set(box, { x: (innerWidth - w) / 2, y: clampY(y, h) });
      swap(d);
    });
  }
  // keyboard focus shows the photo beside the dish
  let lastPointer = 0;
  section.addEventListener('pointerdown', () => { lastPointer = performance.now(); });
  section.addEventListener('focusin', (e) => {
    const d = e.target.closest('.tide_dish');
    if (!d || performance.now() - lastPointer < 600) return; // pointer focus is handled by hover/tap
    requestAnimationFrame(() => { const r = d.getBoundingClientRect(); show(d, r.left + r.width * 0.55, true); });
  });
  section.addEventListener('focusout', (e) => { if (!section.contains(e.relatedTarget)) hide(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });

  const underPointer = () => {
    if (!inside) return;
    const d = document.elementFromPoint(mx, my)?.closest?.('.tide_dish');
    if (d && section.contains(d)) { show(d, mx); place(mx, d); } else hide();
  };
  return {
    hide,
    upgrade(g) {
      if (!g) return;
      gl = g;
      box.classList.remove('is-css', 'is-on');
      box.classList.add('is-gl');
      if (fine) { // warm the cache for the photos on the track
        const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
        dishes.forEach((d, i) => idle(() => gl.preload(src(d.dataset.img)), { timeout: 2000 + i * 150 }));
      }
    },
    onTrackMove(x) {
      if (!fine) { if (current && Math.abs(x - tapX) > 40) hide(); else if (!current) tapX = x; return; }
      underPointer();
    },
    onListScroll() {
      if (!fine) { if (current && Math.abs(scrollY - tapY) > 40) hide(); return; }
      underPointer();
    },
  };
}
