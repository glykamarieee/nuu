"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import day from "@/assets/visit-day.jpg";
import night from "@/assets/visit-night.jpg";
import poles from "@/assets/poles.webp";
import { cebuTime, status } from "@/lib/hours";
import { Rise } from "./Rise";

const marks: [number, string, string][] = [[8, "8AM", "Doors open"], [21, "9PM", "Weekday pastries, 30% off until 10PM"], [23, "11PM", "Last orders"], [24, "12AM", "Doors close"]];
const place = (h: number) => ((h - 8) / 16) * 100;

/** The cafe as it looks at this hour in Mactan, with the day marked along a bamboo pole. */
export function RightNow() {
  const [now, setNow] = useState<{ m: number; text: string } | null>(null);
  useEffect(() => { const f = () => { const d = new Date(); setNow({ m: cebuTime(d).minutes, text: status(d).text }); }; f(); const t = setInterval(f, 15000); return () => clearInterval(t); }, []);
  const m = now?.m ?? 600, dark = m < 345 || m >= 1065, h = m / 60, open = h >= 8;
  const time = `${Math.floor(h) % 12 || 12}:${String(m % 60).padStart(2, "0")}${h < 12 ? "AM" : "PM"}`;
  return <section className="rightnow page-head">
    <div className="top"><div><h1><Rise>Visit us</Rise></h1><p>{now ? <>It&apos;s <b>{time}</b> in Mactan. {now.text}.</> : "Open every day, 8AM to midnight."}</p></div></div>
    <div className="window"><Image src={dark ? night : day} alt={dark ? "A 3D view of the hall at night, with every bamboo column lit" : "The cafe by day, with light coming through the garden windows"} fill quality={82} sizes="(max-width: 760px) 200vw, 100vw" preload /></div>
    <div className="daypole"><div className="pole" aria-hidden="true"><i style={{ backgroundImage: `url(${poles.src})` }} />{open && <em style={{ left: `${place(h)}%` }} />}</div>
      <ol>{marks.map(([at, t, l]) => <li key={t} style={{ "--x": `${place(at)}%` } as React.CSSProperties}><b>{t}</b> {l}</li>)}</ol></div>
  </section>;
}
