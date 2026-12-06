// Mareva — page bootstrap. In Webflow this file is the site-wide "Before </body>" custom code.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initHours } from './hours.js';
import { initTide } from './tide.js';
import { initDrawer } from './drawer.js';
import { initFilm } from './film.js';
import { initForms } from './forms.js';
import { initMobileNav } from './mobile-nav.js';
import { setLockLenis } from './lock.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const ctx = { gsap, ScrollTrigger, reduce, lenis: null, base: import.meta.env.BASE_URL };

// ---------- smooth scroll (off for reduced motion) ----------
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.1, anchors: { offset: 0 }, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  ctx.lenis = lenis;
  setLockLenis(lenis);
}
ctx.scrollTo = (y, opts = {}) => (ctx.lenis ? ctx.lenis.scrollTo(y, { duration: 1.2, ...opts }) : window.scrollTo({ top: (typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY) + (opts.offset || 0), behavior: 'auto' }));

// ---------- loader (first visit per session only) ----------
if (root.classList.contains('is-loading')) {
  const loader = document.querySelector('.loader');
  const done = () => {
    gsap.to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut', onComplete: () => { root.classList.remove('is-loading'); loader.remove(); } });
    gsap.from('.section_hero h1, .hero_aside, .hero_eyebrow', { y: 48, duration: 1.3, ease: 'expo.out', stagger: 0.08, delay: 0.35, clearProps: 'transform' }); // transform only: the LCP heading is painted from the first frame
    try { sessionStorage.setItem('mv-loaded', '1'); } catch (e) {}
  };
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(() => setTimeout(done, 650));
} else document.querySelector('.loader')?.remove();

// ---------- nav goes solid after the hero ----------
const nav = document.querySelector('[data-nav]');
const hero = document.querySelector('.section_hero');
if (nav && hero) {
  // onEnter / onLeaveBack only: a toggleClass with end 'max' dropped the class at the very bottom of the page
  ScrollTrigger.create({ trigger: hero, start: 'bottom top+=80', onEnter: () => nav.classList.add('is-solid'), onLeaveBack: () => nav.classList.remove('is-solid') });
} else nav?.classList.add('is-solid');

// ---------- hero film: loaded after the page is idle, never on reduced motion / data saver ----------
const video = document.querySelector('[data-hero-video]');
const toggle = document.querySelector('[data-video-toggle]');
if (video && !reduce && !navigator.connection?.saveData) {
  const start = () => {
    // 1920 cut from 1200px up, 1280 cut for tablets and landscape phones, the portrait cut on upright phones
    const tall = innerWidth < 768 && innerHeight > innerWidth;
    const pick = tall ? video.dataset.srcTall : innerWidth >= 1200 ? video.dataset.srcXl : video.dataset.srcWide;
    video.src = ctx.base + pick.replace(/^\//, '');
    video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
    video.play().catch(() => {});
    toggle.hidden = false;
    let userPaused = false;
    toggle.setAttribute('aria-pressed', 'false');
    toggle.addEventListener('click', () => {
      userPaused = !video.paused;
      if (video.paused) video.play(); else video.pause();
      toggle.setAttribute('aria-pressed', String(userPaused));
      toggle.setAttribute('aria-label', userPaused ? 'Play the film' : 'Pause the film');
    });
    // the ring draws the loop: a few writes a second from timeupdate, eased by a CSS transition
    // (no per-frame work), and it snaps back without the transition when the film loops
    const ring = toggle.querySelector('[data-video-progress]');
    let last = 0;
    video.addEventListener('timeupdate', () => {
      if (!video.duration) return;
      const p = video.currentTime / video.duration;
      ring.classList.toggle('is-wrap', p < last);
      ring.style.setProperty('--p', p.toFixed(4));
      last = p;
    });
    // fades out over the first third of the hero's scroll, and stops taking clicks once gone
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: () => `+=${hero.offsetHeight * 0.35}`, onUpdate: (st) => {
      const f = 1 - st.progress;
      toggle.style.setProperty('--fade', f.toFixed(3));
      toggle.classList.toggle('is-gone', f < 0.02);
    } });
    new IntersectionObserver(([e]) => { if (userPaused) return; e.isIntersecting ? video.play().catch(() => {}) : video.pause(); }).observe(video);
    document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); else if (!userPaused) video.play().catch(() => {}); });
  };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
  if (document.readyState === 'complete') idle(start, { timeout: 2500 });
  else addEventListener('load', () => idle(start, { timeout: 2500 }), { once: true });
}

// ---------- intro: lines rise out of a mask ----------
const intro = document.querySelector('[data-split-lines]');
if (intro && !reduce) {
  document.fonts.ready.then(() => {
    SplitText.create(intro, {
      type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true, aria: 'none',
      onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: intro, start: 'top 82%' } }),
    });
  });
  gsap.from('.intro_fact', { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.intro_facts', start: 'top 88%' } });
  gsap.from('.intro_spot path', { scale: 0.6, opacity: 0, transformOrigin: '50% 50%', duration: 1.4, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.intro_spot', start: 'top 85%' } });
}

// ---------- quiet section reveals ----------
if (!reduce) {
  gsap.from('.wine_line', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '.wine_lines', start: 'top 85%' } });
  ['.intro_img', '.wine_img', '.private_img'].forEach((s) => gsap.from(s, { scale: 1.1, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 85%' } }));
}

// ---------- press marquee: seamless, pausable, static when reduced ----------
const marquee = document.querySelector('[data-marquee]');
if (marquee && !reduce) {
  const track = marquee.querySelector('.press_track');
  [...track.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
  marquee.style.setProperty('--marquee-dur', `${Math.round(track.scrollWidth / 2 / 26)}s`); // slow: about 26px a second
  marquee.classList.add('is-running');
  new IntersectionObserver(([e]) => marquee.classList.toggle('is-paused', !e.isIntersecting || marquee.dataset.user === 'paused')).observe(marquee);
  const btn = document.querySelector('[data-marquee-toggle]');
  btn?.addEventListener('click', () => {
    const paused = marquee.dataset.user !== 'paused';
    marquee.dataset.user = paused ? 'paused' : '';
    marquee.classList.toggle('is-paused', paused);
    btn.setAttribute('aria-pressed', String(paused));
    btn.querySelector('[data-marquee-label]').textContent = paused ? 'Play' : 'Pause';
  });
}

initHours();
initMobileNav();
initDrawer(ctx);
// below-the-fold work waits for an idle moment so it never competes with first paint
const later = window.requestIdleCallback || ((f) => setTimeout(f, 60));
later(() => { initForms(ctx); initFilm(ctx); }, { timeout: 800 });
// the pinned tide table (path geometry, pin spacer, a full refresh) is built only once it comes within
// about half a screen of the viewport, so none of that work lands in the first seconds of a visit
const tide = document.querySelector('[data-tide]');
if (tide) {
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    initTide(ctx); ScrollTrigger.refresh();
  }, { rootMargin: '60% 0px 60% 0px' });
  io.observe(tide);
}

document.fonts.ready.then(() => ScrollTrigger.refresh());
