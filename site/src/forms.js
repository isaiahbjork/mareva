// Forms: validation, plain messages and a confirmation in place of each form when it is done.
// Private-dining inquiry, the letters sign-up and the gift-card flow (amount -> email -> sent).
export function initForms(ctx = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- private dining ----------
  const inquiry = document.querySelector('[data-inquiry]');
  if (inquiry) {
    const done = document.querySelector('[data-inquiry-done]');
    const status = inquiry.querySelector('[data-form-status]');
    // a guest count is one tap: it moves you on to the date
    inquiry.querySelectorAll('input[name="guests"]').forEach((r) => r.addEventListener('change', () => inquiry.querySelector('#pd-date').focus()));
    inquiry.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [];
      if (!inquiry.querySelector('input[name="guests"]:checked')) bad.push(['how many guests', inquiry.querySelector('input[name="guests"]')]);
      inquiry.querySelectorAll('.field_input[required]').forEach((el) => {
        const ok = el.checkValidity() && el.value.trim();
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) bad.push([el.labels[0].childNodes[0].textContent.trim().toLowerCase(), el]);
      });
      status.className = `form_status${bad.length ? ' is-error' : ''}`;
      if (bad.length) {
        status.textContent = `Almost. We still need ${bad.map(([n]) => n).join(', ')}.`;
        bad[0][1].focus();
        return;
      }
      const name = inquiry.querySelector('#pd-name').value.trim().split(' ')[0];
      const guests = inquiry.querySelector('input[name="guests"]:checked').value;
      const date = inquiry.querySelector('#pd-date').value.trim();
      done.querySelector('[data-inquiry-title]').textContent = `Got it, ${name}.`;
      done.querySelector('[data-inquiry-text]').textContent = `${guests[0].toUpperCase() + guests.slice(1)} guests, ${date}. Marisol will reply within one business day with the room, a menu from that week’s boats and a price.`;
      status.textContent = '';
      inquiry.hidden = true; done.hidden = false; done.focus();
    });
    inquiry.querySelectorAll('.field_input').forEach((el) => el.addEventListener('input', () => el.getAttribute('aria-invalid') === 'true' && el.setAttribute('aria-invalid', 'false')));
    done?.querySelector('[data-inquiry-again]').addEventListener('click', () => { inquiry.reset(); done.hidden = true; inquiry.hidden = false; inquiry.querySelector('input[name="guests"]').focus(); });
  }

  // ---------- letters ----------
  const news = document.querySelector('[data-news]');
  news?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = news.querySelector('input');
    const status = news.querySelector('[data-form-status]');
    const ok = input.checkValidity() && input.value;
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    status.className = `form_status ${ok ? 'is-ok' : 'is-error'}`;
    status.textContent = ok ? 'You’re on the list. The next crab boil is the first one you’ll hear about.' : 'That email doesn’t look right yet.';
    if (ok) news.reset(); else input.focus();
  });

  // ---------- gift cards ----------
  const panel = document.querySelector('[data-gift-panel]');
  const toggles = document.querySelectorAll('[data-gift]');
  if (!panel) return;
  const gform = panel.querySelector('[data-gift-form]');
  const step = (n) => panel.querySelectorAll('[data-gift-step]').forEach((s) => (s.hidden = +s.dataset.giftStep !== n));
  const other = panel.querySelector('[data-gift-other]');
  const otherIn = panel.querySelector('#gift-other');
  const status = panel.querySelector('[data-gift-status]');
  let amount = 0;
  // bring the whole panel into view: the page just grew, so Lenis must re-measure before it can reach it
  const reveal = () => requestAnimationFrame(() => {
    ctx.lenis?.resize();
    const r = panel.getBoundingClientRect();
    const fit = r.bottom - innerHeight + 24, top = r.top - 96;
    const dy = r.height + 120 > innerHeight ? top : Math.max(0, fit);
    if (Math.abs(dy) < 4) return;
    const y = scrollY + dy;
    ctx.scrollTo ? ctx.scrollTo(y) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  });
  const openPanel = (scroll) => {
    if (panel.hidden) { panel.hidden = false; step(1); }
    toggles.forEach((t) => t.setAttribute('aria-expanded', 'true'));
    if (scroll) reveal();
    setTimeout(() => panel.querySelector('input[name="amount"]').focus({ preventScroll: true }), scroll ? 700 : 30);
  };
  toggles.forEach((t) => t.addEventListener('click', () => {
    if (!panel.hidden) { panel.hidden = true; toggles.forEach((x) => x.setAttribute('aria-expanded', 'false')); return; }
    openPanel(true);
  }));
  document.addEventListener('mareva:gift', () => openPanel(true));
  if (location.hash === '#gift') setTimeout(() => openPanel(true), 400);
  const toStep2 = () => {
    panel.querySelector('[data-gift-amount]').textContent = `$${amount}`;
    status.textContent = '';
    step(2);
    panel.querySelector('#gift-to').focus();
  };
  gform.querySelectorAll('input[name="amount"]').forEach((r) => r.addEventListener('change', () => {
    if (r.value === 'other') { other.hidden = false; otherIn.focus(); return; }
    other.hidden = true; amount = +r.value; toStep2();
  }));
  const fromOther = () => {
    const v = Math.round(+otherIn.value);
    if (!(v >= 25 && v <= 1000)) { status.className = 'form_status is-error'; status.textContent = 'Any amount from $25 to $1,000.'; otherIn.focus(); return; }
    amount = v; toStep2();
  };
  panel.querySelector('[data-gift-next]').addEventListener('click', fromOther);
  otherIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); fromOther(); } });
  panel.querySelector('[data-gift-back]').addEventListener('click', () => { step(1); panel.querySelector('input[name="amount"]:checked')?.focus(); });
  gform.addEventListener('submit', (e) => {
    e.preventDefault();
    if (panel.querySelector('[data-gift-step="2"]').hidden) return;
    const to = panel.querySelector('#gift-to');
    const ok = to.checkValidity() && to.value.trim();
    to.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (!ok) { status.className = 'form_status is-error'; status.textContent = 'Their email doesn’t look right yet.'; to.focus(); return; }
    const from = panel.querySelector('#gift-from').value.trim();
    status.textContent = '';
    const money = `$${amount.toFixed(2)}`;
    const sum = (k, v) => (panel.querySelector(`[data-gift-sum="${k}"]`).textContent = v);
    sum('amount', `$${amount}`); sum('to', to.value.trim()); sum('from', from || 'No name, a surprise'); sum('total', money);
    panel.querySelector('[data-gift-paylabel]').textContent = `Pay ${money}`;
    step(3); reveal();
    panel.querySelector('[data-gift-pay]').focus({ preventScroll: true });
  });
  panel.querySelector('[data-gift-edit]').addEventListener('click', () => { step(2); panel.querySelector('#gift-to').focus(); });
  const pay = panel.querySelector('[data-gift-pay]');
  pay.addEventListener('click', () => {
    if (pay.classList.contains('is-busy')) return;
    pay.classList.add('is-busy'); pay.setAttribute('aria-busy', 'true');
    panel.querySelector('[data-gift-paylabel]').textContent = 'Opening secure checkout…';
    setTimeout(() => {
      pay.classList.remove('is-busy'); pay.removeAttribute('aria-busy');
      const to = panel.querySelector('#gift-to').value.trim(), from = panel.querySelector('#gift-from').value.trim();
      panel.querySelector('[data-gift-done]').textContent = `Paid. A $${amount} gift card is on its way to ${to}${from ? `, from ${from}` : ''}. Your receipt follows by email.`;
      step(4); reveal();
      panel.querySelector('[data-gift-step="4"]').focus({ preventScroll: true });
    }, reduce ? 300 : 1400);
  });
  panel.querySelector('[data-gift-again]').addEventListener('click', () => { gform.reset(); other.hidden = true; amount = 0; step(1); panel.querySelector('input[name="amount"]').focus(); });
}
