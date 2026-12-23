// Draws the NÚU display typeface from pen strokes modelled on the cafe's logo:
// stems that widen at both ends like bamboo, flat cut terminals and curved diagonals.
// Usage: npm i opentype.js polygon-clipping, then node scripts/make-font.cjs
const ot = require("opentype.js"), pc = require("polygon-clipping");
const fs = require("fs");
let MID = 60, END = 94;

function sample(d) {
  const t = d.match(/[MLQC]|-?\d+(\.\d+)?/g), pts = []; let i = 0, x = 0, y = 0;
  const n = () => Number(t[i++]);
  while (i < t.length) {
    const c = t[i++];
    if (c === "M") { x = n(); y = n(); pts.push([x, y]); continue; }
    const p = [[x, y]]; const k = { L: 1, Q: 2, C: 3 }[c]; for (let j = 0; j < k; j++) p.push([n(), n()]);
    const N = 26;
    for (let s = 1; s <= N; s++) {
      let q = p.map((v) => [...v]);
      while (q.length > 1) q = q.slice(1).map((v, j) => [q[j][0] + (v[0] - q[j][0]) * s / N, q[j][1] + (v[1] - q[j][1]) * s / N]);
      pts.push(q[0]);
    }
    [x, y] = p[k];
  }
  return pts;
}
/** flare: "both", "start", "end" or "none". k scales the whole stroke. */
function stroke(d, flare = "both", k = 1) {
  const p = sample(d), len = [0];
  const reach = (e, n) => { if (e[1] > 5 && e[1] < 695) return null; const h = Math.hypot(e[0] - n[0], e[1] - n[1]); return [e[0] + (e[0] - n[0]) / h * 50, e[1] + (e[1] - n[1]) / h * 50]; };
  const s0 = reach(p[0], p[1]), s1 = reach(p.at(-1), p.at(-2)); if (s0) p.unshift(s0); if (s1) p.push(s1); for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = len.at(-1), a = [], b = [];
  p.forEach(([x, y], i) => {
    const u = p[Math.max(0, i - 1)], v = p[Math.min(p.length - 1, i + 1)], h = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = -(v[1] - u[1]) / h, ny = (v[0] - u[0]) / h;
    const t = len[i] / L, f = Math.max(flare === "both" || flare === "start" ? Math.max(0, 1 - 2 * t) ** 2.6 : 0, flare === "both" || flare === "end" ? Math.max(0, 2 * t - 1) ** 2.6 : 0);
    const w = (MID + (END - MID) * f) * k / 2;
    a.push([x + nx * w, y + ny * w]); b.push([x - nx * w, y - ny * w]);
  });
  return [[...a, ...b.reverse()]];
}
function ring(cx, cy, rx, ry, k = 1) {
  const o = [], i = [], N = 90, h = MID * k / 2, sup = 2.12;
  for (let s = 0; s < N; s++) {
    const t = (s / N) * 2 * Math.PI, c = Math.cos(t), z = Math.sin(t), e = 2 / sup, px = Math.sign(c) * Math.abs(c) ** e, py = Math.sign(z) * Math.abs(z) ** e;
    o.unshift([cx + px * (rx + h), cy + py * (ry + h * .92)]); i.push([cx + px * (rx - h), cy + py * (ry - h * .92)]);
  }
  return [o, i];
}
const stem = (x, y0 = 0, y1 = 700) => stroke(`M${x} ${y1}L${x} ${y0}`);
const bar = (x0, x1, y, r = 6) => stroke(`M${x0} ${y}L${x1} ${y + r}`, "end", .9);
const U = [stroke("M72 700L72 235C72 -28 262 6 420 172", "start"), stem(436)];
const P = [stem(78), stroke("M78 660C440 712 440 268 78 318", "none", .96)];
const O = (w) => [ring(w / 2 + 8, 350, w / 2 - 34, 315)];
const accent = (x) => stroke(`M${x - 62} 792L${x + 62} 822`, "end", .62);
const C = stroke("M452 566C356 742 58 700 58 344C58 -14 352 -28 462 128", "both", .98);
const build = () => ({
  A: [520, stroke("M44 0C132 190 214 420 262 700", "both"), stroke("M262 700C318 420 400 190 482 0", "both"), bar(130, 398, 222, 0)],
  B: [440, stem(78), stroke("M78 662C350 704 350 366 100 376", "none", .94), stroke("M100 376C440 384 432 -6 78 38", "none", .96)],
  C: [480, C], D: [520, stem(78), stroke("M78 662C602 716 602 -16 78 38", "none", .98)],
  E: [410, stem(78), bar(78, 384, 654), bar(78, 344, 352), bar(78, 394, 40)],
  F: [390, stem(78), bar(78, 380, 654), bar(78, 336, 348)],
  G: [510, C, stem(448, 6, 322), bar(300, 470, 316, 0)],
  H: [514, stem(78), stem(436), bar(78, 436, 348, 14)], I: [156, stem(78)],
  J: [330, stroke("M252 694L252 214C252 -12 98 6 30 108", "both")],
  K: [468, stem(78), stroke("M428 700C366 520 246 408 92 346", "start"), stroke("M176 388C288 316 372 172 440 0", "end")],
  L: [390, stem(78), bar(78, 378, 40)],
  M: [640, stroke("M70 0L96 700"), stroke("M96 700C142 440 224 236 320 106", "start"), stroke("M320 106C416 236 498 440 544 700", "end"), stroke("M544 700L570 0")],
  N: [514, stem(78), stroke("M74 700C112 440 262 204 424 28", "start"), stem(436)],
  O: [600, ...O(584)], P: [420, ...P], Q: [610, ...O(584), stroke("M344 176Q470 108 566 -46", "end", .94)],
  R: [462, ...P, stroke("M196 318C296 250 372 128 436 0", "end")],
  S: [436, stroke("M390 582C304 722 78 698 78 528C78 340 384 396 384 186C384 -14 124 -24 36 122", "both", .96)],
  T: [450, stroke("M18 656L434 656", "both", .92), stem(226)], U: [514, ...U],
  V: [500, stroke("M34 700C86 430 168 190 250 0", "start"), stroke("M250 0C332 190 414 430 466 700", "end")],
  W: [740, stroke("M34 700C74 430 132 190 204 0", "start"), stroke("M204 0C276 190 330 390 370 640", "end"), stroke("M370 640C410 390 464 190 536 0", "start"), stroke("M536 0C608 190 666 430 706 700", "end")],
  X: [478, stroke("M42 700C142 440 296 244 438 0"), stroke("M428 700C334 440 178 244 40 0")],
  Y: [470, stroke("M32 700C80 524 156 404 236 318", "start"), stroke("M440 700C392 524 316 404 236 318", "start"), stem(236, 0, 350)],
  Z: [460, stroke("M46 656L424 656", "start", .92), stroke("M414 656C330 440 188 226 50 40", "none"), bar(50, 432, 40)],
  0: [500, ...O(484)], 1: [250, stem(164), stroke("M160 688Q118 598 26 548", "end", .86)],
  2: [440, stroke("M56 548C92 734 382 716 372 512C364 340 178 176 58 42", "start"), bar(54, 414, 40)],
  3: [430, stroke("M58 584C146 724 366 690 354 528C346 404 246 376 162 374", "start"), stroke("M162 374C290 378 392 322 384 184C370 -20 122 -24 34 112", "end")],
  4: [462, stroke("M300 700C228 486 140 324 42 206", "start"), bar(40, 434, 196, 0), stem(326, 0, 420)],
  5: [430, bar(100, 384, 654), stroke("M108 690L88 374", "none"), stroke("M84 376C214 454 396 402 386 206C376 -14 126 -26 34 108", "end")],
  6: [456, stroke("M372 676C196 604 70 432 70 222", "start"), ring(232, 208, 160, 172)],
  7: [420, stroke("M28 656L398 656", "start", .92), stroke("M388 660C300 446 212 236 176 0", "end")],
  8: [450, ring(225, 514, 134, 146), ring(225, 186, 164, 150)],
  9: [456, stroke("M84 24C260 96 386 268 386 478", "start"), ring(224, 492, 160, 172)],
  ".": [170, stroke("M85 6L85 98", "none", 1.35)], ",": [170, stroke("M96 96Q96 10 48 -84", "start", 1.1)],
  "'": [150, stroke("M78 720L70 540", "start", .9)], "’": [150, stroke("M88 720Q88 620 48 552", "start", .95)],
  ":": [180, stroke("M90 60L90 156", "none", 1.3), stroke("M90 400L90 496", "none", 1.3)],
  "-": [320, stroke("M50 316L270 326", "both", .92)], "!": [170, stroke("M85 694L85 210", "start"), stroke("M85 6L85 98", "none", 1.35)],
  "?": [400, stroke("M44 556C92 732 366 706 350 520C340 398 190 380 190 208", "both"), stroke("M190 6L190 98", "none", 1.35)],
  "%": [640, ring(150, 538, 104, 118, .82), ring(490, 162, 104, 118, .82), stroke("M470 700L170 0", "both", .8)],
  "&": [560, stroke("M520 0C400 170 150 380 150 530C150 720 380 720 376 550C370 390 62 360 62 172C62 -40 400 -30 470 300", "both", .94)],
  "₱": [460, stem(98), stroke("M98 660C450 712 450 268 98 318", "none", .96), stroke("M14 556L446 556", "none", .55), stroke("M14 440L446 440", "none", .55)],
  "Ú": [514, ...U, accent(262)], "É": [410, stem(78), bar(78, 384, 654), bar(78, 344, 352), bar(78, 394, 40), accent(232)],
  "Ñ": [514, stem(78), stroke("M74 700C112 440 262 204 424 28", "start"), stem(436), accent(262)],
});

const CUT = /[A-Z0-9ÚÉÑ₱&]/;
function outline(ch, parts) {
  // strokes are single outlines, rings are an outline and a hole
  let shape = pc.union(...parts.map((p) => [p.map((c) => [...c, c[0]])]));
  const accented = /[ÚÉÑ]/.test(ch);
  if (CUT.test(ch) && !"CGSOQJ0368925".includes(ch)) {
    const band = [[[-200, 0], [1200, 0], [1200, 700], [-200, 700], [-200, 0]]], top = [[[-200, 758], [1200, 758], [1200, 1000], [-200, 1000], [-200, 758]]];
    shape = pc.intersection(shape, accented ? [band, top] : [band]);
  }
  return shape.flat();
}
const GAP = 24;
function toPath(rings, dx = 0) {
  const path = new ot.Path();
  for (const c of rings) { c.slice(0, -1).forEach(([x, y], i) => (i ? path.lineTo(Math.round(x + dx), Math.round(y)) : path.moveTo(Math.round(x + dx), Math.round(y)))); path.close(); }
  return path;
}
const glyphs = [new ot.Glyph({ name: ".notdef", unicode: 0, advanceWidth: 400, path: new ot.Path() }), new ot.Glyph({ name: "space", unicode: 32, advanceWidth: 250, path: new ot.Path() })];
for (const [ch, [w, ...parts]] of Object.entries(build())) {
  const g = new ot.Glyph({ name: "u" + ch.codePointAt(0).toString(16), unicode: ch.codePointAt(0), advanceWidth: w + GAP, path: toPath(outline(ch, parts), GAP / 2) });
  const low = ch.toLowerCase(); if (low !== ch) g.addUnicode(low.codePointAt(0));
  glyphs.push(g);
}
const font = new ot.Font({ familyName: "NUU Display", styleName: "Regular", unitsPerEm: 1000, ascender: 860, descender: -140, glyphs });
fs.writeFileSync("assets/fonts/nuu-display.otf", Buffer.from(font.toArrayBuffer()));

// The wordmark itself, at the logo's heavier weight, as an SVG path.
MID = 74; END = 108;
const L = build(); let x = 0, d = "";
for (const ch of ["N", "Ú", "U"]) {
  const [w, ...parts] = L[ch];
  for (const c of outline(ch, parts)) d += "M" + c.slice(0, -1).map(([a, b]) => Math.round(a + x) + " " + Math.round(840 - b)).join("L") + "Z";
  x += w + 26;
}
fs.writeFileSync("lib/wordmark-path.ts", "// Made by scripts/make-font.cjs\nexport const WORDMARK_BOX = \"16 0 " + (x - 58) + " 844\";\nexport const WORDMARK = \"" + d + "\";\n");
