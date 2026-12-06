// Shared chrome for every page (Webflow: the Navbar, Footer and Reservation drawer Symbols).
// `page` is 'home' | 'menu' | 'credits'; links are root-relative and get the base path in the build.
import { readFileSync } from 'node:fs';

export const sprite = () => readFileSync(new URL('./sprite.html', import.meta.url), 'utf8');

const HOURS = [
  [1, 'Monday', 'Closed'], [2, 'Tuesday', '4 to 10 PM'], [3, 'Wednesday', '4 to 10 PM'], [4, 'Thursday', '4 to 10 PM'],
  [5, 'Friday', '4 to 11 PM'], [6, 'Saturday', '4 to 11 PM'], [0, 'Sunday', '4 to 9 PM'],
];
export const hoursRows = () => HOURS.map(([d, name, h]) => `<tr data-days="${d}"><th scope="row">${name}</th><td>${h}</td></tr>`).join('\n');

const links = (page) => {
  const home = page === 'home';
  return [
    ['Menu', page === 'menu' ? '/menu.html' : home ? '#menu' : '/#menu', page === 'menu'],
    ['Wine', page === 'menu' ? '/menu.html#wine' : home ? '#wine' : '/#wine', false],
    ['Private dining', home ? '#private' : '/#private', false],
    ['Visit', home ? '#visit' : '/#visit', false],
  ];
};

export const nav = (page) => `<header class="nav_component" data-nav>
    <div class="padding-global">
      <div class="nav_container">
        <nav class="nav_menu" aria-label="Main">
          ${links(page).map(([t, h, cur]) => `<a href="${h}" class="nav_link"${cur ? ' aria-current="page"' : ''}>${t}</a>`).join('\n          ')}
        </nav>
        <a href="/" class="nav_brand" aria-label="Mareva, home">
          <svg class="nav_mark" aria-hidden="true"><use href="#i-mark"/></svg>
          <span class="nav_wordmark">Mareva</span>
        </a>
        <div class="nav_right">
          <p class="nav_status" data-open-status><span class="status-dot" aria-hidden="true"></span><span data-open-text>Tue to Sun from 4 PM</span></p>
          <button type="button" class="button is-small" data-reserve-open aria-haspopup="dialog" aria-controls="reserve">Reserve</button>
          <button type="button" class="nav_toggle" data-menu-open aria-haspopup="dialog" aria-controls="mobile-menu" aria-expanded="false"><svg class="icon" aria-hidden="true"><use href="#i-menu"/></svg><span class="visually-hidden">Open menu</span></button>
        </div>
      </div>
    </div>
  </header>`;

export const footer = (page) => `<footer class="footer_component" id="footer">
    <div class="padding-global">
      <div class="container-large">
        <div class="footer_grid">
          <div class="footer_col footer_brand">
            <a href="/" class="footer_word"><svg class="footer_mark" aria-hidden="true"><use href="#i-mark"/></svg>Mareva</a>
            <address class="footer_address">571 King Street<br>Charleston, SC 29403<br><a href="tel:+18435550187">(843) 555-0187</a></address>
            <p class="footer_aside">Upper King, between Spring and Cannon. Fourteen bar seats kept for walk-ins.</p>
          </div>
          <div class="footer_col">
            <p class="footer_label text-style-mono">Hours</p>
            <table class="footer_hours" data-hours>
              <caption class="visually-hidden">Opening hours</caption>
              <tbody>
                ${hoursRows()}
              </tbody>
            </table>
          </div>
          <nav class="footer_col" aria-label="Footer">
            <p class="footer_label text-style-mono">The house</p>
            <ul class="footer_links" role="list">
              ${links(page).map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('\n              ')}
              <li><button type="button" class="footer_gift-toggle" data-gift aria-expanded="false" aria-controls="gift">Gift cards</button></li>
            </ul>
          </nav>
          <form class="footer_col footer_news" data-news novalidate>
            <p class="footer_label text-style-mono">Letters</p>
            <h2 class="footer_news-title">First dibs on the crab-boil nights.</h2>
            <p class="footer_aside">One email when a boil, a winemaker dinner or a soft-shell week goes on sale. About once a month.</p>
            <div class="footer_news-row">
              <label class="visually-hidden" for="news-email">Email address</label>
              <input class="field_input is-line" id="news-email" name="email" type="email" autocomplete="email" placeholder="Email address" required>
              <button class="footer_news-btn" type="submit"><span>Join</span><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
            </div>
            <p class="form_status" role="status" aria-live="polite" data-form-status></p>
          </form>
        </div>
        <section class="gift" id="gift" aria-labelledby="gift-heading" data-gift-panel hidden>
          <div class="gift_head">
            <p class="footer_label text-style-mono">Gift cards</p>
            <h2 id="gift-heading" class="gift_title">A night at the bar, sent by email.</h2>
            <p class="footer_aside">Good for oysters, wine and the back room. Never expires.</p>
          </div>
          <form class="gift_flow" data-gift-form novalidate>
            <fieldset class="gift_step" data-gift-step="1">
              <legend class="gift_legend">How much?</legend>
              <div class="gift_amounts">
                <label class="gift_amount"><input type="radio" name="amount" value="50"><span>$50</span></label>
                <label class="gift_amount"><input type="radio" name="amount" value="100"><span>$100</span></label>
                <label class="gift_amount"><input type="radio" name="amount" value="150"><span>$150</span></label>
                <label class="gift_amount"><input type="radio" name="amount" value="other"><span>Other</span></label>
              </div>
              <div class="gift_other" data-gift-other hidden>
                <label class="visually-hidden" for="gift-other">Amount in dollars</label>
                <span class="gift_dollar" aria-hidden="true">$</span><input class="field_input is-line" id="gift-other" type="number" inputmode="numeric" min="25" max="1000" step="5" placeholder="75">
                <button type="button" class="footer_news-btn" data-gift-next><span>Continue</span><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
              </div>
            </fieldset>
            <div class="gift_step" data-gift-step="2" hidden>
              <p class="gift_legend"><span data-gift-amount>$100</span> gift card <button type="button" class="gift_change" data-gift-back>Change</button></p>
              <div class="gift_fields">
                <div class="gift_field"><label for="gift-to">Their email</label><input class="field_input is-line" id="gift-to" type="email" autocomplete="off" required></div>
                <div class="gift_field"><label for="gift-from">From <span class="field_opt">optional</span></label><input class="field_input is-line" id="gift-from" autocomplete="name"></div>
              </div>
              <button type="submit" class="footer_news-btn is-coral"><span>Review and pay</span><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
            </div>
            <div class="gift_step" data-gift-step="3" hidden>
              <p class="gift_legend">Review and pay <button type="button" class="gift_change" data-gift-edit>Edit</button></p>
              <dl class="gift_summary">
                <div><dt>Gift card</dt><dd data-gift-sum="amount">$100</dd></div>
                <div><dt>To</dt><dd data-gift-sum="to"></dd></div>
                <div><dt>From</dt><dd data-gift-sum="from"></dd></div>
                <div><dt>Arrives</dt><dd>By email, within the hour</dd></div>
                <div class="gift_total"><dt>Total</dt><dd data-gift-sum="total">$100.00</dd></div>
              </dl>
              <fieldset class="gift_pay">
                <legend class="gift_field-label">Pay with</legend>
                <div class="gift_methods">
                  <label class="gift_method"><input type="radio" name="pay" value="card" checked><span>Card</span></label>
                  <label class="gift_method"><input type="radio" name="pay" value="wallet"><span>Phone wallet</span></label>
                </div>
              </fieldset>
              <button type="button" class="footer_news-btn is-coral gift_paybtn" data-gift-pay><svg class="icon" aria-hidden="true"><use href="#i-lock"/></svg><span data-gift-paylabel>Pay $100.00</span></button>
              <p class="footer_aside">The card form opens in the processor’s secure window. Mareva never sees the card number.</p>
            </div>
            <div class="gift_step gift_done" data-gift-step="4" hidden tabindex="-1">
              <svg class="gift_done-mark" aria-hidden="true"><use href="#i-check"/></svg>
              <p class="gift_legend" data-gift-done></p>
              <button type="button" class="gift_change" data-gift-again>Send another</button>
            </div>
            <p class="form_status" role="status" aria-live="polite" data-gift-status></p>
          </form>
        </section>
        <div class="footer_bottom">
          <p>© 2026 Mareva. Names and figures on this site are illustrative.</p>
          <p><a href="/menu.html">Full menu</a><a href="/credits.html">Photo credits</a></p>
        </div>
      </div>
    </div>
  </footer>`;

export const drawer = (page) => `<div class="reserve_overlay" data-reserve-overlay hidden></div>
<div class="reserve_drawer" id="reserve" role="dialog" aria-modal="true" aria-labelledby="reserve-heading" hidden data-reserve data-lock-scroll data-lenis-prevent>
  <div class="reserve_head">
    <div>
      <p class="text-style-mono is-brass" data-reserve-kicker>Step 1 of 2</p>
      <h2 id="reserve-heading" class="heading-style-h3">Reserve a table</h2>
    </div>
    <button type="button" class="icon-button is-plain" data-reserve-close aria-label="Close reservations"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>
  </div>
  <form class="reserve_body" data-reserve-form novalidate>
    <div class="reserve_step" data-step="1">
      <div class="reserve_block">
        <p class="field_label" id="party-label">Party size</p>
        <div class="stepper" role="group" aria-labelledby="party-label">
          <button type="button" class="icon-button" data-party="-1" aria-label="One fewer guest"><svg class="icon" aria-hidden="true"><use href="#i-minus"/></svg></button>
          <output class="stepper_value" data-party-out aria-live="polite" tabindex="-1">2 guests</output>
          <button type="button" class="icon-button" data-party="1" aria-label="One more guest"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg></button>
        </div>
        <p class="reserve_note" data-party-note hidden>Nine or more is a private dinner: the back room seats 22, and Marisol plans the menu with you.</p>
      </div>
      <fieldset class="reserve_block reserve_when" data-when>
        <legend class="field_label">Date</legend>
        <div class="reserve_dates-nav">
          <button type="button" class="icon-button" data-dates-step="-1" aria-label="Earlier dates"><svg class="icon" aria-hidden="true"><use href="#i-arrow-l"/></svg></button>
          <button type="button" class="icon-button" data-dates-step="1" aria-label="Later dates"><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
        </div>
        <div class="reserve_dates" data-dates></div>
      </fieldset>
      <fieldset class="reserve_block" data-when data-time-block>
        <legend class="field_label">Time <span class="text-size-small is-muted" data-times-hint></span></legend>
        <div class="reserve_times" data-times></div>
      </fieldset>
      <fieldset class="reserve_block" data-when data-seat-block>
        <legend class="field_label">Where would you like to sit?</legend>
        <div class="chips">
          <label class="chip"><input type="radio" name="seat" value="Dining room" checked><span>Dining room</span></label>
          <label class="chip"><input type="radio" name="seat" value="Raw bar counter"><span>Raw bar counter</span></label>
        </div>
      </fieldset>
    </div>
    <div class="reserve_step" data-step="2" hidden>
      <div class="reserve_recap" data-recap></div>
      <div class="reserve_field"><label for="rs-name">Name</label><input class="field_input is-line is-ink" id="rs-name" name="name" autocomplete="name" required></div>
      <div class="reserve_field"><label for="rs-tel">Mobile</label><input class="field_input is-line is-ink" id="rs-tel" name="tel" type="tel" autocomplete="tel" inputmode="tel" required></div>
      <div class="reserve_field"><label for="rs-email">Email</label><input class="field_input is-line is-ink" id="rs-email" name="email" type="email" autocomplete="email" required></div>
      <div class="reserve_field"><label for="rs-note">A note for the host <span class="field_opt">optional</span></label><textarea class="field_input is-line is-ink" id="rs-note" name="note" rows="2" placeholder="A birthday, an allergy, a high chair"></textarea></div>
      <p class="form_status is-error" role="status" aria-live="polite" data-reserve-status></p>
    </div>
    <div class="reserve_step reserve_done" data-step="3" hidden tabindex="-1">
      <svg class="reserve_done-mark" aria-hidden="true"><use href="#i-mark"/></svg>
      <h3 class="heading-style-h3">You’re in.</h3>
      <p class="reserve_done-line" data-confirm-text></p>
      <p class="text-size-small is-muted" data-confirm-sub></p>
    </div>
    <div class="reserve_foot">
      <p class="reserve_summary" data-summary aria-live="polite">Table for 2</p>
      <button type="submit" class="button is-full" data-foot="1">Continue <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
      <a class="button is-full is-outline" href="${page === 'home' ? '#private' : '/#private'}" data-foot="9" data-reserve-close hidden>Plan a private dinner <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
      <button type="submit" class="button is-full" data-foot="2" hidden>Confirm reservation</button>
      <button type="button" class="text-link reserve_back" data-foot="2" data-reserve-back hidden><svg class="icon" aria-hidden="true"><use href="#i-arrow-l"/></svg>Change the time or party</button>
      <button type="button" class="button is-full" data-foot="3" data-ics hidden><svg class="icon" aria-hidden="true"><use href="#i-calendar"/></svg> Add to calendar</button>
      <button type="button" class="button is-full is-outline" data-foot="3" data-reserve-done hidden>Done</button>
      <p class="text-size-small is-muted" data-foot="1">Free to cancel up to four hours before. Walk-ins always welcome at the bar.</p>
    </div>
  </form>
</div>`;
