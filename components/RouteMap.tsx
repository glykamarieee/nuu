"use client";
import { useEffect, useRef, useState } from "react";
import { cafe, fullAddress } from "@/data/cafe";
import { ramp, scene, still } from "@/lib/scene";
import { OpenStatus } from "./Chrome";
import { CopyButton } from "./CopyButton";

const PLACE = "NUU Cafe, Soong Dos Road, Mactan, Lapu-Lapu City, Cebu";
const starts: [string, string][] = [["The airport", "Mactan-Cebu International Airport"], ["Cebu IT Park", "Cebu IT Park, Cebu City"], ["Mactan Newtown", "The Mactan Newtown, Lapu-Lapu City"], ["Mactan Shrine", "Mactan Shrine, Lapu-Lapu City"]];
const embed = (from: string) => (from ? `https://www.google.com/maps?saddr=${encodeURIComponent(from)}&daddr=${encodeURIComponent(PLACE)}&output=embed` : cafe.mapEmbed);
const go = (from: string) => (from ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(PLACE)}` : cafe.directions);

/** A Google map that opens out from the cafe's pin and draws the way from wherever you're starting. */
export function RouteMap({ grow = false }: { grow?: boolean }) {
  const host = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [from, setFrom] = useState("");
  useEffect(() => {
    const el = host.current!, o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); o.disconnect(); } }, { rootMargin: "500px" });
    o.observe(el);
    if (!grow || still()) return () => o.disconnect();
    const map = el.querySelector<HTMLElement>(".map")!, card = el.querySelector<HTMLElement>(".card")!, wide = innerWidth > 760;
    const stop = wide ? scene(el, (p) => {
      const t = ramp(p, 0, 0.62), c = ramp(p, 0.45, 0.72);
      map.style.clipPath = t < 1 ? `circle(${(13 + t * 75).toFixed(2)}% at ${(50 + t * 12).toFixed(1)}% 50%)` : "none";
      card.style.opacity = String(c); card.style.transform = `translate3d(${(1 - c) * -50}px,0,0)`; card.style.visibility = c < 0.02 ? "hidden" : "visible";
    }) : () => {};
    return () => { o.disconnect(); stop(); };
  }, [grow]);
  const name = starts.find(([, q]) => q === from)?.[0];
  return <section className={`find ${grow ? "grow" : ""}`} id="find" ref={host} data-tone="light"><div className="stage">
    <div className="map">{near ? <iframe key={from} src={embed(from)} title={from ? `Google Map with the route from ${name} to NÚU Cafe` : "Google Map showing NÚU Cafe"} allowFullScreen referrerPolicy="no-referrer-when-downgrade" /> : <p className="hold">Map loading</p>}</div>
    <div className="card">
      <h2>Find us in Mactan</h2>
      <p>{cafe.street}, {cafe.area}. <CopyButton text={`${cafe.name}, ${fullAddress}`} label="Copy address" /></p>
      <fieldset><legend>Where are you coming from?</legend>
        <div className="flex flex-wrap gap-2">{starts.map(([l, q]) => <button key={q} type="button" className="chip" aria-pressed={from === q} onClick={() => setFrom(from === q ? "" : q)}>{l}</button>)}</div></fieldset>
      <a className="btn" href={go(from)} target="_blank" rel="noopener">{name ? `Directions from ${name[0].toLowerCase() === "t" ? name.toLowerCase() : name}` : "Get directions"}</a>
      <p className="small"><OpenStatus />. Call <a className="link" href={cafe.phoneLink}>{cafe.phone}</a></p>
    </div>
  </div></section>;
}
