"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import hall from "@/assets/view-about.jpg";
import { answer, type Reply } from "@/lib/chat";
import { OpenStatus } from "./Chrome";
import { Icon } from "./Icon";
import { Wordmark } from "./Wordmark";

const topics = [["clock", "Hours", "Are you open now?"], ["pin", "Find us", "Where are you?"], ["menu", "Menu", "Show me the menu"], ["bag", "Ordering", "How do I order?"], ["tag", "Pastry deal", "When are pastries on sale?"], ["paw", "Pets", "Can I bring my pet?"]] as const;
type Msg = Reply & { you?: boolean };

export function Chat() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null), end = useRef<HTMLDivElement>(null), opener = useRef<HTMLButtonElement>(null), was = useRef(false), timer = useRef(0);
  useEffect(() => { const f = () => setOpen((o) => !o); addEventListener("nuu-chat", f); return () => { removeEventListener("nuu-chat", f); clearTimeout(timer.current); }; }, []);
  useEffect(() => {
    if (open) { was.current = true; if (matchMedia("(pointer:fine)").matches) input.current?.focus(); }
    else if (was.current) opener.current?.focus();
  }, [open]);
  useEffect(() => { end.current?.scrollTo({ top: end.current.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [log, busy, open]);
  const ask = (q: string) => {
    const t = q.trim(); if (!t || busy) return;
    setLog((l) => [...l, { text: t, you: true }]); setBusy(true);
    timer.current = window.setTimeout(() => { setLog((l) => [...l, answer(t)]); setBusy(false); }, 450);
  };

  if (!open) return <button ref={opener} type="button" className="chat-btn" onClick={() => setOpen(true)}><Icon name="chat" />Ask us</button>;
  return <section className="chat" aria-label="Chat helper" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
    <header className="on-dark"><Image src={hall} alt="" fill sizes="400px" /><div><h2><span className="sr-only">Ask NÚU</span><Wordmark /></h2><p><OpenStatus /></p></div>
      <button type="button" className="x" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" /></button></header>
    <div className="log" ref={end} aria-live="polite" tabIndex={0}>
      <p className="hello">Hi! What would you like to know?<span>Quick automated answers about NÚU.</span></p>
      {!log.length && <div className="topics">{topics.map(([icon, l, q]) => <button key={l} type="button" onClick={() => ask(q)}><Icon name={icon} />{l}</button>)}</div>}
      {log.map((m, i) => <div key={i} className={m.you ? "you" : "them"}>{m.text}{m.link && (m.link.href.startsWith("/") ? <Link className="go" href={m.link.href}>{m.link.label}</Link> : <a className="go" href={m.link.href}>{m.link.label}</a>)}</div>)}
      {busy && <div className="them dots" aria-label="Finding an answer"><i /><i /><i /></div>}
    </div>
    {!!log.length && <div className="chips">{topics.map(([, l, q]) => <button key={l} type="button" className="chip" onClick={() => ask(q)}>{l}</button>)}</div>}
    <form onSubmit={(e) => { e.preventDefault(); ask(input.current!.value); input.current!.value = ""; }}>
      <input ref={input} aria-label="Your question" placeholder="Try: how much is ube latte" maxLength={200} /><button aria-label="Ask"><Icon name="send" /></button>
    </form>
  </section>;
}
