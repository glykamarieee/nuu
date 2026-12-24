"use client";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import planTall from "@/assets/plan-tall.jpg";
import plan from "@/assets/plan.jpg";
import upstairs from "@/assets/view-upstairs.jpg";
import middle from "@/assets/view-partner.jpg";
import garden from "@/assets/view-visit.jpg";
import { flat, phone, ramp, scene, still } from "@/lib/scene";

// name, what it's like, picture from that seat, where it is on the plan (0 to 1)
const seats: [string, string, StaticImageData, string, number, number][] = [
  ["Upstairs", "Level with the tops of the columns, looking over the whole room.", upstairs, "View over the hall from the upper floor", 0.133, 0.5],
  ["Under the columns", "Rattan chairs and round tables, a few steps from the counter.", middle, "Round wooden table with rattan chairs under the bamboo", 0.521, 0.582],
  ["By the garden", "Cushioned benches and tall windows onto the plants outside.", garden, "Tables and tall windows beside the garden", 0.508, 0.17],
];
const START = 0.08, STEP = (1 - START) / 3;

/** The hall from above, cut open like an architect's plan. Scrolling drops you into each seat. */
export function Seats() {
  const host = useRef<HTMLElement>(null);
  useEffect(() => {
    if (flat()) return;
    const el = host.current!, stage = el.querySelector<HTMLElement>(".stage")!, map = el.querySelector<HTMLElement>(".plan")!, views = [...el.querySelectorAll<HTMLElement>(".eye")], marks = [...el.querySelectorAll<HTMLElement>(".mark")], tabs = [...el.querySelectorAll<HTMLElement>(".spots button")];
    let now = -2;
    const draw = (p: number) => {
      const W = stage.clientWidth, H = stage.clientHeight, up = W < 761, bw = up ? Math.max(W, H * 9 / 16) : Math.max(W, H * 16 / 9), bh = up ? bw * 16 / 9 : bw * 9 / 16;
      const i = Math.min(2, Math.max(0, Math.floor((p - START) / STEP))), u = Math.max(0, (p - START - i * STEP) / STEP), last = i === 2;
      const k = ramp(u, 0, 0.42) * (last ? 1 : 1 - ramp(u, 0.84, 1)), open = ramp(u, 0.26, 0.55) * (last ? 1 : 1 - ramp(u, 0.76, 0.93));
      const [, , , , sx, sy] = seats[i], tx = up ? sy : sx, ty = up ? 1 - sx : sy, z = 1 + k * 3, px = (W - bw) / 2 + tx * bw, py = (H - bh) / 2 - (up ? H * 0.14 : 0) + ty * bh, cx = px + (W / 2 - px) * k, cy = py + (H * 0.46 - py) * k;
      map.style.width = `${bw}px`; map.style.height = `${bh}px`;
      map.style.transform = `translate3d(${(cx - tx * bw * z).toFixed(1)}px,${(cy - ty * bh * z).toFixed(1)}px,0) scale(${z.toFixed(4)})`;
      map.style.visibility = open === 1 ? "hidden" : "visible";
      marks.forEach((m, j) => { const [, , , , a, b] = seats[j]; m.style.left = `${(up ? b : a) * 100}%`; m.style.top = `${(up ? 1 - a : b) * 100}%`; m.style.opacity = String(j === i ? 1 - ramp(k, 0.7, 1) : 1 - ramp(k, 0, 0.35)); m.style.setProperty("--z", String(1 / z)); });
      views.forEach((v, j) => {
        const o = j === i ? open : 0; v.style.visibility = o ? "visible" : "hidden";
        if (o) { v.style.clipPath = o === 1 ? "none" : `circle(${(o * Math.hypot(W, H) * 0.56).toFixed(0)}px at ${cx.toFixed(0)}px ${cy.toFixed(0)}px)`; (v.firstElementChild as HTMLElement).style.transform = `scale(${(1.16 - 0.16 * ramp(u, 0.26, 0.9)).toFixed(4)})`; }
      });
      tabs.forEach((t, j) => t.style.setProperty("--done", String(j < i ? 1 : j > i ? 0 : Math.min(1, u))));
      const on = p < START ? -1 : i;
      if (on !== now) { now = on; tabs.forEach((t, j) => t.setAttribute("aria-pressed", String(j === on))); }
    };
    el.classList.add("live");
    return scene(el, draw, 0.11);
  }, []);
  const [sel, setSel] = useState(-1); // phones: one view at a time, chosen with the buttons
  useEffect(() => { if (phone()) setSel(0); }, []);
  const go = (i: number) => {
    const el = host.current!;
    if (phone()) return setSel(i);
    if (still()) el.querySelectorAll(".eye")[i].scrollIntoView({ block: "center" });
    else scrollTo({ top: el.getBoundingClientRect().top + scrollY + (START + (i + 0.64) * STEP) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };
  return <section className="seats on-dark" id="seats" ref={host} data-tone="dark"><div className="stage">
    <div className="plan"><Image src={plan} alt="Floor plan of the hall from above, with the pastry counters, tables and bamboo columns" fill loading="eager" sizes="(max-width: 760px) 1px, 140vw" className="max-[760px]:hidden" /><Image src={planTall} alt="" fill loading="eager" sizes="(max-width: 760px) 130vw, 1px" className="min-[761px]:hidden" />
      {seats.map(([n], i) => <button key={n} type="button" className="mark" onClick={() => go(i)} tabIndex={-1} aria-hidden="true"><i /><span>{n}</span></button>)}</div>
    {seats.map(([n, , src, alt], i) => <div className={`eye ${i === Math.max(0, sel) ? "on" : ""}`} key={n}><Image src={src} alt={alt} fill sizes="100vw" /></div>)}
    <div className="above"><h2>Find your seat</h2></div>
    <div className="spots">{seats.map(([n, d], i) => <button key={n} type="button" aria-pressed={i === sel} onClick={() => go(i)}><b>{n}</b><span>{d}</span></button>)}</div>
  </div></section>;
}
