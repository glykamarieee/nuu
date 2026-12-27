"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import logo from "@/assets/logo.jpg";
import wide from "@/assets/desk-wide.jpg";
import tall from "@/assets/desk-tall.jpg";
import { cafe, isConcept } from "@/data/cafe";
import { Wordmark } from "./Wordmark";

const parts = ["message", "name", "email"] as const, wrong = { message: "Write a short message.", name: "Enter your name.", email: "Enter an email address, like ana@example.com." };

/** A letter on a cafe table. Finish it and it folds into the envelope. */
export function Letter() {
  const [err, setErr] = useState<Partial<Record<(typeof parts)[number], string>>>({}), [sent, setSent] = useState(false), [today, setToday] = useState("");
  const note = useRef<HTMLParagraphElement>(null), area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { setToday(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Manila" })); }, []);
  useEffect(() => { if (sent) note.current?.focus({ preventScroll: true }); }, [sent]);
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget), bad: typeof err = {};
    for (const p of parts) { const v = String(data.get(p) ?? "").trim(); if (!v || (p === "email" && !/^\S+@\S+\.\S+$/.test(v))) bad[p] = wrong[p]; }
    setErr(bad);
    const first = parts.find((p) => bad[p]);
    if (first) (e.currentTarget.elements.namedItem(first) as HTMLElement).focus(); else setSent(true);
  };
  const tie = (p: (typeof parts)[number]) => ({ id: `l-${p}`, name: p, "aria-invalid": !!err[p], "aria-describedby": err[p] ? `le-${p}` : undefined });
  const oops = (p: (typeof parts)[number]) => err[p] && <p className="err" id={`le-${p}`}>{err[p]}</p>;
  return <section className={`desk ${sent ? "sent" : ""}`} id="contact" data-tone="dark">
    <Image className="top wide" src={wide} alt="" fill sizes="(max-width: 760px) 1px, 100vw" quality={75} /><Image className="top tall" src={tall} alt="" sizes="(max-width: 760px) 100vw, 1px" quality={75} />
    <div className="papers">
      <form className="sheet" noValidate onSubmit={send} inert={sent}>
        <div className="sheet-head"><h2>Write to us</h2><span>{today}</span></div>
        <div className="line-field"><label htmlFor="l-message">Dear NÚU,</label><textarea {...tie("message")} ref={area} rows={5} maxLength={1500} placeholder="Ask about a table or a birthday" onInput={(e) => { const t = e.currentTarget; t.style.height = "auto"; t.style.height = `${Math.min(t.scrollHeight, 400)}px`; }} />{oops("message")}</div>
        <div className="signed"><div className="line-field"><label htmlFor="l-name">From</label><input {...tie("name")} autoComplete="name" placeholder="Your name" />{oops("name")}</div>
          <div className="line-field"><label htmlFor="l-email">Reply to</label><input {...tie("email")} type="email" autoComplete="email" placeholder="Your email" />{oops("email")}</div></div>
        <div className="seal-row"><button className="btn">Fold and send</button>{isConcept && <p>This is a design concept, so nothing is really sent yet.</p>}</div>
      </form>
      <div className="envelope">
        <div className="flap" aria-hidden="true" /><div className="wax" aria-hidden="true"><Wordmark /></div>
        <address>
          <span className="stamp"><Image src={logo} alt="" sizes="110px" /></span>
          <svg className="mark-post" viewBox="0 0 170 84" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="42" cy="42" r="38" /><circle cx="42" cy="42" r="25" />{[24, 34, 44, 54, 64].map((y) => <path key={y} d={`M82 ${y}q11-7 22 0t22 0 22 0 22 0`} />)}</g><path id="ring" d="M42 42m-29.5 0a29.5 29.5 0 1 1 59 0a29.5 29.5 0 1 1-59 0" fill="none" /><text fontSize="8.6" fill="currentColor" letterSpacing="1.5"><textPath href="#ring" startOffset="3%">MACTAN, CEBU</textPath></text><text x="42" y="45" fontSize="8.4" fill="currentColor" textAnchor="middle">{today.replace(/ \d+$/, "")}</text></svg>
          <p>{cafe.name}</p><p>{cafe.street}</p><p>{cafe.area}</p>
          <p><a href={cafe.phoneLink}>{cafe.phone}</a></p><p><a href={`mailto:${cafe.email}`}>{cafe.email}</a></p><p>Messenger: {cafe.messenger}</p>
        </address>
        <small>For tonight&apos;s table, calling is faster. Pets are welcome inside in a carrier, bag or stroller, with you watching them.</small>
      </div>
      <p className="posted" role="status" ref={note} tabIndex={-1}>{sent && <><b>Your letter is ready, but it was not sent.</b> This site is still a concept. To reach the cafe now, call {cafe.phone} or email {cafe.email}. <button type="button" className="link" onClick={() => setSent(false)}>Open the letter again</button></>}</p>
    </div>
  </section>;
}
