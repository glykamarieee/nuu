# NÚU Cafe Website

A website concept for NÚU Cafe, a bamboo cafe in Mactan, Lapu-Lapu City, Cebu.

**Live site:** https://nuu-cafe.vercel.app

> This is not the official website of NÚU Cafe. I made it to show what their site could look like. The order and contact forms are only for demo, so nothing is sent to the cafe.

## What's inside

- **Home** - scroll down to walk through a 3D version of the bamboo hall
- **Menu** - 18 dishes and 45 drinks with prices
- **Order** - choose your food, see the total and pick a pickup time (demo only)
- **Visit** - map, address, opening hours and contacts
- **About** - the place and where to sit
- **FAQ** - answers to common questions
- **Partner with us** - a form for suppliers, events and collabs (demo only)
- **Chat helper** - answers simple questions like "Are you open now?" or "Magkano ang ube latte?"

It works on phones, tablets and computers. Phones and older computers get a lighter walkthrough so it stays smooth. The walkthrough looks best on a bigger screen.

## Made with

- Next.js, React and TypeScript
- Tailwind CSS
- Lenis for smooth scrolling
- Blender for the 3D bamboo hall
- Vercel for hosting

## How to run it

You need [Node.js](https://nodejs.org) version 22 or newer.

```bash
git clone https://github.com/glykamarieee/nuu.git
cd nuu
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

Other commands:

| Command | What it does |
|---|---|
| `npm test` | checks the menu, prices, hours, orders and chat answers |
| `npm run build` | prepares the site for going live |
| `npm start` | runs the finished build |

## How to change things

| I want to change... | Open this file |
|---|---|
| Dishes, drinks, prices or sold out items | `data/menu.ts` |
| Address, phone number and social links | `data/cafe.ts` |
| Questions and answers | `data/faq.ts` |
| Opening hours and pickup times | `lib/hours.ts` |
| Colors and styles | `app/globals.css` |

## Folders

```
app/          the pages
components/   parts of the pages, like the menu, map and chat
data/         menu, contacts and FAQ
lib/          hours, orders, chat answers and other logic
assets/       photos and fonts
public/       pictures used in the 3D walkthrough
scripts/      Blender files for the hall and the lettering
tests/        checks to make sure everything works
```

## Changing the 3D hall

You only need this if you want to change how the hall looks. The finished pictures are already in the project.

1. Install [Blender](https://www.blender.org).
2. Run `node scripts/hall/textures.mjs` to download the textures.
3. Edit `scripts/hall/hall.py`.
4. Run `sh scripts/hall/render.sh`. This takes a few hours and will make a laptop hot.
5. Run `sh scripts/hall/stills.sh` to update the other pictures of the hall, like the seats and the floor plan.
6. Run `sh scripts/hall/export.sh` and `sh scripts/hall/export-stills.sh` to make the pictures small enough for the website.
7. Run `sh scripts/hall/menu.sh` and `sh scripts/hall/export-menu.sh` for the plates and drinks on the Menu page. The dishes are in `scripts/hall/food.py`.
8. Run `sh scripts/hall/build.sh` and `sh scripts/hall/export-build.sh` for the hall that builds itself on the About page and the table on the Visit page.

If you stop halfway, run step 4 again. It continues where it left off.

## Before making it official

If the cafe wants to use this site, these need to be done first:

- [ ] Get permission and approval from the cafe
- [ ] Update the menu, prices and photos
- [ ] Connect the order and contact forms so the cafe receives them
- [ ] Change `mode` from `"concept"` to `"official"` in `data/cafe.ts`

## Credits

The NÚU name, logo, menu and cafe photos belong to NÚU Cafe.

The stone, wood and fabric textures and the sunset sky in the 3D hall are free (CC0) files from [Poly Haven](https://polyhaven.com).

Made by [@glykamarieee](https://github.com/glykamarieee)
