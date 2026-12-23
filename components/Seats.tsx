"use client";
import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import upstairs from "@/assets/day.jpg";
import middle from "@/assets/view-partner.jpg";
import garden from "@/assets/view-visit.jpg";

const seats: [string, string, StaticImageData, string][] = [
  ["Under the columns", "Rattan chairs and round tables, close to the counter for a second pastry.", middle, "Round wooden table with rattan chairs under the bamboo"],
  ["By the garden", "Long cushioned benches and tall windows onto the plants outside.", garden, "Tables and tall windows beside the garden"],
  ["Upstairs", "Level with the tops of the columns, looking over the whole room.", upstairs, "View over the hall from the upper floor"],
];
/** Pick a spot and the picture changes to match. */
export function Seats() {
  const [on, setOn] = useState(0);
  const [was, setWas] = useState(0);
  const pick = (i: number) => { if (i !== on) { setWas(on); setOn(i); } };
  return <section className="seats" data-tone="light">
    <div className="pics">{seats.map(([n, , src, alt], i) => <Image key={n} src={src} alt={i === on ? alt : ""} fill sizes="(max-width: 760px) 100vw, 62vw" className={i === on ? "on" : i === was ? "was" : ""} />)}</div>
    <div className="choose"><h2>Find your seat</h2>
      <ul>{seats.map(([n, d], i) => <li key={n}><button type="button" aria-pressed={i === on} onClick={() => pick(i)} onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}><b>{n}</b><span>{d}</span></button></li>)}</ul></div>
  </section>;
}
