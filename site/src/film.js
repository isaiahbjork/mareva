// Contact-sheet carousel: native horizontal scroll (touch, trackpad, keyboard) plus mouse drag with inertia
// and prev/next buttons. No scroll-jacking.
export function initFilm({ reduce }) {
  const strip = document.querySelector('[data-film]');
  if (!strip) return;
  const prev = document.querySelector('[data-film-prev]');
  const next = document.querySelector('[data-film-next]');
  const sync = () => {
    prev.disabled = strip.scrollLeft < 4;
    next.disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4;
  };
  const by = (dir) => strip.scrollBy({ left: dir * strip.clientWidth * 0.75, behavior: reduce ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => by(-1));
  next.addEventListener('click', () => by(1));
  strip.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
  strip.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); by(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); by(-1); }
  });

  let down = false, sx = 0, sl = 0, v = 0, lx = 0, lt = 0, raf = 0, moved = 0;
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = 0; sx = lx = e.clientX; sl = strip.scrollLeft; v = 0; lt = performance.now();
    cancelAnimationFrame(raf);
    strip.setPointerCapture(e.pointerId);
  });
  strip.addEventListener('pointermove', (e) => {
    if (!down) return;
    const now = performance.now();
    v = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    moved = Math.max(moved, Math.abs(e.clientX - sx));
    if (moved > 4) strip.classList.add('is-dragging');
    strip.scrollLeft = sl - (e.clientX - sx);
  });
  const up = () => {
    if (!down) return;
    down = false; strip.classList.remove('is-dragging');
    if (reduce) return;
    let vel = v * 16;
    const glide = () => { if (Math.abs(vel) < 0.3) return; strip.scrollLeft -= vel; vel *= 0.94; raf = requestAnimationFrame(glide); };
    glide();
  };
  strip.addEventListener('pointerup', up);
  strip.addEventListener('pointercancel', up);
  strip.addEventListener('click', (e) => { if (moved > 4) { e.preventDefault(); e.stopPropagation(); } }, true);
}
