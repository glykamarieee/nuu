# NÚU Cafe website

A design concept for NÚU Cafe in Mactan, Cebu. Built with Next.js, Tailwind CSS and GSAP.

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
- `lib/grove.ts` draws the bamboo hall on the home page. `assets/walk-*.jpg` are the still versions shown while it loads, or when a visitor prefers less motion.
