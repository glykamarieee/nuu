"use client";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import dirty from "@/assets/matcha-2.jpg";
import mango from "@/assets/matcha-3.jpg";
import berry from "@/assets/matcha-1.jpg";
import burger from "@/assets/t-burger.jpg";
import mushroom from "@/assets/t-mushroom.jpg";
import salad from "@/assets/t-salad.jpg";
import tea from "@/assets/t-tea.jpg";
import { allItems } from "@/data/menu";
import { peso } from "@/lib/order";

const picks: [string, StaticImageData][] = [
  ["mushroom-open-toast", mushroom], ["matcha-strawberry-latte", berry], ["shrimp-royale-burger", burger], ["dirty-matcha-latte", dirty],
  ["seasonal-garden-egg-salad", salad], ["matcha-mango-latte", mango], ["citron-tea", tea],
];
const rows = picks.map(([id, src]) => ({ item: allItems.find((i) => i.id === id)!, src }));

/** A plain list. The photo beside it follows the row you are on. */
export function Picks() {
  const [on, setOn] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = list.current!.getBoundingClientRect(), p = (innerHeight * (innerWidth < 761 ? 0.66 : 0.52) - r.top) / r.height;
      if (p > -0.4 && p < 1.4) setOn(Math.min(rows.length - 1, Math.max(0, Math.floor(p * rows.length))));
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(read); };
    addEventListener("scroll", go, { passive: true });
    return () => { removeEventListener("scroll", go); cancelAnimationFrame(raf); };
  }, []);
  return <section className="picks wrap" id="picks" data-tone="light">
    <div className="prints" aria-hidden="true">{rows.map(({ item, src }, i) => <Image key={item.id} src={src} alt="" sizes="(max-width: 760px) 60vw, 420px" className={`${src.height > src.width ? "up" : ""} ${i === on ? "on" : i < on ? "past" : ""}`} style={{ aspectRatio: `${src.width}/${src.height}` }} />)}</div>
    <div><h2>From the kitchen and the bar</h2>
      <ul ref={list}>{rows.map(({ item }, i) => <li key={item.id}><Link href={`/menu#${item.id}`} className={i === on ? "on" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} onFocus={() => setOn(i)}><span>{item.name}</span><span>{peso(item.variants[0].price)}</span></Link></li>)}</ul>
      <Link className="btn" href="/menu">See all 18 dishes and 45 drinks</Link></div>
  </section>;
}
