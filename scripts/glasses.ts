/** Draws every drink on the menu into public/glass/v1. Run: node scripts/glasses.ts <folder that has puppeteer-core> <browser.exe> */
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { allItems } from "../data/menu.ts";
import { layers } from "../lib/drinks.ts";
import { FRAG, VERT } from "../lib/glass-shader.ts";
import { WORDMARK } from "../lib/wordmark-path.ts";
const [, , mods, exe] = process.argv, OUT = "public/glass/v1";
const puppeteer = createRequire(mods + "/x.js")("puppeteer-core");
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const jobs = allItems.filter((i) => i.group === "drinks").map((i, n) => ({ id: i.id, a: layers(i.name, i.category).map(rgb), hot: i.variants.every((v) => !/iced/i.test(v.label)) ? 1 : 0, lv: 0.92, t: n * 37 }));
for (const hot of [0, 1]) jobs.push({ id: hot ? "empty-cup" : "empty", a: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], hot, lv: 0.0, t: 0 });
mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: exe, headless: true }), g = await b.newPage();
const made = await g.evaluate((VERT: string, FRAG: string, mark: string, jobs: { a: number[][]; hot: number; lv: number; t: number }[]) => {
  const c = document.createElement("canvas"), W = 960, H = 1200; c.width = W; c.height = H;
  const g = c.getContext("webgl", { premultipliedAlpha: true, preserveDrawingBuffer: true })!, pr = g.createProgram()!;
  for (const [k, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) { const h = g.createShader(k)!; g.shaderSource(h, s); g.compileShader(h); g.attachShader(pr, h); }
  g.bindAttribLocation(pr, 0, "a"); g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const u = (n: string) => g.getUniformLocation(pr, n);
  return jobs.map((j) => {
    g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(u("r"), W, H); g.uniform1f(u("t"), j.t); g.uniform1f(u("lv"), j.lv); g.uniform1f(u("hot"), j.hot); g.uniform1f(u("s"), 0.12);
    j.a.forEach((v, i) => g.uniform3f(u("a" + i), v[0], v[1], v[2])); g.drawArrays(g.TRIANGLES, 0, 3);
    const o = document.createElement("canvas"); o.width = 320; o.height = 400; const x = o.getContext("2d")!; x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, 320, 400);
    if (j.hot) x.clearRect(0, 0, 320, 126); // no steam in the still picture
    const light = j.hot || Math.min(...j.a[1]) > 0.75;
    if (j.lv) { const s = 78 / 1562; x.translate(160 - 39 - 16 * s, 198); x.scale(s, s); x.fillStyle = light ? "#7a4a28" : "#ffffffee"; if (!light) { x.shadowColor = "#241b1566"; x.shadowBlur = 5; } x.fill(new Path2D(mark)); }
    return o.toDataURL("image/webp", 0.86);
  });
}, VERT, FRAG, WORDMARK, jobs);
made.forEach((d: string, i: number) => writeFileSync(`${OUT}/${jobs[i].id}.webp`, Buffer.from(d.split(",")[1], "base64")));
await b.close(); console.log(made.length, "drawn");
