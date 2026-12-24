"use client";
import { useEffect, useRef } from "react";
import day from "@/assets/day.jpg";
import daySmall from "@/assets/day-small.jpg";
import nightSmall from "@/assets/night-small.jpg";
import night from "@/assets/night.jpg";
import { clock } from "@/lib/hours";
import { flat, phone, ramp, scene, still } from "@/lib/scene";

const OPEN = 480, CLOSE = 1440;
const notes: [number, string][] = [
  [600, "Doors open at 8AM, every day of the week."], [1020, "Coffee, pastries and brunch under the bamboo."],
  [1260, "The sun goes down and the columns light up, one by one."], [1320, "On weekdays, every pastry is 30% off until 10PM."],
  [1380, "Last orders are at 11PM."], [1441, "Finish your coffee. Doors close at 12AM."],
];
// where the spotlights stand in the photo, and when each one comes on
const LAMPS = [[.155, .87, .50], [.79, .87, .535], [.265, .66, .565], [.70, .66, .585], [.50, .59, .605], [.33, .155, .625], [.67, .155, .64], [.5, .93, .655]];

const FRAG = `precision highp float;
varying vec2 v; uniform sampler2D a, b; uniform float t; uniform vec3 L[8];
float s(float x, float y, float k) { return smoothstep(x, y, k); }
void main() {
  vec2 u = (v - .5) / (1.0 + .07 * t) + .5;
  vec3 d = texture2D(a, u).rgb, n = texture2D(b, u).rgb;
  float noon = s(.0, .2, t), dusk = s(.3, .5, t), dark = s(.46, .62, t);
  // window light leans across the room as the sun moves
  float beam = sin((u.x * 1.4 + u.y * .55 - t * 2.4) * 15.0) * .5 + .5;
  d *= mix(vec3(.93, .97, 1.05), vec3(1.04), noon) * (1.0 + (beam - .45) * .16 * (1.0 - dusk));
  d = mix(d, d * vec3(1.16, .74, .5) + vec3(.05, .012, .0) , dusk * (1.0 - dark * .4));
  d = mix(d, d * vec3(.17, .15, .24), dark);
  float m = 0.0, glow = 0.0;
  for (int i = 0; i < 8; i++) {
    float on = s(L[i].z, L[i].z + .045, t), r = length((u - L[i].xy) * vec2(1.25, .8));
    m = max(m, on * (1.0 - s(.05 + on * .1, .16 + on * .3, r)));
    glow += on * (1.0 - s(L[i].z + .045, L[i].z + .13, t)) * exp(-r * r * 60.0);
  }
  m = max(m, s(.66, .78, t));
  vec3 c = mix(d, n, m) + vec3(1.0, .62, .28) * glow * .4;
  gl_FragColor = vec4(c, 1.0);
}`;
const VERT = "attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0.0, 1.0); }";

/** Blends the two photos on the graphics card. Returns null where that isn't available. */
function painter(canvas: HTMLCanvasElement, imgs: HTMLImageElement[]) {
  const g = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!g) return null;
  const prog = g.createProgram()!;
  for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(prog, s); }
  g.linkProgram(prog);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) return null;
  g.useProgram(prog); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(prog, 0, "p"); g.vertexAttribPointer(g.getAttribLocation(prog, "p"), 2, g.FLOAT, false, 0, 0);
  imgs.forEach((im, i) => {
    g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
    for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.uniform1i(g.getUniformLocation(prog, "ab"[i]), i);
  });
  g.uniform3fv(g.getUniformLocation(prog, "L"), new Float32Array(LAMPS.flat()));
  const t = g.getUniformLocation(prog, "t");
  return { draw: (p: number) => { g.viewport(0, 0, canvas.width, canvas.height); g.uniform1f(t, p); g.drawArrays(g.TRIANGLES, 0, 3); }, end: () => g.getExtension("WEBGL_lose_context")?.loseContext() };
}
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** The same view of the cafe from morning to midnight. Scrolling, or moving the sun, sets the time. */
export function DayNight() {
  const host = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), time = useRef<HTMLOutputElement>(null), note = useRef<HTMLParagraphElement>(null), range = useRef<HTMLInputElement>(null), held = useRef(false), mine = useRef(false), show = useRef<(p: number) => void>(() => {});
  useEffect(() => {
    const el = host.current!, dark = el.querySelector<HTMLImageElement>(".after-dark")!, both = [...el.querySelectorAll<HTMLImageElement>(".pane img")], disc = el.querySelector<HTMLElement>(".disc")!;
    let paint: ReturnType<typeof painter> = null, at = 0, tone = "", gone = false;
    show.current = (p) => {
      at = p; paint?.draw(p);
      if (!paint) dark.style.opacity = String(ramp(p, 0.46, 0.7));
      const m = Math.round((OPEN + p * (CLOSE - OPEN)) / 15) * 15, c = m >= CLOSE ? "12AM" : clock(m), n = notes.find(([t]) => m < t)![1], late = p > 0.555;
      if (time.current!.textContent !== c) time.current!.textContent = c;
      if (note.current!.textContent !== n) note.current!.textContent = n;
      range.current!.setAttribute("aria-valuetext", c);
      if (!held.current) range.current!.value = String(m);
      if (!phone()) { const bg = p < 0.545 ? mix([236, 235, 230], [204, 150, 112], ramp(p, 0.4, 0.545)) : mix([204, 150, 112], [36, 27, 21], ramp(p, 0.545, 0.585));
      el.style.backgroundColor = `rgb(${bg})`; el.classList.toggle("late", late); }
      // the sun crosses the sky, sets, and the moon follows
      const sun = p < 0.555, k = sun ? p / 0.555 : (p - 0.555) / 0.445, y = 14 + Math.sin(k * Math.PI * (sun ? 1 : 0.7)) * 44;
      disc.style.left = `calc(${(p * 100).toFixed(2)}% + ${(4.5 - p * 9).toFixed(1)}px)`; disc.style.transform = `translate(-50%,${(-y).toFixed(1)}px)`; disc.classList.toggle("moon", !sun);
      const now = late && !phone() ? "dark" : "light";
      if (now !== tone) { tone = el.dataset.tone = now; dispatchEvent(new Event("nuu-tone")); }
    };
    show.current(0);
    if (still()) return;
    if (phone()) { // the light changes as the picture passes, until you set the time yourself
      let raf = 0;
      const read = () => { raf = 0; if (mine.current) return; const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) show.current(Math.min(1, Math.max(0, (innerHeight * 0.3 - r.top) / (r.height * 0.8)))); };
      const on = () => { if (!raf) raf = requestAnimationFrame(read); };
      addEventListener("scroll", on, { passive: true });
      return () => { gone = true; removeEventListener("scroll", on); cancelAnimationFrame(raf); };
    }
    void Promise.all(both.map((i) => { i.loading = "eager"; return i.decode(); })).then(() => {
      if (gone) return;
      const c = canvas.current!; c.width = Math.min(1500, Math.round(c.clientWidth * Math.min(devicePixelRatio, 1.6))); c.height = Math.round(c.width * 0.924);
      paint = painter(c, both);
      if (paint) { paint.draw(at); c.classList.add("on"); }
    }, () => {});
    const stop = scene(el, (p) => show.current(p));
    return () => { gone = true; stop(); paint?.end(); };
  }, []);
  // a thumb scrolling past must not grab the sun: on touch only a tap or a sideways drag sets the time
  const finger = useRef<{ x: number; y: number; side: boolean } | null>(null);
  const down = (e: React.PointerEvent) => { finger.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY, side: false }; held.current = !finger.current; };
  const drag = (e: React.PointerEvent) => { const f = finger.current; if (f && !f.side && Math.abs(e.clientX - f.x) > 8 && Math.abs(e.clientX - f.x) > Math.abs(e.clientY - f.y)) { f.side = held.current = true; pick(); } };
  const up = (e: React.PointerEvent) => { const f = finger.current; finger.current = null; if (f && !f.side && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 8) pick(); held.current = false; };
  const pick = () => {
    if (finger.current && !finger.current.side) return;
    const p = (Number(range.current!.value) - OPEN) / (CLOSE - OPEN), el = host.current!;
    if (flat()) { mine.current = true; show.current(p); } else scrollTo({ top: el.getBoundingClientRect().top + scrollY + p * (el.offsetHeight - innerHeight), behavior: "instant" });
  };
  return <section className="daynight" id="day" ref={host} data-tone="light"><div className="stage wrap">
    <div className="pane" role="img" aria-label="NÚU Cafe seen from upstairs, from morning to midnight: bamboo columns over the tables and pastry counter">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={day.src} srcSet={`${daySmall.src} 760w, ${day.src} 1500w`} sizes="(max-width: 760px) 250px, 1500px" alt="" loading="lazy" decoding="async" /><img className="after-dark" src={night.src} srcSet={`${nightSmall.src} 760w, ${night.src} 1500w`} sizes="(max-width: 760px) 250px, 1500px" alt="" loading="lazy" decoding="async" />
      <canvas ref={canvas} aria-hidden="true" /></div>
    <div className="hours">
      <h2>One room, all day</h2>
      <output ref={time} className="now" aria-live="off">8AM</output>
      <p ref={note} className="say">{notes[0][1]}</p>
      <div className="sky"><i className="disc" aria-hidden="true" /><label><span className="sr-only">Time of day</span>
        <input ref={range} type="range" min={OPEN} max={CLOSE} step={15} defaultValue={OPEN} onInput={pick} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={() => { finger.current = null; held.current = false; }} /></label>
        <span className="ends" aria-hidden="true"><span>8AM</span><span>12AM</span></span></div>
    </div>
  </div></section>;
}
