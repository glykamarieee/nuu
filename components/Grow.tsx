"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import full from "@/assets/column.webp";
import { phone, ramp, scene, still } from "@/lib/scene";
import { Rise } from "./Rise";

const COUNT = 47, START = 14; // the first poles rise by themselves
const steps = [["Narrow at the floor", "Each column starts as a tight ring of bamboo poles."], ["Then it climbs", "A second ring overlaps the first, then a third, each leaning out a little more."], ["And opens at the ceiling", "At the top it spreads wide, like a palm. It's the shape in our logo, and the shape you sit under."]];

/** A bamboo column that rises pole by pole as you scroll. */
export function Grow() {
  const host = useRef<HTMLElement>(null), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (still()) return;
    const small = phone();
    const el = host.current!, c = ref.current!, g = c.getContext("2d")!, text = [...el.querySelectorAll<HTMLElement>(".step")], frames: (HTMLImageElement | undefined)[] = [];
    const born = performance.now();
    let at = 0, gone = false, last = -1;
    const draw = () => {
      const want = Math.round(small ? ramp(performance.now() - born, 300, 3000) * COUNT : ramp(performance.now() - born, 200, 1700) * START + ramp(at, 0, 0.86) * (COUNT - START)); let i = want;
      while (i > 0 && !frames[i]) i--;
      if (i === last) return; last = i;
      g.clearRect(0, 0, c.width, c.height); if (i) g.drawImage(frames[i]!, 0, 0, c.width, c.height);
    };
    el.classList.add(small ? "rising" : "live");
    const order = [...new Set([COUNT, ...[8, 4, 2, 1].flatMap((k) => Array.from({ length: COUNT }, (_, i) => i + 1).filter((i) => i % k === 0))])].filter((i) => !small || i % 2 === 0 || i === COUNT);
    void Promise.all(Array.from({ length: 6 }, async () => {
      for (let i = order.shift(); i && !gone; i = order.shift()) { const n = i, im = new window.Image(); im.src = `/column/v1/${String(n).padStart(2, "0")}.webp`; try { await im.decode(); frames[n] = im; last = -1; draw(); } catch {} }
    }));
    let raf = requestAnimationFrame(function rise(t) { draw(); if (t - born < (small ? 3400 : 1800)) raf = requestAnimationFrame(rise); });
    const stop = small ? () => {} : scene(el, (p) => {
      at = p; draw();
      text.forEach((t, i) => { const a = i * 0.3, o = (i ? ramp(p, a - 0.02, a + 0.06) : 1) * (i < 2 ? 1 - ramp(p, a + 0.22, a + 0.29) : 1); t.style.opacity = String(o); t.style.transform = `translate3d(0,${(1 - o) * 14}px,0)`; });
    });
    return () => { gone = true; stop(); cancelAnimationFrame(raf); el.classList.remove("live", "rising"); };
  }, []);
  return <section className="growing" ref={host}><div className="stage wrap page-head">
    <div><h1><Rise>A cafe that grows upward</Rise></h1><div className="steps">{steps.map(([h, t]) => <div className="step" key={h}><h2>{h}</h2><p>{t}</p></div>)}</div></div>
    <div className="column"><Image src={full} alt="One of the cafe's bamboo columns, narrow at the floor and wide at the ceiling" sizes="(max-width: 760px) 90vw, 50vw" preload /><canvas ref={ref} width={860} height={960} aria-hidden="true" /></div>
  </div></section>;
}
