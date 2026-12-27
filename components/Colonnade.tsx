"use client";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import brunch from "@/assets/brunch.jpg";
import bakery from "@/assets/cromboloni.jpg";
import bar from "@/assets/matcha-1.jpg";
import { flat, ramp, scene } from "@/lib/scene";

const cols: [string, string, StaticImageData, string, string, string][] = [
  ["The counter", "It runs through the middle of the room, so whatever is fresh is the first thing you walk past.", bakery, "Chocolate cromboloni with almonds and pistachio", "/#tray", "See the pastries"],
  ["The bar", "Coffee, matcha and fruit tea, poured in glasses with our name on them.", bar, "Iced matcha strawberry latte", "/menu#matcha-strawberry-latte", "See the drinks"],
  ["The kitchen", "Toast, eggs and pasta, from morning until last orders at 11PM.", brunch, "Creamy pasta with bacon, basil and a croissant", "/menu", "See the food"],
];
/** Half the outline of one bamboo column, foot to ceiling: how far it reaches from the middle at each height. */
const reach = (t: number) => 0.205 + 0.295 * Math.pow(t, 2.1);
const outline = (() => { const r = Array.from({ length: 21 }, (_, i) => i / 20), f = (x: number) => `${(x * 100).toFixed(2)}%`; return `polygon(${[...r.map((t) => `${f(0.5 - reach(t))} ${f(1 - t)}`), ...[...r].reverse().map((t) => `${f(0.5 + reach(t))} ${f(1 - t)}`)].join(", ")})`; })();

/** Three photos standing like the hall's columns. They rise from the ledge, then each one takes its turn. */
export function Colonnade() {
  const host = useRef<HTMLElement>(null), [on, setOn] = useState(0), held = useRef(false);
  useEffect(() => {
    if (flat() || innerHeight < 560) return;
    const el = host.current!, all = [...el.querySelectorAll<HTMLElement>(".shaft")]; let was = -1;
    el.classList.add("live");
    const stop = scene(el, (p) => {
      all.forEach((s, i) => s.style.setProperty("--up", (0.3 + 0.7 * ramp(p, i * 0.04, 0.16 + i * 0.04)).toFixed(4)));
      const k = p < 0.52 ? 0 : p < 0.76 ? 1 : 2;
      if (k !== was) { was = k; if (!held.current) setOn(k); }
    });
    return () => { stop(); el.classList.remove("live"); };
  }, []);
  const [name, text, , , to, go] = cols[on];
  return <section className="colonnade on-dark" ref={host} data-tone="dark">
    <div className="stage">
      <div className="words"><h2>Bakery first, brunch after</h2>
        <div className="turn" key={name}><h3>{name}</h3><p>{text}</p><Link className="btn light" href={to}>{go}</Link></div></div>
      <div className="shafts" onMouseLeave={() => { held.current = false; }}>
        {cols.map(([n, t, src, alt, href, label], i) => <div className={`shaft ${i === on ? "on" : ""}`} key={n}>
          <button type="button" aria-pressed={i === on} aria-label={`${n}: ${alt}`} style={{ clipPath: outline, WebkitClipPath: outline }} onMouseEnter={() => { held.current = true; setOn(i); }} onFocus={() => setOn(i)} onClick={() => setOn(i)}><span className="photo"><Image src={src} alt="" fill sizes="(max-width: 760px) 74vw, 34vw" quality={82} /></span></button>
          <b>{n}</b><div className="say"><p>{t}</p><Link href={href} className="link">{label}</Link></div></div>)}
      </div>
    </div></section>;
}
