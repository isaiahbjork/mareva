# Mareva

The website for a 60-seat seafood restaurant and natural wine bar on Upper King Street in Charleston, SC. It has a menu written like the restaurant talks, a booking path you can reach from any page, and the practical details (hours, parking, allergies, private dining) where a guest looks for them.

![The hero film, then the tide-table menu sliding sideways with dishes rising through a WebGL ripple](docs/scroll.gif)

**Case study (49 s)** · click the frame to play

[![Mareva case study video, 49 seconds](docs/case-study-poster.jpg)](https://isaiahbjork.github.io/mareva/case-study.mp4)

**Live site:** https://isaiahbjork.github.io/mareva/

## What's inside

- **The hero film and its pause control.** The film shows hands shucking an oyster. It loops from the opened oyster, so the poster frame reads before the film loads, and it loads only after the page is idle. There are three cuts: 1920 px, 1280 px, and a 720 × 1280 portrait crop for phones. The pause control is an icon disc whose ring draws the loop and fades over the first third of the scroll.
- **The tide-table menu.** Today's dishes sit along a tide line like a harbour chart, each marked with the time it usually sells out. On screens 768 px and up the section pins, and vertical scroll slides the chart sideways while the line draws itself to a coral pen. Hovering, focusing or tapping a dish brings it up large through a WebGL ripple, on the far side of the line so it never covers what you are reading. On phones the same markup becomes a list, with the tide line running down the left edge.
- **A three-step reservation drawer** on every page. It covers party size, 21 days of dates, availability with Full and Bar-only slots, seat choice and contact details, and ends with an `.ics` add-to-calendar download. Single-choice steps move you on. Parties of nine or more are routed to private dining.
- **Wine, private dining and gift cards.** Ten pours by the glass are typeset by style, and the full list of 42 is on the menu page. Private dining has guest chips that move on to the date. The footer holds an inline gift-card flow.
- **Live hours.** The "Open now · closes at …" line runs on Charleston time, and the menu's "Updated" stamp is worked out from the same clock.

## Screens

| Desktop | |
|---|---|
| ![Hero](docs/screens/desktop-1.jpg) | ![Tide-table menu](docs/screens/desktop-2.jpg) |
| ![Wine](docs/screens/desktop-3.jpg) | ![Private dining](docs/screens/desktop-4.jpg) |

| Mobile | | | |
|---|---|---|---|
| ![Hero](docs/screens/mobile-1.jpg) | ![Menu as a list](docs/screens/mobile-2.jpg) | ![Wine](docs/screens/mobile-3.jpg) | ![Visit](docs/screens/mobile-4.jpg) |

## Stack

Vite 8 (multi-page), vanilla JavaScript, GSAP 3 (ScrollTrigger, SplitText), Lenis, and raw WebGL 1 for the ripple reveal. The image pipeline uses ffmpeg and sharp.

## How it's built

- **Content rendered at build time.** A small Vite plugin in `site/vite.config.js` renders the dish, wine, gallery and house-line lists, plus the shared navbar, footer and drawer, into every page at build time. The data lives in `site/src/data/`. Class names follow Client-First, and [`docs/webflow-port.md`](docs/webflow-port.md) maps each list to a Webflow Collection List and each shared block to a Symbol.
- **LCP is the headline, not the film.** The film is fetched after idle at a size picked by viewport width. The H1 is the LCP element.
- **WebGL is code-split.** The ripple module is a separate chunk, loaded only when the menu nears the viewport.
- **One graded photo set.** `tools/images.mjs` applies the hero film's ffmpeg grade (`tools/grade.txt`) to every photo. It then encodes AVIF and WebP at 240 to 1000 px and writes `site/src/data/dims.json`, so every `<img>` ships its real width and height (CLS 0). `tools/film.sh` cuts the three film sizes.
- **The pinned chart stays usable.** On wide screens the pin uses ScrollTrigger with a scrubbed timeline, and its length is fitted to the viewport. Keyboard focus brings a dish to the reading point, and focus can never scroll the clipped containers.
- **The drawer behaves like a dialog.** The background is inert, Escape works from anywhere and focus returns on close. The page scroll lock also holds on iOS.
- **Reduced motion.** The chart becomes a native sideways scroller, and Lenis, the pin, the loader, the strip and the film are off.

## Performance

Lighthouse 12.8, mobile, on the live home page (measured 2026-12-06, median of three runs):

| Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| 99 | 100 | 100 | 100 | 1.7 s | 10 ms | 0 |

## Run locally

```bash
cd site
npm ci
npm run dev                          # BASE defaults to /mareva/; set BASE=/ to serve from the root
BASE=/mareva/ npm run build && npm run preview
```

`tools/deploy.sh` builds the site and publishes `site/dist` to the `gh-pages` branch, which GitHub Pages serves.

## Credits

The hero film is from Pexels (Pexels License), and the two Charleston landscapes are from Unsplash (Unsplash License). The dish, room, bar and dock images were art-directed for the site as one set in Google Flow. Every source is listed in [CREDITS.md](CREDITS.md).

Designed and built by [Isaiah Bjorklund](https://isaiahbjork.com).
