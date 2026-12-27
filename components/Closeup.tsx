"use client";
import { useEffect, useRef, useState } from "react";
import type { FullItem } from "@/data/menu";
import { made } from "@/data/plates";
import { shot } from "@/lib/shot";
import { Buys } from "./Buys";

const Chevron = () => <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M12.5 4l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** One dish or drink up close, with everything you can order it with. Arrows, arrow keys and swipes move along the menu. */
export function Closeup({ item, from, move, close }: { item: FullItem; from: [number, number]; move: (by: number) => void; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), start = useRef(0), [shared, setShared] = useState("Share");
  const drink = item.group === "drinks", parts = made[item.id];
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  const share = async () => {
    const url = `${location.origin}/menu#${item.id}`;
    try { if (navigator.share) await navigator.share({ title: item.name, url }); else { await navigator.clipboard.writeText(url); setShared("Link copied"); setTimeout(() => setShared("Share"), 2000); } } catch {}
  };
  return <dialog ref={ref} className={`closeup ${drink ? "on-dark" : ""}`} data-group={item.group} aria-label={item.name} style={{ "--x": `${from[0]}px`, "--y": `${from[1]}px` } as React.CSSProperties}
    onClose={close} onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
    onTouchStart={(e) => { start.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - start.current; if (Math.abs(d) > 70) move(d < 0 ? 1 : -1); }}>
    <button type="button" className="x" onClick={() => ref.current!.close()}>Close</button>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <div className="art"><div className={drink ? "glass" : "dish"} key={item.id}><img {...shot(item)} srcSet={undefined} alt="" /></div></div>
    <div className="told" key={item.id}><h2>{item.name}</h2>{item.desc && <p>{item.desc}</p>}
      {parts && <ul className="parts" aria-label="What goes in it">{parts.map((w, i) => <li key={w} style={{ "--w": i } as React.CSSProperties}>{w}</li>)}</ul>}
      <Buys item={item} all />{item.choices && <p className="small">Choose the fried side or bread in your order.</p>}
      <button type="button" className="link min-h-11 justify-self-start" onClick={share}>{shared}</button></div>
    <div className="along"><button type="button" aria-label="Previous" onClick={() => move(-1)}><Chevron /></button><button type="button" aria-label="Next" onClick={() => move(1)}><Chevron /></button></div>
  </dialog>;
}
