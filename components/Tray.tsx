"use client";
import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import chocolate from "@/assets/cake-chocolate.jpg";
import oreo from "@/assets/cake-oreo.jpg";
import strawberry from "@/assets/cake-strawberry.jpg";
import ube from "@/assets/cake-ube.jpg";
import cromboloni from "@/assets/cromboloni.jpg";
import flan from "@/assets/lecheflan.jpg";
import oak from "@/assets/oak.webp";
import sausage from "@/assets/sausage.jpg";
import tart from "@/assets/tart.jpg";
import tongs from "@/assets/tongs.webp";
import wood from "@/assets/tray.webp";
import { ramp, still } from "@/lib/scene";

const counter: [string, StaticImageData][] = [
  ["Cromboloni", cromboloni], ["Leche Flan Danish", flan], ["Purple Little Cake", ube], ["Danish Sausage", sausage],
  ["Strawberry Little Cake", strawberry], ["Fruit Tart", tart], ["Cookie Little Cake", oreo], ["Chocolate Little Cake", chocolate],
];
const MAX = 6;
type Pick = { id: number; i: number };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Pick pastries with tongs and your own tray, the way it works at the cafe. */
export function Tray() {
  const host = useRef<HTMLElement>(null), plate = useRef<HTMLDivElement>(null), row = useRef<HTMLUListElement>(null), grip = useRef<HTMLDivElement>(null), load = useRef<HTMLDivElement>(null);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [landing, setLanding] = useState<number[]>([]);
  const [said, setSaid] = useState("");
  const [copied, setCopied] = useState(false);
  const next = useRef(0), full = useRef<Pick[]>([]), line = useRef(Promise.resolve()), mouse = useRef({ x: -300, y: 0, in: false, busy: false });

  useEffect(() => { // oak trays slide along the counter into place
    if (still()) return;
    const items = [...row.current!.children] as HTMLElement[], el = host.current!;
    let raf = 0, was = -1, seen = false;
    const run = () => {
      raf = seen ? requestAnimationFrame(run) : 0;
      if (!row.current) return; // the page has moved on
      const t = 1 - row.current.getBoundingClientRect().top / innerHeight;
      if (t === was) return; was = t;
      items.forEach((n, i) => { const e = ramp(t, i * 0.03, 0.4 + i * 0.03); n.style.transform = e < 1 ? `translate3d(${(1 - e) * (110 + i * 34)}px,0,0)` : ""; n.style.opacity = String(Math.min(1, e * 1.6)); });
    };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(run); });
    eye.observe(el);
    return () => { seen = false; eye.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => { // with a mouse, the tongs follow the pointer over the counter
    if (still() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const zone = row.current!, g = grip.current!, m = mouse.current;
    let raf = 0, x = 0, y = 0;
    const run = () => {
      x += (m.x - x) * 0.25; y += (m.y - y) * 0.25;
      if (!m.busy) g.style.transform = `translate3d(${x}px,${y}px,0) rotate(${Math.max(-14, Math.min(14, (m.x - x) * 0.12))}deg)`;
      raf = m.in ? requestAnimationFrame(run) : 0;
    };
    const move = (e: PointerEvent) => { if (!m.in) { m.in = true; x = e.clientX; y = e.clientY + 60; } m.x = e.clientX; m.y = e.clientY; if (!m.busy) g.classList.add("out"); if (!raf) raf = requestAnimationFrame(run); };
    const leave = () => { m.in = false; if (!m.busy) g.classList.remove("out"); };
    zone.addEventListener("pointermove", move); zone.addEventListener("pointerleave", leave); addEventListener("scroll", leave, { passive: true });
    return () => { zone.removeEventListener("pointermove", move); zone.removeEventListener("pointerleave", leave); removeEventListener("scroll", leave); cancelAnimationFrame(raf); };
  }, []);

  /** The tongs close on a pastry, carry it over and let go. */
  const carry = useCallback(async (p: Pick, quick: boolean) => {
    const from = row.current!.querySelectorAll("img.food")[p.i], to = plate.current!.querySelector(`[data-id="${p.id}"]`), g = grip.current!, m = mouse.current;
    const off = () => setLanding((l) => l.filter((x) => x !== p.id));
    if (!from || !to || still()) return off();
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), food = load.current!, x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2, k = b.width / a.width;
    m.busy = true; food.style.backgroundImage = `url("${(from as HTMLImageElement).currentSrc}")`; food.style.width = food.style.height = `${a.width}px`;
    g.style.transform = `translate3d(${x0}px,${y0}px,0)`; g.classList.add("out"); await wait(quick ? 60 : 110);
    g.classList.add("shut", "full"); await wait(quick ? 80 : 150);
    const move = g.animate([{ transform: `translate3d(${x0}px,${y0}px,0)` }, { transform: `translate3d(${x0 + (x1 - x0) * 0.4}px,${Math.min(y0, y1) - 70}px,0) rotate(${x1 > x0 ? -9 : 9}deg)`, offset: 0.45 }, { transform: `translate3d(${x1}px,${y1}px,0)` }], { duration: quick ? 430 : 620, easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" });
    food.animate([{ transform: "translate(-50%,-50%) scale(.92)" }, { transform: `translate(-50%,-50%) scale(${k})` }], { duration: quick ? 430 : 620, fill: "forwards", easing: "ease-in-out" });
    await move.finished; off(); g.classList.remove("shut", "full");
    plate.current?.animate([{ transform: "none" }, { transform: "translateY(4px) rotate(.25deg)" }, { transform: "none" }], { duration: 260, easing: "ease-out" });
    await wait(quick ? 30 : 90); move.cancel(); food.getAnimations().forEach((f) => f.cancel()); g.classList.remove("out"); m.busy = false;
  }, []);

  const put = (i: number, quick = false) => {
    if (full.current.length >= MAX) { setSaid("Your tray is full. Tap a pastry on it to put one back."); return; }
    const p = { id: next.current++, i };
    full.current = [...full.current, p]; setPicks(full.current); setLanding((l) => [...l, p.id]); setSaid(`${counter[i][0]} is on your tray.`); setCopied(false);
    line.current = line.current.then(() => wait(20)).then(() => carry(p, quick)).catch(() => setLanding([]));
  };
  const back = (p: Pick) => { full.current = full.current.filter((x) => x.id !== p.id); setPicks(full.current); setSaid(`${counter[p.i][0]} is back on the counter.`); setCopied(false); };
  const surprise = () => {
    full.current = []; setPicks([]);
    counter.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 4).forEach((i) => put(i, true));
    setSaid("Four pastries, picked for you.");
  };
  const list = counter.map(([n], i) => [n, picks.filter((p) => p.i === i).length] as const).filter(([, n]) => n);

  return <section className="counter" id="tray" ref={host} data-tone="light">
    <div className="wrap lead"><h2>Take a tray</h2><p>Pastries are self-service at NÚU. Pick up a tray and tongs, and choose your own. Practise here.</p></div>
    <div className="bar">
      <ul className="shelf" ref={row}>{counter.map(([n, src], i) => <li key={n}><button type="button" onClick={() => put(i)} aria-label={`Put ${n} on your tray`}>
        <span className="oak"><Image src={oak} alt="" sizes="200px" /><Image className="food" src={src} alt="" sizes="(max-width: 1000px) 150px, 190px" /></span><span className="tag">{n}</span></button></li>)}</ul>
      <div className="stone" aria-hidden="true" />
    </div>
    <div className="wrap mine">
      <div className="plate" ref={plate}><Image className="wood" src={wood} alt="" sizes="(max-width: 760px) 92vw, 760px" />
        <div className="paper">{picks.map((p) => <button key={p.id} data-id={p.id} type="button" className={landing.includes(p.id) ? "soon" : ""} aria-label={`Put ${counter[p.i][0]} back`} onClick={() => back(p)}><Image src={counter[p.i][1]} alt="" sizes="130px" /></button>)}
          {!picks.length && <p>Come for coffee, stay for the calm</p>}</div></div>
      <div className="slip">
        <h3>Your tray</h3>
        {list.length ? <><ul>{list.map(([n, q]) => <li key={n}>{n}<span>{q}</span></li>)}</ul><p className="small">Show this at the counter.</p></>
          : <p>Nothing on it yet. Pick a pastry from the counter, or let us choose.</p>}
        <div className="acts"><button type="button" className="link" onClick={surprise}>Surprise me</button>
          {!!list.length && <button type="button" className="link" onClick={async () => { try { await navigator.clipboard.writeText(list.map(([n, q]) => `${q} ${n}`).join("\n")); setCopied(true); } catch { setSaid("Couldn't copy the list."); } }}>{copied ? "Copied" : "Copy list"}</button>}</div>
        <p className="small" role="status">{said}</p>
      </div>
    </div>
    <div className="tongs" ref={grip} aria-hidden="true"><div className="food" ref={load} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tongs.src} alt="" /><img src={tongs.src} alt="" /></div>
  </section>;
}
