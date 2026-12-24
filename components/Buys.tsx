"use client";
import { useState } from "react";
import type { FullItem } from "@/data/menu";
import { peso } from "@/lib/order";
import { useOrder } from "./Order";

/** Tap a price to add it. Anything with more than two options opens up close, where there's room to choose. */
export function Buys({ item, all, open }: { item: FullItem; all?: boolean; open?: (e: React.MouseEvent) => void }) {
  const { add } = useOrder(), [did, setDid] = useState(-1);
  const buy = (v: number) => { add(item.id, v); setDid(v); setTimeout(() => setDid(-1), 1100); };
  if (!all && item.variants.length > 2) return <div className="buys"><button type="button" className="buy" onClick={open}>Choose, from {peso(Math.min(...item.variants.map((v) => v.price)))}</button></div>;
  return <div className={`buys ${item.variants.length > 2 ? "many" : ""} ${did >= 0 ? "hop" : ""}`}>{item.variants.map((v, i) => v.dineInOnly || item.soldOut
    ? <span key={v.label} className="only">{v.label} {peso(v.price)}, {item.soldOut ? "sold out" : "dine-in only"}</span>
    : <button key={v.label} type="button" className={`buy ${did === i ? "did" : ""}`} onClick={() => buy(i)} aria-label={`Add ${item.name}${v.label ? `, ${v.label}` : ""}, ${peso(v.price)}`}>
        {did === i ? "Added" : <>{v.label && <span>{v.label}</span>}{peso(v.price)}<Plus /></>}</button>)}</div>;
}
const Plus = () => <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>;
