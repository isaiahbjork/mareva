// Page scroll lock for the reservation drawer and the mobile menu sheet.
// - Lenis is stopped (wheel), and the panels carry data-lenis-prevent so they still scroll themselves.
// - html/body overflow hidden, with the scrollbar's width padded back so nothing shifts sideways.
// - iOS Safari ignores overflow on body for touch, so touchmove is cancelled everywhere except inside
//   a [data-lock-scroll] panel that can actually scroll in that direction (no rubber-band bleed-through).
// - The page never moves (no position:fixed trick), so ScrollTrigger pins and the solid nav stay put,
//   and the scroll position is the same on close; it is re-asserted in case anything nudged it.
let depth = 0, y = 0, startY = 0, lenis = null;
const root = document.documentElement;

function onTouchStart(e) { startY = e.touches[0]?.clientY ?? 0; }
function onTouchMove(e) {
  if (e.touches.length > 1) return; // pinch-zoom stays available
  const panel = e.target.closest?.('[data-lock-scroll]');
  if (!panel) { e.preventDefault(); return; }
  const scroller = e.target.closest('[data-lock-scroll], .reserve_step, .reserve_dates') || panel;
  const dy = (e.touches[0]?.clientY ?? 0) - startY;
  const atTop = scroller.scrollTop <= 0, atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
  const canScrollY = scroller.scrollHeight > scroller.clientHeight + 1;
  const sideways = scroller.scrollWidth > scroller.clientWidth + 1;
  if (sideways) return; // the date strip scrolls sideways; let it
  if (!canScrollY || (dy > 0 && atTop) || (dy < 0 && atEnd)) e.preventDefault();
}

export function setLockLenis(l) { lenis = l; }

export function lockScroll() {
  if (depth++) return;
  y = window.scrollY;
  const bar = window.innerWidth - root.clientWidth;
  root.style.setProperty('--lock-gap', `${bar}px`);
  root.classList.add('is-locked');
  lenis?.stop();
  document.addEventListener('touchstart', onTouchStart, { passive: true });
  document.addEventListener('touchmove', onTouchMove, { passive: false });
}

export function unlockScroll() {
  if (!depth || --depth) return;
  root.classList.remove('is-locked');
  root.style.removeProperty('--lock-gap');
  document.removeEventListener('touchstart', onTouchStart);
  document.removeEventListener('touchmove', onTouchMove);
  if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
  lenis?.start();
}
