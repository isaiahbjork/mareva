# Porting Mareva to Webflow

This build is static Vite, written the way Webflow exports it. The markup is written
the way Webflow exports it, so the port is class-for-class: rebuild each section in the Designer with the same class
names, bind the CMS lists, and paste the custom code below into the site/page settings.

## 1. Global setup

| Item | Webflow setting |
|---|---|
| Fonts | Upload `gambetta-500.woff2`, `satoshi-400.woff2`, `satoshi-700.woff2`, `instrument-italic.woff2` (Site settings → Fonts). Fallbacks: Georgia / Arial. |
| Colour variables | `deep #0D2A2E`, `salt #F3EEE5`, `oyster #D8D0C2`, `paper #E7E0D4`, `coral #E2725B`, `coral-ink #A8432E` (text/focus on light), `brass #B08D57`, `brass-ink #765B30`, `brass-lite #C9A86F`, `ink-soft #3A4F50` |
| Spacing tokens | 4/8/12/16/24/32/48/64/96/128 px as Size variables (`--s1`…`--s10`) |
| Client-First globals | `page-wrapper`, `main-wrapper`, `padding-global`, `container-large`, `padding-section-large`, `padding-section-medium`, `heading-style-display/h2/h3/h4`, `text-size-medium/small`, `text-style-mono/italic`, `button` (+ combo `is-small`, `is-ghost`, `is-full`), `text-link`, `icon-button` |
| GSAP | Site settings → GSAP: enable GSAP + ScrollTrigger + SplitText (free since the Webflow acquisition). Lenis from its CDN in the site-wide head. |

## 2. CMS collections

**Dishes** (drives the Tide Table on Home and the list on /menu)

| Field | Type | Notes |
|---|---|---|
| Name | Plain text | `tide_name` |
| Slug | Slug | used for `id="dish-{slug}"` |
| Description | Plain text | `tide_desc` (Instrument Serif italic) |
| Price | Plain text | "21" or "3.50 ea" |
| Section | Option: Raw / Small / From the fire / Sweet | one Collection List per section, filtered by this field |
| Sells out | Plain text | "9:40 PM" or "all night" → shown as the tide time |
| Photo | Image | 4:5, ~800px; bound to the custom attribute `data-img` (URL) for the WebGL reveal |
| Photo alt | Plain text | |
| On today | Switch | filter the Home lists by `On today = true`; /menu shows everything and badges today's dishes |
| Sort | Number | order along the tide line |

**Menu meta** (singleton or a Site-wide CMS item): `Updated at` (Date/time → "updated 3:12 PM"), `Section notes` per section.

**Wines by the glass**: Style (Option: Sparkling / White / Skin contact / Rosé / Chilled red / Red), Description, Region, Glass price, Bottle price, Sort, and for the featured bottles: Producer, Cuvée, Grape, Vintage, Note, Label style (Option: Marée / Sal / Kalk — the three flat label SVGs are an Embed per option), Featured (Switch). One Collection List feeds both the home page and /menu.html#wine.

**Gallery frames** (contact sheet): Image, Alt, Caption, Frame number. **House lines** (the slow strip): Line.

Forms: the private-dining inquiry, the letters sign-up and the gift-card email step become native Webflow Forms (same field names: `guests`, `date`, `name`, `email`, `tel`, `note`). The reservation drawer is three steps (table, details, confirmation with an .ics); in production step 2 posts to the restaurant's booking system's API or widget with party/date/time/seat filled in, and gift-card checkout goes to the gift-card provider.

## 3. Interactions: native vs custom code

| Moment | How it's built in Webflow |
|---|---|
| Nav turns solid after the hero | **Native** IX2 scroll trigger on `section_hero` (or the 3-line ScrollTrigger in `main.js`) |
| Hero film | **Native** Background Video element (H.264 file from `public/video`), plus the custom pause button (WCAG 2.2.2) |
| Loader (first visit per session) | Custom code (8 lines in `main.js`); could also be a native page-load IX2 |
| Intro lines rising from a mask | **GSAP SplitText** custom code (`mask: 'lines'`) |
| Tide Table pin + sideways track | **GSAP ScrollTrigger** custom code (`tide.js`): pin, scrub, wave path drawn from the CMS items' positions, group tabs, keyboard focus handling |
| WebGL photo reveal | Custom code (`reveal-gl.js`, raw WebGL ~2.4 KB gzip, lazy-loaded); CSS crossfade fallback is the same `tide_reveal` div |
| Contact-sheet carousel | Native overflow + custom drag/inertia (`film.js`) |
| Wine label tilt, buttons, links | **Native** hover interactions / CSS transitions |
| House-lines strip | **Native** IX2 loop is possible; shipped as CSS keyframes + a pause button |
| Reservation drawer | Custom code (`drawer.js`): dialog, inert background, focus return, simulated availability |
| Open now / today's hours | Custom code (`hours.js`), computed in America/New_York |

Paste order in Page settings → Before `</body>`: `hours.js`, `drawer.js`, `film.js`, `forms.js`, `tide.js`, then the `main.js` bootstrap (each is a plain ES module; drop the `import` lines and use the global `gsap`, `ScrollTrigger`, `SplitText`, `Lenis`).

## 4. Accessibility to keep after the port
Reduced motion turns off Lenis, the pin, the loader, the marquee and the film and turns the Tide Table into a native sideways scroller. Keep the skip link, the visible coral focus rings, the `aria-live` drawer summary, and the /menu list as the plain-HTML alternative to the chart.
