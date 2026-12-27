"use client";
import Link from "next/link";
import { useState } from "react";
import { faqs } from "@/data/faq";

const list = faqs.filter((f) => !f.chatOnly);

/** Questions on the left, the chosen answer beside them. On phones each answer opens under its question. */
export function Questions() {
  const [on, setOn] = useState(list[0].id);
  return <div className="faq">{list.map((f) => { const open = f.id === on; return <div className={`ask ${open ? "on" : ""}`} key={f.id}>
    <h2><button type="button" id={`q-${f.id}`} aria-expanded={open} aria-controls={`a-${f.id}`} onClick={() => setOn(open && innerWidth < 761 ? "" : f.id)}>{f.q}<svg viewBox="0 0 34 24" aria-hidden="true"><path d="M2 3C10 5 16 12 17 22C18 12 24 5 32 3M8 2C13 6 16 13 17 22C18 13 21 6 26 2" fill="none" stroke="currentColor" strokeWidth="2" /></svg></button></h2>
    <div className="reply" id={`a-${f.id}`} role="region" aria-labelledby={`q-${f.id}`} hidden={!open}><p>{f.a}</p>{f.link && (f.link.href.startsWith("/") ? <Link className="btn" href={f.link.href}>{f.link.label}</Link> : <a className="btn" href={f.link.href}>{f.link.label}</a>)}</div>
  </div>; })}</div>;
}
