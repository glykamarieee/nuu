"use client";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import chocolate from "@/assets/cake-chocolate.jpg";
import oreo from "@/assets/cake-oreo.jpg";
import strawberry from "@/assets/cake-strawberry.jpg";
import ube from "@/assets/cake-ube.jpg";
import cromboloni from "@/assets/cromboloni.jpg";
import flan from "@/assets/lecheflan.jpg";
import sausage from "@/assets/sausage.jpg";
import tart from "@/assets/tart.jpg";
import { ramp, still } from "@/lib/scene";

const counter: [string, StaticImageData][] = [
  ["Cromboloni", cromboloni], ["Leche Flan Danish", flan], ["Purple Little Cake", ube], ["Danish Sausage", sausage],
  ["Strawberry Little Cake", strawberry], ["Fruit Tart", tart], ["Cookie Little Cake", oreo], ["Chocolate Little Cake", chocolate],
];
const MAX = 6;

/** Pick pastries with your own tray, the way it works at the cafe. */
export function Tray() {
  const host = useRef<HTMLElement>(null), plate = useRef<HTMLDivElement>(null), row = useRef<HTMLUListElement>(null);
  const [picks, setPicks] = useState<{ id: number; i: number }[]>([]);
  const [said, setSaid] = useState("");
  const [copied, setCopied] = useState(false);
  const next = useRef(0), from = useRef<{ id: number; box: DOMRect } | null>(null);

  useEffect(() => {
    if (still()) return;
    const items = [...row.current!.children] as HTMLElement[];
    // trays slide along the counter into place
    const el = host.current!;
    let raf = 0, was = -1, seen = false;
    const run = () => {
      raf = seen ? requestAnimationFrame(run) : 0;
      const t = 1 - el.getBoundingClientRect().top / innerHeight;
      if (t === was) return; was = t;
      items.forEach((n, i) => { const e = ramp(t, 0.12 + i * 0.03, 0.62 + i * 0.03); n.style.transform = e < 1 ? `translate3d(${(1 - e) * (110 + i * 34)}px,0,0)` : ""; n.style.opacity = String(Math.min(1, e * 1.6)); });
    };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(run); });
    eye.observe(el);
    return () => { seen = false; eye.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => { // the new pastry travels from the counter to the tray
    const f = from.current; from.current = null;
    if (!f || still()) return;
    const el = plate.current!.querySelector<HTMLElement>(`[data-id="${f.id}"]`);
    if (!el) return;
    const b = el.getBoundingClientRect(), dx = f.box.left - b.left, dy = f.box.top - b.top, k = f.box.width / b.width;
    el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})` }, { transform: `translate(${dx * 0.45}px,${dy * 0.62 - 90}px) scale(${1 + (k - 1) * 0.5}) rotate(-7deg)`, offset: 0.5 }, { transform: "none" }], { duration: 720, easing: "cubic-bezier(.3,.7,.2,1)" });
  }, [picks]);

  const add = (i: number, box: DOMRect) => {
    if (picks.length >= MAX) { setSaid("Your tray is full. Tap a pastry on it to put one back."); return; }
    const id = next.current++; from.current = { id, box };
    setPicks((p) => [...p, { id, i }]); setSaid(`${counter[i][0]} is on your tray.`); setCopied(false);
  };
  const back = (id: number, i: number) => { setPicks((p) => p.filter((x) => x.id !== id)); setSaid(`${counter[i][0]} is back on the counter.`); setCopied(false); };
  const list = counter.map(([n], i) => [n, picks.filter((p) => p.i === i).length] as const).filter(([, n]) => n);

  return <section className="counter" ref={host} data-tone="light">
    <div className="wrap lead"><h2>Take a tray</h2><p>Pastries are self-service at NÚU. Pick up a tray and tongs, and choose your own. Try it here first.</p></div>
    <ul className="shelf" ref={row}>{counter.map(([n, src], i) => <li key={n}><button type="button" onClick={(e) => add(i, e.currentTarget.querySelector("img")!.getBoundingClientRect())} aria-label={`Put ${n} on your tray`}>
      <span className="oak"><Image src={src} alt="" sizes="(max-width: 760px) 44vw, 170px" /></span><span className="name">{n}</span></button></li>)}</ul>
    <div className="wrap mine">
      <div className="plate" ref={plate}>{picks.map(({ id, i }) => <button key={id} data-id={id} type="button" aria-label={`Put ${counter[i][0]} back`} onClick={() => back(id, i)}><Image src={counter[i][1]} alt="" sizes="120px" /></button>)}
        {!picks.length && <p>Tap a pastry</p>}</div>
      <div className="slip">
        <h3>Your tray</h3>
        {list.length ? <><ul>{list.map(([n, q]) => <li key={n}>{n}<span>{q}</span></li>)}</ul>
          <button type="button" className="link" onClick={async () => { try { await navigator.clipboard.writeText(list.map(([n, q]) => `${q} ${n}`).join("\n")); setCopied(true); } catch { setSaid("Couldn't copy the list."); } }}>{copied ? "Copied" : "Copy list"}</button></>
          : <p>Nothing on it yet. Your list appears here, ready to bring to the counter.</p>}
        <p className="small" role="status">{said}</p>
      </div>
    </div>
  </section>;
}
