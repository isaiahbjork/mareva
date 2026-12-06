import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { groups, dishes, wines, byGlass, houseLines, film, filmCaptions, offMenu, bottles } from './src/data/menu.js';
import { sprite, nav, footer, drawer, hoursRows } from './partials/partials.mjs';

// GitHub Pages serves the repo at /mareva/. Override with BASE=/ for local preview at root.
const base = process.env.BASE ?? '/mareva/';
const dims = JSON.parse(readFileSync(new URL('./src/data/dims.json', import.meta.url)));
const photos = JSON.parse(readFileSync(new URL('../tools/photos.json', import.meta.url)));
const alt = Object.fromEntries(photos.map((p) => [p.key, p.alt]));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const price = (p) => `$${p}`;

// ---------- markup builders (this is what a Webflow CMS Collection List would render) ----------
const pic = (key, widths, sizes, cls = '', { lazy = true, alt: a = alt[key], extra = '' } = {}) => {
  const [w, h] = dims[`${key}-${widths[0]}`];
  const set = (ext) => widths.map((x) => `/img/${key}-${x}.${ext} ${dims[`${key}-${x}`][0]}w`).join(', ');
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img class="${cls}" src="/img/${key}-${widths[0]}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(a)}"${lazy ? ' loading="lazy"' : ''} decoding="async"${extra}></picture>`;
};

const tideGroups = () =>
  groups.map((g, i) => `<a class="tide_group-link" href="#tide-${g.slug}" data-group-link="${g.slug}"${i === 0 ? ' aria-current="true"' : ''}>${esc(g.name)}</a>`).join('\n');

const tideTrack = () => {
  let n = 0;
  return groups.map((g) => {
    const list = dishes.filter((d) => d.g === g.slug && d.today);
    const head = `<li class="tide_group-head" id="tide-${g.slug}" data-group="${g.slug}">
  <p class="text-style-mono is-ink-soft">From ${esc(g.from)} · ${list.length} today</p>
  <h3 class="tide_group-name">${esc(g.name)}</h3>
  <p class="tide_group-note text-style-italic">${esc(g.note)}</p>
</li>`;
    const items = list.map((d) => {
      n++;
      const dir = n % 2 ? 'is-up' : 'is-down';
      return `<li class="tide_item ${dir}" data-group="${g.slug}">
  <article class="tide_dish" id="dish-${d.slug}" tabindex="0" aria-labelledby="dish-${d.slug}-name" data-img="${d.img}">
    <span class="tide_thumb">${pic(d.img, [240, 480], '5rem', '', { alt: '' })}</span>
    <div class="tide_text">
      <p class="tide_time text-style-mono">${d.out === 'all night' ? 'All night' : 'Out by ' + esc(d.out)}</p>
      <h4 class="tide_name" id="dish-${d.slug}-name">${esc(d.name)}</h4>
      <p class="tide_desc text-style-italic">${esc(d.desc)}</p>
      <p class="tide_price">${price(d.price)}</p>
    </div>
  </article>
  <span class="tide_tick" aria-hidden="true"></span>
</li>`;
    });
    return [head, ...items].join('\n');
  }).join('\n');
};

const filmList = () =>
  film.map((key, i) => {
    const [w, h] = dims[`${key}-360`];
    const frame = 12 + Math.floor(i / 2) + (i % 2 ? 'A' : '');
    return `<li class="film_frame" style="--ar:${(w / h).toFixed(3)}">
  ${pic(key, [360, 720], `(max-width: 767px) ${Math.round(16 * w / h)}rem, ${Math.round(24 * w / h)}rem`, 'film_img')}
  <p class="film_meta text-style-mono"><span class="film_num">${frame}</span><span class="film_cap">${esc(filmCaptions[key])}</span></p>
</li>`;
  }).join('\n');

// flat label cards for the three featured wines (no bottle: just the label as printed)
const labelArt = {
  maree: `<rect width="120" height="160" fill="#F3EEE5"/>
<circle cx="88" cy="34" r="11" fill="#E2725B"/><circle cx="93" cy="30" r="10" fill="#F3EEE5"/>
<g fill="none" stroke="#0D2A2E" stroke-width="1.5" stroke-linecap="round"><path d="M14 72c7 0 7-6 14-6s7 6 14 6 7-6 14-6 7 6 14 6 7-6 14-6 7 6 14 6 7-6 14-6"/><path d="M14 83c7 0 7-6 14-6s7 6 14 6 7-6 14-6 7 6 14 6 7-6 14-6 7 6 14 6 7-6 14-6" opacity=".6"/><path d="M14 94c7 0 7-6 14-6s7 6 14 6 7-6 14-6 7 6 14 6 7-6 14-6 7 6 14 6 7-6 14-6" opacity=".3"/></g>
<text x="60" y="124" text-anchor="middle" font-family="Gambetta, Georgia, serif" font-size="13" letter-spacing=".6" fill="#0D2A2E">MARÉE BASSE</text>
<text x="60" y="140" text-anchor="middle" font-family="Satoshi, Arial, sans-serif" font-weight="700" font-size="6.5" letter-spacing="1.2" fill="#0D2A2E">CHENIN · ANJOU · 2023</text>`,
  sal: `<rect width="120" height="160" fill="#D8D0C2"/>
<circle cx="60" cy="40" r="15" fill="#E2725B"/>
<path d="M22 82 50 42l9 10 7-8 34 38Z" fill="#D8D0C2" stroke="#0D2A2E" stroke-width="1.5" stroke-linejoin="round"/>
<g stroke="#765B30" stroke-width="1.5" stroke-linecap="round"><path d="M18 90h84M28 98h64M38 106h44"/></g>
<text x="60" y="134" text-anchor="middle" font-family="Gambetta, Georgia, serif" font-size="24" letter-spacing="5" fill="#0D2A2E">SAL</text>
<text x="60" y="148" text-anchor="middle" font-family="Satoshi, Arial, sans-serif" font-weight="700" font-size="6.5" letter-spacing="1.2" fill="#0D2A2E">TENERIFE · 2024</text>`,
  kalk: `<rect width="120" height="160" fill="#0D2A2E"/><rect x="6" y="6" width="108" height="148" fill="none" stroke="#B08D57" stroke-width="1"/>
<g stroke="#B08D57" stroke-width="1.3" opacity=".9"><path d="M22 30h76M22 38h56M32 46h66M22 54h46M40 62h58"/></g>
<path d="M60 76c-11 5-15 16-10 25 5-3 8-1 10 2 2-3 5-5 10-2 5-9 1-20-10-25Zm0 0v32" fill="none" stroke="#F3EEE5" stroke-width="1.4" stroke-linejoin="round"/>
<text x="60" y="132" text-anchor="middle" font-family="Gambetta, Georgia, serif" font-size="18" letter-spacing="4" fill="#F3EEE5">KALK</text>
<text x="60" y="146" text-anchor="middle" font-family="Satoshi, Arial, sans-serif" font-weight="700" font-size="6" letter-spacing="1.2" fill="#D8D0C2">LEITHABERG 2022</text>`,
};
const labelCard = (w) => `<svg class="wine_label" viewBox="0 0 120 160" role="img" aria-label="Label of ${esc(w.producer)} ${esc(w.name)}">${labelArt[w.label]}</svg>`;
const wineById = Object.fromEntries(wines.map((w) => [w.slug, w]));
const glassList = () => byGlass.map((r) => {
  const w = r.wine && wineById[r.wine];
  const g = w ? w.glass : r.glass, b = w ? w.bottle : r.bottle;
  const what = w
    ? `<p class="wine_line-name"><span class="wine_cuvee">${esc(w.name)}</span> ${esc(w.year)}, ${esc(w.producer)}</p><p class="wine_line-meta">${esc(w.grape)} · ${esc(w.place)}. <span class="text-style-italic">${esc(w.note)}</span></p>`
    : `<p class="wine_line-name">${esc(r.what)}</p><p class="wine_line-meta">${esc(r.place)}</p>`;
  return `<li class="wine_line${w ? ' is-featured' : ''}">
  <p class="wine_style text-style-mono">${esc(r.style)}</p>
  ${w ? labelCard(w) : '<span class="wine_label is-empty" aria-hidden="true"></span>'}
  <div class="wine_line-text">${what}</div>
  <p class="wine_price"><span class="visually-hidden">Glass </span>${g}<span class="wine_slash" aria-hidden="true">/</span><span class="visually-hidden">, bottle </span>${b}</p>
</li>`;
}).join('\n');

const bottleList = () => bottles.map((b) => `<li class="bottle_group">
  <h3 class="bottle_style text-style-mono">${esc(b.style)}</h3>
  <ul class="bottle_rows" role="list">
${b.rows.map(([what, place, year, price]) => `    <li class="bottle_row"><p class="bottle_name">${esc(what)}</p><p class="bottle_meta">${esc(place)} · ${esc(year)}</p><p class="bottle_price"><span class="visually-hidden">Bottle </span>${price}</p></li>`).join('\n')}
  </ul>
</li>`).join('\n');

const houseList = () => houseLines.map((l) => `<li class="press_item"><p>${esc(l)}</p></li>`).join('\n');

const menuPage = () =>
  groups.map((g) => {
    const list = dishes.filter((d) => d.g === g.slug);
    const off = offMenu.filter((d) => d.g === g.slug);
    return `<section class="menu_group" aria-labelledby="mg-${g.slug}">
  <div class="menu_group-head"><h2 id="mg-${g.slug}" class="heading-style-h3">${esc(g.name)}</h2><p class="text-style-italic">${esc(g.note)}</p></div>
  <ul class="menu_list" role="list">
${list.map((d) => `    <li class="menu_row">
      ${pic(d.img, [240, 480], '6rem', 'menu_thumb', { alt: '' })}
      <div><h3 class="menu_name">${esc(d.name)}</h3><p class="text-style-italic">${esc(d.desc)}</p><p class="menu_out">${d.out === 'all night' ? 'Usually lasts all night' : 'Usually out by ' + esc(d.out)}</p></div>
      <p class="menu_price">${price(d.price)}</p>
    </li>`).join('\n')}
${off.map((d) => `    <li class="menu_row is-off is-text"><div><h3 class="menu_name">${esc(d.name)} <span class="menu_today is-off">Not today</span></h3><p class="text-style-italic">${esc(d.desc)}</p></div><p class="menu_price">${price(d.price)}</p></li>`).join('\n')}
  </ul>
</section>`;
  }).join('\n');

const credits = () => `<ul class="credits_list" role="list">${photos.filter((p) => p.slug).map((p) => `<li><a href="https://unsplash.com/photos/${p.slug}" rel="noopener">${esc(p.alt)}</a><span class="credits_by">${esc(p.by)}</span><span class="credits_src text-style-mono">Unsplash</span></li>`).join('')}<li><a href="https://www.pexels.com/video/person-opening-a-shell-of-mollusk-3780164/" rel="noopener">Opening an oyster (hero film)</a><span class="credits_by">Pexels contributor</span><span class="credits_src text-style-mono">Pexels</span></li></ul>`;

function mareva() {
  return {
    name: 'mareva-markup',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { filename }) {
        const page = filename.endsWith('menu.html') ? 'menu' : filename.endsWith('credits.html') ? 'credits' : 'home';
        return html
          .replace('<!-- @sprite -->', sprite())
          .replace('<!-- @nav -->', nav(page))
          .replace('<!-- @footer -->', footer(page))
          .replace('<!-- @drawer -->', drawer(page))
          .replace('<!-- @hours -->', hoursRows())
          .replace('<!-- @tide-groups -->', tideGroups())
          .replace('<!-- @tide-track -->', tideTrack())
          .replace('<!-- @film -->', filmList())
          .replace('<!-- @wine-glass -->', glassList())
          .replace('<!-- @house -->', houseList())
          .replace('<!-- @menu-page -->', menuPage())
          .replace('<!-- @menu-wine -->', glassList())
          .replace('<!-- @menu-bottles -->', bottleList())
          .replace('<!-- @credits -->', credits())
          .replace(/<!-- @pic ([\w-]+) ([\d,]+) "([^"]+)" ([\w-]+) -->/g, (_, key, ws, sizes, cls) => pic(key, ws.split(',').map(Number), sizes, cls))
          .replaceAll('href="/"', `href="${base}"`)
          .replaceAll('href="/menu.html', `href="${base}menu.html`)
          .replaceAll('href="/credits.html', `href="${base}credits.html`)
          .replaceAll('href="/#', `href="${base}#`)
          .replace('content="/img/og.jpg"', `content="https://isaiahbjork.github.io${base}img/og.jpg"`);
      },
    },
  };
}

export default defineConfig({
  base,
  plugins: [mareva()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        menu: resolve(import.meta.dirname, 'menu.html'),
        credits: resolve(import.meta.dirname, 'credits.html'),
        notfound: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
});
