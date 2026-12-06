// Live "open now" status in Charleston time (America/New_York), whatever the visitor's timezone.
export const HOURS = { 0: [16, 21], 1: null, 2: [16, 22], 3: [16, 22], 4: [16, 22], 5: [16, 23], 6: [16, 23] };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const fmtH = (h) => `${h > 12 ? h - 12 : h}${h >= 12 ? ' PM' : ' AM'}`;

export function nowInCharleston(d = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d).map((p) => [p.type, p.value]));
  const local = new Date(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return { date: local, day: local.getDay(), mins: +parts.hour * 60 + +parts.minute };
}

export function status(now = nowInCharleston()) {
  const today = HOURS[now.day];
  if (today && now.mins >= today[0] * 60 && now.mins < today[1] * 60) return { open: true, text: `Open now · closes at ${fmtH(today[1])}` };
  if (today && now.mins < today[0] * 60) return { open: false, text: `Opens today at ${fmtH(today[0])}` };
  for (let i = 1; i <= 7; i++) {
    const d = (now.day + i) % 7;
    if (HOURS[d]) return { open: false, text: `Closed now · opens ${i === 1 ? 'tomorrow' : DAYS[d]} at ${fmtH(HOURS[d][0])}` };
  }
}

// When the board was last written: Marisol chalks it once the boats are in, a few minutes after 3 on open days.
// Before that (and all of Monday, when the house is shut) the board is the last open day's.
const clock = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m >= 720 ? 'PM' : 'AM'}`;
const chalkAt = (d) => 15 * 60 + 2 + ((d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * 7919 % 23);
export function boardUpdated(now = nowInCharleston()) {
  const at = chalkAt(now.date);
  if (HOURS[now.day] && now.mins >= at) return { text: clock(at), iso: `${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}` };
  if (HOURS[now.day] && now.mins >= 15 * 60) return { text: clock(now.mins - 1), iso: '' };
  for (let i = 1; i <= 7; i++) {
    const d = new Date(now.date); d.setDate(d.getDate() - i);
    if (!HOURS[d.getDay()]) continue;
    const m = chalkAt(d);
    return { text: `${i === 1 ? 'yesterday' : DAYS[d.getDay()]}, ${clock(m)}`, iso: '', closed: !HOURS[now.day] };
  }
}

export function initHours() {
  const update = () => {
    const now = nowInCharleston();
    const s = status(now);
    document.querySelectorAll('[data-open-status]').forEach((el) => {
      el.querySelector('[data-open-text]').textContent = s.text;
      el.querySelector('.status-dot')?.classList.toggle('is-closed', !s.open);
    });
    const long = now.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const short = now.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    document.querySelectorAll('[data-today]').forEach((el) => (el.textContent = long));
    document.querySelectorAll('[data-today-short]').forEach((el) => (el.textContent = short));
    const up = boardUpdated(now);
    document.querySelectorAll('[data-updated]').forEach((el) => {
      el.textContent = up.closed ? `${up.text}. Closed today` : up.text;
      if (up.iso) el.setAttribute('datetime', up.iso); else el.removeAttribute('datetime');
    });
    const raw = document.querySelector('[data-rawbar]');
    if (raw) raw.textContent = HOURS[now.day] ? 'Raw bar open 4 to 10' : 'Closed Mondays, back tomorrow at 4';
    document.querySelectorAll('[data-hours] tr').forEach((tr) => {
      const on = +tr.dataset.days === now.day;
      tr.classList.toggle('is-today', on);
      if (on) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
  };
  update();
  setInterval(update, 60_000);
}
