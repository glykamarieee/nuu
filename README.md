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
