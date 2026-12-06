// Reservation drawer, on every page: 1) party, date, time, seat 2) name, mobile, email, note 3) confirmation with
// an .ics for the calendar. Modal dialog with inert background, Escape to close (listened for on the document while
// open, so it works wherever focus lands), focus returned to the opener. Availability is simulated.
import { HOURS, nowInCharleston } from './hours.js';
import { lockScroll, unlockScroll } from './lock.js';

export function initDrawer(ctx) {
  const drawer = document.querySelector('[data-reserve]');
  const overlay = document.querySelector('[data-reserve-overlay]');
  if (!drawer) return;
  const page = document.querySelector('.page-wrapper');
  const form = drawer.querySelector('[data-reserve-form]');
  const $ = (s) => drawer.querySelector(s);
  const out = $('[data-party-out]'), note = $('[data-party-note]');
  const datesEl = $('[data-dates]'), timesEl = $('[data-times]'), hint = $('[data-times-hint]');
  const summary = $('[data-summary]'), kicker = $('[data-reserve-kicker]');
  const steps = [...drawer.querySelectorAll('[data-step]')];
  const stepEl = (n) => drawer.querySelector(`[data-step="${n}"]`);
  const foot = [...drawer.querySelectorAll('[data-foot]')];
  const status = $('[data-reserve-status]');
  let party = 2, opener = null, built = false, step = 1, booking = null;

  const fmtT = (m) => { const h = Math.floor(m / 60), mm = m % 60; return `${h > 12 ? h - 12 : h}:${String(mm).padStart(2, '0')}`; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return (x >>> 0) / 4294967295; };
  const smoothTo = (el, top) => el.scrollTo({ top, behavior: ctx.reduce ? 'auto' : 'smooth' });

  function buildDates() {
    const now = nowInCharleston();
    const base = new Date(now.date); base.setHours(0, 0, 0, 0);
    let first = null;
    datesEl.innerHTML = '';
    for (let i = 0; i < 21; i++) {
      const d = new Date(base); d.setDate(base.getDate() + i);
      const open = HOURS[d.getDay()];
      const lastSeat = open ? open[1] * 60 - 60 : 0;
      const usable = open && !(i === 0 && now.mins > lastSeat);
      const label = document.createElement('label');
      label.className = 'date-chip';
      const wd = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : d.toLocaleDateString('en-US', { weekday: 'short' });
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      label.innerHTML = `<input type="radio" name="date" value="${iso}" ${usable ? '' : 'disabled'} aria-label="${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}${usable ? '' : ', closed'}"><span><small>${wd}</small><b>${d.getDate()}</b><small>${usable ? d.toLocaleDateString('en-US', { month: 'short' }) : 'Closed'}</small></span>`;
      label.querySelector('input').dataset.day = d.getDay();
      label.querySelector('input').dataset.offset = i;
      datesEl.appendChild(label);
      if (usable && !first) first = label.querySelector('input');
    }
    first.checked = true;
  }

  function buildTimes() {
    const dateIn = form.querySelector('input[name="date"]:checked');
    const prev = form.querySelector('input[name="time"]:checked')?.value;
    const [o, c] = HOURS[+dateIn.dataset.day];
    const now = nowInCharleston();
    timesEl.innerHTML = '';
    let free = 0;
    for (let m = o * 60; m <= c * 60 - 60; m += 30) {
      const past = +dateIn.dataset.offset === 0 && m <= now.mins + 30;
      const r = hash(`${dateIn.value}${m}${party}`);
      const full = past || r < 0.18 + party * 0.04;
      const barOnly = !full && r > 0.86 && party <= 4;
      if (!full) free++;
      const label = document.createElement('label');
      label.className = 'time-chip';
      const t = `${fmtT(m)} PM`;
      label.innerHTML = `<input type="radio" name="time" value="${t}" data-mins="${m}" ${full ? 'disabled' : ''} aria-label="${t}${full ? ', fully booked' : barOnly ? ', raw bar counter only' : ''}"${barOnly ? ' data-bar-only' : ''}><span>${fmtT(m)}${full ? '<small>Full</small>' : barOnly ? '<small>Bar</small>' : ''}</span>`;
      timesEl.appendChild(label);
    }
    const keep = prev && timesEl.querySelector(`input[value="${prev}"]:not(:disabled)`);
    if (keep) keep.checked = true;
    hint.textContent = free ? `${free} times open` : 'Fully booked. Try the bar, walk-ins welcome.';
  }

  const current = () => {
    const dateIn = form.querySelector('input[name="date"]:checked');
    const time = form.querySelector('input[name="time"]:checked');
    const seat = form.querySelector('input[name="seat"]:checked').value;
    const d = new Date(dateIn.value + 'T12:00:00');
    return { dateIn, time, seat, d, short: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) };
  };
  const big = () => party > 8;

  function update() {
    out.textContent = `${party} ${party === 1 ? 'guest' : 'guests'}`;
    $('[data-party="-1"]').disabled = party <= 1;
    $('[data-party="1"]').disabled = party >= 9;
    note.hidden = !big();
    drawer.querySelectorAll('[data-when]').forEach((el) => (el.hidden = big()));
    const bar = form.querySelector('input[name="seat"][value="Raw bar counter"]');
    bar.disabled = party > 4;
    if (bar.disabled && bar.checked) form.querySelector('input[name="seat"][value="Dining room"]').checked = true;
    const { time, seat, short } = current();
    summary.textContent = big() ? 'Nine or more: a private dinner' : `Table for ${party} · ${short} · ${time ? time.value : 'pick a time'} · ${current().seat}`;
    if (step === 1) showFoot(1);
    return seat;
  }

  function showFoot(n) {
    foot.forEach((el) => {
      const f = el.dataset.foot;
      el.hidden = n === 1 ? (big() ? f !== '9' : f !== '1') : f !== String(n);
    });
    summary.hidden = n === 3;
  }
  function go(n, focus = true) {
    step = n;
    steps.forEach((s) => (s.hidden = +s.dataset.step !== n));
    kicker.textContent = n === 3 ? 'Reserved' : `Step ${n} of 2`;
    $('#reserve-heading').textContent = n === 1 ? 'Reserve a table' : n === 2 ? 'Your details' : 'See you soon';
    showFoot(n);
    const el = stepEl(n);
    el.scrollTop = 0;
    if (n === 2) { const { time, seat, d } = current(); $('[data-recap]').textContent = `Table for ${party}, ${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${time.value}, ${seat.toLowerCase()}.`; if (focus) setTimeout(() => $('#rs-name').focus(), 30); }
    if (n === 1 && focus) setTimeout(() => form.querySelector('input[name="time"]:checked')?.focus(), 30);
    if (n === 3 && focus) setTimeout(() => el.focus(), 30);
  }

  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') { // keep focus inside even where inert is unsupported
      const f = [...drawer.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea, a[href], [tabindex="0"]')].filter((el) => el.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (!drawer.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  const open = (btn) => {
    opener = btn;
    if (!built) { buildDates(); buildTimes(); built = true; }
    go(1, false); update();
    overlay.hidden = false; drawer.hidden = false;
    page.inert = true;
    lockScroll();
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => requestAnimationFrame(() => { overlay.classList.add('is-open'); drawer.classList.add('is-open'); }));
    $('[data-reserve-close]').focus();
    document.querySelectorAll('[data-reserve-open]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
  };
  function close(returnFocus = true) {
    if (drawer.hidden) return;
    overlay.classList.remove('is-open'); drawer.classList.remove('is-open');
    page.inert = false;
    unlockScroll();
    document.removeEventListener('keydown', onKey);
    document.querySelectorAll('[data-reserve-open]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    const done = step === 3;
    const end = () => { overlay.hidden = true; drawer.hidden = true; if (done) { form.reset(); booking = null; built = false; party = 2; } go(1, false); };
    if (ctx.reduce) end(); else setTimeout(end, 600);
    if (returnFocus) opener?.focus();
  }

  document.querySelectorAll('[data-reserve-open]').forEach((b) => { b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', () => open(b)); });
  drawer.querySelectorAll('[data-reserve-close]').forEach((b) => b.addEventListener('click', (e) => {
    const href = b.getAttribute('href');
    const local = href && href.startsWith('#');
    close(!href);
    if (local) { e.preventDefault(); e.stopPropagation(); setTimeout(() => ctx.scrollTo(document.querySelector(href), { offset: -64 }), 60); }
  }));
  overlay.addEventListener('click', () => close());
  $('[data-reserve-done]').addEventListener('click', () => close());
  $('[data-reserve-back]').addEventListener('click', () => go(1));

  // party: at nine the stepper's "+" disables while focused, so focus moves to the count
  drawer.querySelectorAll('[data-party]').forEach((b) => b.addEventListener('click', () => {
    party = Math.max(1, Math.min(9, party + +b.dataset.party));
    buildTimes(); update();
    if (b.disabled) out.focus();
  }));
  // single-choice steps move you on: date -> times to the top, time -> seat and button in view, seat -> button
  form.addEventListener('change', (e) => {
    const s1 = stepEl(1);
    if (e.target.name === 'date') {
      buildTimes(); update();
      const block = $('[data-time-block]');
      smoothTo(s1, block.offsetTop - 8);
    } else if (e.target.name === 'time') {
      // a Bar time puts you at the counter; a dining-room time keeps whatever seat you chose
      if (e.target.hasAttribute('data-bar-only')) form.querySelector('input[name="seat"][value="Raw bar counter"]').checked = true;
      update();
      const seat = $('[data-seat-block]');
      smoothTo(s1, Math.max(s1.scrollTop, seat.offsetTop + seat.offsetHeight - s1.clientHeight + 24));
    } else if (e.target.name === 'seat') {
      // the dining room after a Bar-only time: that time can't stand, so clear it and send you back to the times
      const t = form.querySelector('input[name="time"]:checked');
      if (e.target.value === 'Dining room' && t?.hasAttribute('data-bar-only')) {
        t.checked = false;
        update();
        hint.textContent = `${t.value} is counter only. Pick a dining-room time.`;
        smoothTo(s1, $('[data-time-block]').offsetTop - 8);
        return;
      }
      update();
    } else update();
  });

  // the date strip: arrows a week at a time, and a mouse wheel scrolls it sideways
  const dateNav = drawer.querySelectorAll('[data-dates-step]');
  const syncDateNav = () => {
    const max = datesEl.scrollWidth - datesEl.clientWidth - 2;
    dateNav[0].disabled = datesEl.scrollLeft <= 2;
    dateNav[1].disabled = datesEl.scrollLeft >= max;
  };
  dateNav.forEach((b) => b.addEventListener('click', () => {
    datesEl.scrollBy({ left: +b.dataset.datesStep * datesEl.clientWidth * 0.8, behavior: ctx.reduce ? 'auto' : 'smooth' });
  }));
  datesEl.addEventListener('scroll', syncDateNav, { passive: true });
  datesEl.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const max = datesEl.scrollWidth - datesEl.clientWidth;
    if ((e.deltaY < 0 && datesEl.scrollLeft <= 0) || (e.deltaY > 0 && datesEl.scrollLeft >= max)) return;
    e.preventDefault();
    datesEl.scrollLeft += e.deltaY;
  }, { passive: false });
  new ResizeObserver(syncDateNav).observe(datesEl);

  // tapping a seat (even the one already chosen) moves you on to the button
  form.querySelectorAll('input[name="seat"]').forEach((r) => r.addEventListener('click', () => setTimeout(() => drawer.querySelector('[data-foot="1"]').focus(), 0)));
  const fields = ['#rs-name', '#rs-tel', '#rs-email'].map((s) => $(s));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (step === 1) {
      if (big()) return;
      const { time } = current();
      if (!time) { hint.textContent = 'Pick a time first.'; timesEl.querySelector('input:not(:disabled)')?.focus(); return; }
      go(2);
      return;
    }
    if (step === 2) {
      const bad = fields.filter((el) => {
        const ok = el.value.trim() && el.checkValidity() && (el.type !== 'tel' || el.value.replace(/\D/g, '').length >= 10);
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        return !ok;
      });
      if (bad.length) {
        status.textContent = `Almost. Check your ${bad.map((el) => el.labels[0].textContent.trim().toLowerCase()).join(', ')}.`;
        bad[0].focus();
        return;
      }
      status.textContent = '';
      const { time, seat, d, dateIn } = current();
      booking = { party, seat, time: time.value, mins: +time.dataset.mins, date: dateIn.value, name: fields[0].value.trim().split(' ')[0] };
      $('[data-confirm-text]').textContent = `${d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at ${time.value}, table for ${party}, ${seat.toLowerCase()}.`;
      $('[data-confirm-sub]').textContent = `Thank you, ${booking.name}. Free to cancel up to four hours before. Running late, or one more joining? Call (843) 555-0187.`;
      go(3);
    }
  });
  fields.forEach((el) => el.addEventListener('input', () => el.getAttribute('aria-invalid') === 'true' && el.setAttribute('aria-invalid', 'false')));

  // calendar file for the booking (local Charleston time)
  $('[data-ics]').addEventListener('click', () => {
    if (!booking) return;
    const pad = (n) => String(n).padStart(2, '0');
    const ymd = booking.date.replace(/-/g, '');
    const t = (m) => `${pad(Math.floor(m / 60))}${pad(m % 60)}00`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mareva//Reservations//EN', 'BEGIN:VEVENT',
      `UID:${ymd}${t(booking.mins)}-${booking.party}@mareva`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;TZID=America/New_York:${ymd}T${t(booking.mins)}`, `DTEND;TZID=America/New_York:${ymd}T${t(booking.mins + 120)}`,
      `SUMMARY:Dinner at Mareva, table for ${booking.party}`, 'LOCATION:571 King Street\\, Charleston\\, SC 29403',
      `DESCRIPTION:${booking.seat}. Free to cancel up to four hours before. (843) 555-0187`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'mareva-reservation.ics';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  if (location.hash === '#reserve-open') { history.replaceState(null, '', location.pathname); setTimeout(() => open(document.querySelector('[data-reserve-open]')), 300); }
}
