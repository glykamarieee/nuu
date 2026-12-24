"use client";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import brunch from "@/assets/brunch.jpg";
import bakery from "@/assets/cromboloni.jpg";
import logo from "@/assets/logo.jpg";
import bar from "@/assets/matcha-1.jpg";
import { ramp, scene, still } from "@/lib/scene";

const cards: [string, string, StaticImageData, string, string][] = [
  ["The counter", "Pastries, all day", bakery, "Chocolate cromboloni with almonds and pistachio", "/#tray"],
  ["The bar", "Coffee, matcha, tea", bar, "Iced matcha strawberry latte", "/menu#premium-matcha-latte"],
  ["The kitchen", "Toast, eggs, pasta", brunch, "Creamy pasta with bacon, basil and a croissant", "/menu"],
];
/** Three cards slide out of the cafe's leather folder and fan open. */
export function Folder() {
  const host = useRef<HTMLElement>(null);
  useEffect(() => {
    if (still()) return;
    const el = host.current!, all = [...el.querySelectorAll<HTMLElement>(".leaf")], cover = el.querySelector<HTMLElement>(".cover")!;
    el.classList.add("live");
    return scene(el, (p) => {
      all.forEach((c, i) => {
        const a = ramp(p, 0.04 + i * 0.07, 0.42 + i * 0.07), b = ramp(p, 0.36, 0.84), s = i - 1;
        c.style.transform = `translate3d(${(s * 82 * b).toFixed(2)}%,${(-a * 66 + Math.abs(s) * b * 13).toFixed(2)}%,0) rotate(${(s * 13 * b).toFixed(2)}deg)`;
      });
      cover.style.transform = `translate3d(0,${(ramp(p, 0.2, 0.82) * 44).toFixed(2)}%,0)`;
    });
  }, []);
  return <section className="folder on-dark" ref={host} data-tone="dark"><div className="stage">
    <div className="words"><h2>Bakery first, brunch after</h2><p>The pastry counter runs through the middle of the room, so whatever is fresh is the first thing you walk past. Past it there&apos;s coffee, matcha and brunch, until midnight.</p>
      <div className="btns"><Link className="btn light" href="/menu">See the menu</Link><Link className="btn quiet" href="/visit">Plan a visit</Link></div></div>
    <div className="deck"><div className="back" aria-hidden="true" />
      {cards.map(([n, d, src, alt, to]) => <Link className="leaf" key={n} href={to}><span className="pic"><Image src={src} alt={alt} fill sizes="(max-width: 760px) 50vw, 340px" /></span><b>{n}</b><span>{d}</span></Link>)}
      <Image className="cover" src={logo} alt="NÚU logo pressed into brown leather" sizes="(max-width: 760px) 70vw, 440px" /></div>
  </div></section>;
}
