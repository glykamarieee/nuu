# NÚU Cafe website

A design concept for NÚU Cafe in Mactan, Cebu. Built with Next.js and Tailwind CSS.

    npm install
    npm run dev
    npm test

## Editing
- `data/menu.ts`: dishes, prices, sold-out and new marks
- `data/cafe.ts`: address, contacts, links and concept/official mode
- `data/faq.ts`: FAQ answers, also used by the chat helper
- `lib/hours.ts`: opening hours, pickup times and the pastry special

While `mode` is `"concept"`, the site is labelled as a concept, hidden from search
engines, and orders and forms are not sent. Connect a real way to receive orders and
messages before changing it to `"official"`.

## Lettering and 3D hall

- `assets/fonts/nuu-display.otf` and `lib/wordmark-path.ts` are drawn by `scripts/make-font.cjs`, based on the cafe's logo. To change them, install `opentype.js` and `polygon-clipping`, then run the script from the project root.
- The walk on the home page is a 3D model of the hall, built and rendered in Blender by `scripts/hall/hall.py`. Run `sh scripts/hall/render.sh`, then `sh scripts/hall/export.sh` to compress the frames into `public/walk`.
- `components/Walk.tsx` plays those frames as the page scrolls. `assets/walk-*.jpg` are the stills shown while it loads. It uses fewer frames on slow or metered data, and a few soft fades for visitors who prefer less motion.
- On phones (760px and narrower) only the walkthrough is pinned while you scroll. Other sections use `flat()` in `lib/scene.ts` to switch their pinned version off.
- `data/pins.json` holds where each caption points in every frame. If the camera path changes, render with `PINS=file.json` and update it.
- `components/Seats.tsx` uses a plan of the hall rendered from above (`PLAN=1` in `hall.py`).
- `components/Closeup.tsx` shows one dish or drink up close. The drinks on the shelves are pictures: after changing a drink, run `node scripts/glasses.ts <folder with puppeteer-core> <browser.exe>`.
- `components/DayNight.tsx` blends `assets/day.jpg` into `assets/night.jpg` with a small WebGL shader. `scripts/hall/props.py` renders the bamboo poles, trays, tongs and the growing column (`public/column`).

## Older phones
- `browserslist` in `package.json` makes Next.js write code that iOS 13.4+ and Chrome 80+ can read. Without it, older phones can't start the page at all.
- `lib/old-phones.ts` fills in missing browser features, such as pop-up panels before iOS 15.4. `postcss-old-phones.cjs` and `@csstools/postcss-cascade-layers` do the same for the styles.
- Things that animate in are hidden with the `js` class. It's removed after 5 seconds if the page's code hasn't started, so nothing stays invisible.
