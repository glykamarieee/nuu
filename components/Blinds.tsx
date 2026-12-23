"use client";
import { useEffect, useRef } from "react";
import day from "@/assets/day.jpg";
import night from "@/assets/night.jpg";
import { clock } from "@/lib/hours";
import { ramp, scene, still } from "@/lib/scene";

const SLATS = 14, OPEN = 480, CLOSE = 1440;
const notes: [number, string][] = [
  [600, "Doors open at 8AM, every day of the week."], [1020, "Coffee, pastries and brunch under the bamboo."],
  [1260, "The sun goes down and the columns light up."], [1320, "On weekdays, every pastry is 30% off until 10PM."],
  [1380, "Last orders are at 11PM."], [1441, "Finish your coffee. Doors close at 12AM."],
];

/** The same view of the cafe by day and by night, on two sides of a bamboo blind. */
export function Blinds() {
  const host = useRef<HTMLElement>(null), time = useRef<HTMLOutputElement>(null), note = useRef<HTMLParagraphElement>(null), range = useRef<HTMLInputElement>(null), held = useRef(false), show = useRef<(p: number) => void>(() => {});
  useEffect(() => {
    const slats = [...host.current!.querySelectorAll<HTMLElement>(".slat")], root = host.current!;
    show.current = (p) => {
      const m = Math.round((OPEN + p * (CLOSE - OPEN)) / 15) * 15, c = m >= CLOSE ? "12AM" : clock(m), n = notes.find(([t]) => m < t)![1];
      slats.forEach((s, i) => { s.style.transform = `rotateX(${(ramp(p, 0.4 + i * 0.018, 0.6 + i * 0.018) * 180).toFixed(2)}deg)`; });
      root.style.setProperty("--p", p.toFixed(4));
      if (time.current!.textContent !== c) time.current!.textContent = c;
      if (note.current!.textContent !== n) note.current!.textContent = n;
      range.current!.setAttribute("aria-valuetext", c);
      if (!held.current) range.current!.value = String(m);
    };
    show.current(0);
    return still() ? undefined : scene(root, (p) => show.current(p));
  }, []);
  const pick = () => {
    const p = (Number(range.current!.value) - OPEN) / (CLOSE - OPEN), el = host.current!;
    if (still()) show.current(p); else scrollTo({ top: el.getBoundingClientRect().top + scrollY + p * (el.offsetHeight - innerHeight), behavior: "instant" });
  };
  return <section className="blinds" ref={host} data-tone="light"><div className="stage wrap">
    <div className="blind" role="img" aria-label="NÚU Cafe seen from upstairs, by day and by night: bamboo columns over the tables and pastry counter">
      {Array.from({ length: SLATS }, (_, i) => <div className="slat" key={i} style={{ "--at": `${(i / (SLATS - 1)) * 100}%` } as React.CSSProperties}>
        <i style={{ backgroundImage: `url(${day.src})` }} /><i style={{ backgroundImage: `url(${night.src})` }} /></div>)}
    </div>
    <div className="hours">
      <h2>One room, all day</h2>
      <output ref={time} className="now" aria-live="off">8AM</output>
      <p ref={note} className="say">{notes[0][1]}</p>
      <label className="dial"><span className="sr-only">Time of day</span><span className="fill" aria-hidden="true" />
        <input ref={range} type="range" min={OPEN} max={CLOSE} step={15} defaultValue={OPEN} onInput={pick} onPointerDown={() => { held.current = true; }} onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }} />
        <span className="ends" aria-hidden="true"><span>8AM</span><span>12AM</span></span></label>
    </div>
  </div></section>;
}
