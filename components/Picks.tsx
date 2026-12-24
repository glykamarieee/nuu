"use client";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import glasses from "@/assets/matcha.jpg";
import peg from "@/assets/peg.webp";
import poles from "@/assets/poles.webp";
import burger from "@/assets/t-burger.jpg";
import mushroom from "@/assets/t-mushroom.jpg";
import salad from "@/assets/t-salad.jpg";
import tea from "@/assets/t-tea.jpg";
import { allItems } from "@/data/menu";
import { peso } from "@/lib/order";
import { flat, ramp } from "@/lib/scene";
import { useOrder } from "./Order";

const find = (id: string) => allItems.find((i) => i.id === id)!;
const tickets: [string, StaticImageData][] = [["mushroom-open-toast", mushroom], ["shrimp-royale-burger", burger], ["seasonal-garden-egg-salad", salad], ["citron-tea", tea]];
const drinks: [string, number, number][] = [["matcha-strawberry-latte", 38.96, 15], ["dirty-matcha-latte", 58.8, 27], ["matcha-mango-latte", 79.76, 39]];

function Ticket({ id, src }: { id: string; src: StaticImageData }) {
  const { add } = useOrder(), [did, setDid] = useState(false), item = find(id);
  return <li className="ticket"><Image className="peg" src={peg} alt="" sizes="40px" />
    <div className="paper"><Image src={src} alt="" sizes="260px" /><h3>{item.name}</h3><p>{item.desc}</p>
      <div className="foot-row"><b>{peso(item.variants[0].price)}</b><button type="button" className="buy" aria-label={`Add ${item.name}, ${peso(item.variants[0].price)}`} onClick={() => { add(id, 0); setDid(true); setTimeout(() => setDid(false), 1100); }}>{did ? "Added" : "Add"}</button></div></div></li>;
}

/** Order tickets pegged to a bamboo pole. They slide past as you scroll and swing with the speed, then the bar takes over. */
export function Picks() {
  const host = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (flat()) return;
    const el = host.current!, t = track.current!, stage = t.parentElement!, hung = [...t.querySelectorAll<HTMLElement>(".ticket")].map((n, i) => ({ n, a: 0, v: 0, soft: 0.02 + i * 0.0025 })), pano = t.querySelector<HTMLElement>(".pano")!, img = pano.querySelector<HTMLElement>(".set")!, words = pano.querySelector<HTMLElement>(".bar-text")!, tags = [...pano.querySelectorAll<HTMLElement>(".pin-link")];
    const heads = [...document.querySelectorAll<HTMLElement>(".head nav > *, .head .brand")];
    let raf = 0, seen = false, x = NaN, tone = "", under = "";
    // each part of the header turns white as the photo slides under it
    const tint = (edge: number) => { const now = heads.map((n) => { const b = n.getBoundingClientRect(); return b.width && b.left + b.width / 2 > edge ? 1 : 0; }).join(""); if (now !== under) { under = now; heads.forEach((n, i) => n.classList.toggle("over", now[i] === "1")); } };
    const travel = () => t.scrollWidth - innerWidth;
    const frame = () => {
      raf = seen ? requestAnimationFrame(frame) : 0;
      const r = el.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))), far = travel(), goal = -Math.min(1, p / 0.94) * far, was = x;
      x = Number.isNaN(x) || Math.abs(goal - x) < 0.2 ? goal : x + (goal - x) * 0.13;
      const first = Number.isNaN(was), speed = first ? 0 : x - was;
      if (speed || first) t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      for (const h of hung) { // a light pendulum, pushed by the movement of the pole
        if (!speed && Math.abs(h.a) < 0.02 && Math.abs(h.v) < 0.02) continue;
        h.v += -h.a * h.soft - speed * 0.011; h.v *= 0.955; h.a = Math.max(-16, Math.min(16, h.a + h.v));
        h.n.style.transform = `rotate(${h.a.toFixed(2)}deg)`;
      }
      tint(r.top <= 60 && r.bottom > 60 ? pano.offsetLeft + x : Infinity);
      if (speed || first) {
        const left = pano.offsetLeft + x, inn = 1 - Math.max(0, left) / innerWidth;
        img.style.transform = `translate3d(${(-Math.max(0, left) * 0.16).toFixed(1)}px,-50%,0)`;
        words.style.transform = left < 0 ? `translate3d(${(-left).toFixed(1)}px,0,0)` : ""; // stays put when the photo is wider than the screen
        tags.forEach((g, i) => { const o = ramp(inn, 0.5 + i * 0.14, 0.7 + i * 0.14); g.style.opacity = String(o); g.style.setProperty("--grow", String(o)); });
        const now = left < 40 ? "dark" : "light";
        if (now !== tone) { tone = el.dataset.tone = now; dispatchEvent(new Event("nuu-tone")); }
      }
    };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) tint(Infinity); if (seen && !raf) raf = requestAnimationFrame(frame); });
    // tabbing to something further along brings it into view
    const focus = (e: FocusEvent) => {
      stage.scrollLeft = 0;
      const b = (e.target as HTMLElement).getBoundingClientRect(), at = b.left + b.width / 2 - (Number.isNaN(x) ? 0 : x), far = travel();
      if (b.left > 20 && b.right < innerWidth - 20) return;
      const p = Math.min(1, Math.max(0, (at - innerWidth / 2) / far)) * 0.94;
      scrollTo(0, el.getBoundingClientRect().top + scrollY + p * (el.offsetHeight - innerHeight));
    };
    el.classList.add("live"); eye.observe(el); el.addEventListener("focusin", focus);
    return () => { seen = false; tint(Infinity); eye.disconnect(); cancelAnimationFrame(raf); el.removeEventListener("focusin", focus); };
  }, []);
  return <section className="pass" id="picks" ref={host} data-tone="light"><div className="stage"><div className="track" ref={track}>
    <div className="strip"><div className="line"><div className="pole" aria-hidden="true"><i style={{ backgroundImage: `url(${poles.src})` }} /></div>
      <div className="intro"><h2>From the kitchen</h2><p>Four to start with. Add one to your order, or keep going to the bar.</p></div>
      <ul>{tickets.map(([id, src]) => <Ticket key={id} id={id} src={src} />)}</ul></div></div>
    <div className="pano on-dark"><div className="reel"><div className="set"><Image src={glasses} alt="Three iced matcha drinks in NÚU glasses: strawberry, dirty matcha and mango" sizes="(max-width: 760px) 170vh, 110vw" />
      {drinks.map(([id, x, y]) => <Link key={id} href={`/menu#${id}`} className="pin-link" style={{ left: `${x}%`, top: `${y}%` }}><span>{find(id).name} <b>{peso(find(id).variants[0].price)}</b></span></Link>)}</div></div>
      <div className="bar-text"><h2>And from the bar</h2><Link className="btn light" href="/menu">See all 18 dishes and 45 drinks</Link></div></div>
  </div></div></section>;
}
