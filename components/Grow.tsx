"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import full from "@/assets/build.jpg";
import { BUILD, buildSrc } from "@/lib/build";
import { phone, ramp, scene, still } from "@/lib/scene";
import { Rise } from "./Rise";

const steps = [["Narrow at the floor", "Each column starts as a tight ring of bamboo poles."], ["Then it climbs", "A second ring overlaps the first, then a third, each leaning out a little more."], ["It opens at the ceiling", "At the top it spreads wide, like a palm. It's the shape in our logo."], ["Now sit under it", "The lights come up, the tables are set, and there's a chair for you."]];

/** The whole hall builds itself around you as you scroll: columns rise pole by pole, then the lights and tables arrive. */
export function Grow() {
  const host = useRef<HTMLElement>(null), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (still()) return;
    const small = phone(), set = small ? "tall" : "wide", list = BUILD[set];
    const el = host.current!, c = ref.current!, g = c.getContext("2d", { alpha: false })!, text = [...el.querySelectorAll<HTMLElement>(".step")], got: (HTMLImageElement | undefined)[] = [];
    c.width = small ? 800 : 1600; c.height = small ? 1000 : 900;
    let at = small ? 1 : 0, gone = false, raf = 0, begun = 0, last = "";
    // the two finished pictures either side of this moment, blended, so it never steps
    const draw = () => {
      let a = Math.floor(at * (list.length - 1)), b = a + 1; const want = at * (list.length - 1);
      while (a > 0 && !got[a]) a--;
      while (b < list.length && !got[b]) b++;
      if (!got[a]) return;
      const mix = got[b] ? (want - a) / (b - a) : 0, key = `${a} ${b} ${mix.toFixed(3)}`;
      if (key === last) return; last = key;
      g.globalAlpha = 1; g.drawImage(got[a]!, 0, 0, c.width, c.height);
      if (mix > 0.004) { g.globalAlpha = Math.min(1, mix); g.drawImage(got[b]!, 0, 0, c.width, c.height); }
      if (!small || begun) el.classList.add("drawn");
    };
    el.classList.add(small ? "rising" : "live");
    const order = [...new Set([0, ...[8, 4, 2, 1].flatMap((k) => list.map((_, i) => i).filter((i) => i % k === 0)), list.length - 1])];
    // phones watch it once, when it is all there. Bigger screens scroll it.
    const play = (t: number) => { if (gone) return; begun ||= t; at = ramp(t - begun, 0, 5200); draw(); if (at < 1) raf = requestAnimationFrame(play); };
    const load = Promise.all(Array.from({ length: 5 }, async () => {
      for (let i = order.shift(); i !== undefined && !gone; i = order.shift()) { const n = i, im = new window.Image(); im.src = buildSrc(set, list[n]); try { await im.decode(); got[n] = im; if (!small) { last = ""; draw(); } } catch {} }
    }));
    if (small) void load.then(() => { if (!gone && got[0]) raf = requestAnimationFrame(play); });
    const stop = small ? () => {} : scene(el, (p) => {
      at = ramp(p, 0, 0.02) * 0.02 + Math.min(1, Math.max(0, (p - 0.01) / 0.83)) * 0.98; draw();
      text.forEach((t, i) => { const a = [0, 0.27, 0.54, 0.8][i], z = [0.27, 0.54, 0.8, 2][i], o = (i ? ramp(p, a - 0.01, a + 0.05) : 1) * (1 - ramp(p, z - 0.06, z - 0.01)); t.style.opacity = o.toFixed(3); t.style.transform = `translate3d(0,${((1 - o) * 14).toFixed(1)}px,0)`; });
    });
    return () => { gone = true; stop(); cancelAnimationFrame(raf); el.classList.remove("live", "rising", "drawn"); };
  }, []);
  return <section className="growing on-dark" ref={host} data-tone="dark"><div className="stage">
    <div className="hall"><Image src={full} alt="The bamboo hall at dusk, with every column lit and the tables set" fill sizes="(max-width: 760px) 180vw, 100vw" quality={75} preload /><canvas ref={ref} aria-hidden="true" /></div>
    <div className="told-hall"><h1><Rise>A cafe that grows upward</Rise></h1><div className="steps">{steps.map(([h, t]) => <div className="step" key={h}><h2>{h}</h2><p>{t}</p></div>)}</div></div>
  </div></section>;
}
