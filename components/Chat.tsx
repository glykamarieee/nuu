"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { answer, type Reply } from "@/lib/chat";
import { Mark } from "./Bamboo";

const starters = ["Are you open now?", "Where are you?", "Show me the menu", "How do I order?", "Can I bring my pet?"];
type Msg = Reply & { you?: boolean };

export function Chat() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<Msg[]>([{ text: "Hi! I'm an automated helper with quick answers about NÚU. Tap a question or type your own." }]);
  const input = useRef<HTMLInputElement>(null), end = useRef<HTMLDivElement>(null), opener = useRef<HTMLButtonElement>(null), was = useRef(false);
  useEffect(() => { const f = () => setOpen((o) => !o); addEventListener("nuu-chat", f); return () => removeEventListener("nuu-chat", f); }, []);
  useEffect(() => {
    if (open) { was.current = true; if (matchMedia("(pointer:fine)").matches) input.current?.focus(); }
    else if (was.current) opener.current?.focus();
  }, [open]);
  useEffect(() => { if (end.current) end.current.scrollTop = end.current.scrollHeight; }, [log, open]);
  const ask = (q: string) => { if (q.trim()) setLog((l) => [...l, { text: q.trim(), you: true }, answer(q)]); };

  if (!open) return <button ref={opener} type="button" className="chat-btn on-dark" onClick={() => setOpen(true)}><Mark />Ask us</button>;
  return <section className="chat" aria-label="Chat helper" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
    <header className="on-dark"><h2 className="!text-[1.5rem]">Ask NÚU</h2><button type="button" className="x" onClick={() => setOpen(false)}>Close</button></header>
    <div className="log" ref={end} aria-live="polite" tabIndex={0}>
      {log.map((m, i) => <div key={i} className={m.you ? "you" : "them"}>{m.text}{m.link && <><br />
        {m.link.href.startsWith("/") ? <Link className="link inline-block py-2" href={m.link.href}>{m.link.label}</Link> : <a className="link inline-block py-2" href={m.link.href}>{m.link.label}</a>}</>}</div>)}
    </div>
    <div className="chips !mx-0 !px-4">{starters.map((s) => <button key={s} type="button" className="chip" onClick={() => ask(s)}>{s}</button>)}</div>
    <form className="flex gap-2 p-4" onSubmit={(e) => { e.preventDefault(); ask(input.current!.value); input.current!.value = ""; }}>
      <div className="field flex-1"><input ref={input} aria-label="Your question" placeholder="Try: how much is ube latte" maxLength={200} /></div><button className="btn !px-5">Ask</button>
    </form>
  </section>;
}
