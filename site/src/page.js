// Inner pages (menu, credits): nav solid from the top, live hours, the reservation drawer and the footer forms.
import { initHours } from './hours.js';
import { initForms } from './forms.js';
import { initMobileNav } from './mobile-nav.js';
import { initDrawer } from './drawer.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ctx = {
  reduce,
  scrollTo: (y, opts = {}) => window.scrollTo({ top: (typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY) + (opts.offset || 0), behavior: reduce ? 'auto' : 'smooth' }),
};
document.querySelector('[data-nav]')?.classList.add('is-solid');
initHours();
initMobileNav();
initDrawer(ctx);
initForms(ctx);
