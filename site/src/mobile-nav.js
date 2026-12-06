// Mobile menu sheet (under 992px the inline nav is hidden). Built from the header's own links,
// so the Webflow nav stays the single source; the sheet is a dialog with Esc, focus return and inert page.
import { lockScroll, unlockScroll } from './lock.js';

export function initMobileNav() {
  const openBtn = document.querySelector('[data-menu-open]');
  const nav = document.querySelector('.nav_menu');
  if (!openBtn || !nav) return;
  const page = document.querySelector('.page-wrapper');
  const reserve = document.querySelector('.nav_right .button');
  const status = document.querySelector('.nav_status [data-open-text]');

  const sheet = document.createElement('div');
  sheet.className = 'mnav';
  sheet.id = 'mobile-menu';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'Menu');
  sheet.setAttribute('data-lock-scroll', '');
  sheet.setAttribute('data-lenis-prevent', '');
  // a short, useful note beside each link (what you'll find there), keyed by where the link goes
  const NOTES = [['wine', '42 bottles'], ['private', 'Up to 60 guests'], ['visit', '571 King St'], ['gift', 'From $50'], ['menu', 'Today’s tide table']];
  const note = (href) => (NOTES.find(([k]) => href.includes(k)) || [, ''])[1];
  const links = [...nav.querySelectorAll('a')].map((a, i) =>
    `<li><a href="${a.getAttribute('href')}" style="--i:${i}"${a.hasAttribute('aria-current') ? ' aria-current="page"' : ''}>${a.textContent}<span>${note(a.getAttribute('href'))}</span></a></li>`).join('')
    + `<li><a href="#gift" style="--i:${nav.querySelectorAll('a').length}" data-mnav-gift>Gift cards<span>${note('#gift')}</span></a></li>`;
  sheet.innerHTML = `
    <div class="mnav_bar">
      <a href="${document.querySelector('.nav_brand').getAttribute('href')}" class="nav_brand" aria-label="Mareva, home"><svg class="nav_mark" aria-hidden="true"><use href="#i-mark"/></svg><span class="nav_wordmark">Mareva</span></a>
      <button type="button" class="mnav_close" data-menu-close><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg><span class="visually-hidden">Close menu</span></button>
    </div>
    <div class="mnav_tonight">
      <p class="text-style-mono">Tonight</p>
      <p class="mnav_tonight-line" data-mnav-status></p>
      <p class="text-size-small">Raw bar 4 to 10 PM. Fourteen seats at the bar are kept for walk-ins.</p>
    </div>
    <ul class="mnav_links" role="list">${links}</ul>
    <div class="mnav_foot">
      <p>571 King Street, Charleston SC · <a href="tel:+18435550187">(843) 555-0187</a></p>
    </div>`;
  if (reserve) {
    const r = reserve.cloneNode(true);
    r.classList.remove('is-small');
    r.removeAttribute('aria-controls');
    r.removeAttribute('data-reserve-open');
    r.textContent = 'Reserve a table';
    if (r.tagName === 'BUTTON') r.addEventListener('click', () => { close(false); setTimeout(() => reserve.click(), 350); });
    sheet.querySelector('.mnav_foot').append(r);
  }
  document.body.append(sheet);

  let last = null;
  const open = () => {
    last = document.activeElement;
    sheet.querySelector('[data-mnav-status]').textContent = status ? status.textContent : '';
    sheet.classList.add('is-open');
    openBtn.setAttribute('aria-expanded', 'true');
    if (page) page.inert = true;
    lockScroll();
    setTimeout(() => sheet.querySelector('.mnav_close').focus(), 60);
  };
  const close = (refocus = true) => {
    if (!sheet.classList.contains('is-open')) return;
    sheet.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    if (page) page.inert = false;
    unlockScroll();
    if (refocus) (last || openBtn).focus();
  };
  openBtn.addEventListener('click', open);
  sheet.querySelector('[data-menu-close]').addEventListener('click', () => close());
  sheet.querySelectorAll('.mnav_links a').forEach((a) => a.addEventListener('click', (e) => {
    close(false);
    if (a.hasAttribute('data-mnav-gift')) { e.preventDefault(); e.stopPropagation(); requestAnimationFrame(() => document.dispatchEvent(new CustomEvent('mareva:gift'))); }
  }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  matchMedia('(min-width: 992px)').addEventListener('change', (m) => { if (m.matches) close(false); });
}
