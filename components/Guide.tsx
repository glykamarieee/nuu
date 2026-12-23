"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";

const stops = [["walk", "Walk in"], ["day", "Day to night"], ["tray", "Pastries"], ["picks", "Menu"], ["find", "Find us"]] as const;
export const walkAgain = () => dispatchEvent(new Event("nuu-home"));

/** Shows where you are on the home page, and always offers a way back to the walkthrough. */
export function Guide() {
  const path = usePathname(), home = path === "/";
  const [on, setOn] = useState(0);
  const [past, setPast] = useState(false);
  useEffect(() => {
    if (!home) return;
    let raf = 0;
    const read = () => {
      raf = 0; let k = 0;
      stops.forEach(([id], i) => { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < innerHeight * 0.5) k = i; });
      setOn(k); setPast(scrollY > innerHeight * 0.8);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(read); };
    read(); addEventListener("scroll", go, { passive: true });
    return () => { removeEventListener("scroll", go); cancelAnimationFrame(raf); };
  }, [home]);
  return <>
    {home && <nav className={`stops ${past ? "" : "hid"}`} aria-label="On this page">{stops.map(([id, l], i) => <a key={id} href={`#${id}`} aria-current={i === on ? "true" : undefined}><span>{l}</span><i /></a>)}</nav>}
    {home ? <button type="button" className={`again ${past ? "" : "hid"}`} onClick={walkAgain}><Icon name="back" />Walk in again</button>
      : <Link className="again" href="/"><Icon name="back" />Back to the walkthrough</Link>}
  </>;
}
