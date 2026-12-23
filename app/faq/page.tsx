import type { Metadata } from "next";
import Link from "next/link";
import view from "@/assets/view-faq.jpg";
import { HeadPhoto } from "@/components/HeadPhoto";
import { Rise } from "@/components/Rise";
import { faqs } from "@/data/faq";
import { cafe } from "@/data/cafe";
export const metadata: Metadata = { title: "FAQ", description: "Opening hours, location, pets, pastry discounts and ordering at NÚU Cafe in Mactan, Cebu.", alternates: { canonical: "/faq" } };
export default function Page() {
  return <><div className="page-head photo on-dark" data-tone="dark"><HeadPhoto src={view} /><h1><Rise>Good questions</Rise></h1></div><div className="page grid gap-x-20 gap-y-12 md:grid-cols-[1fr_2.2fr]" data-tone="light"><div><p className="max-w-[32ch]">Something missing? Call <a className="link" href={cafe.phoneLink}>{cafe.phone}</a> and the staff will help.</p></div>
    <div className="faq">{faqs.filter((f) => !f.chatOnly).map((f) => <details key={f.id} name="faq"><summary>{f.q}<svg viewBox="0 0 34 24" aria-hidden="true"><path d="M2 3C10 5 16 12 17 22C18 12 24 5 32 3M8 2C13 6 16 13 17 22C18 13 21 6 26 2" fill="none" stroke="currentColor" strokeWidth="2" /></svg></summary>
      <div><p>{f.a}</p>{f.link && (f.link.href.startsWith("/") ? <Link className="link inline-block py-2" href={f.link.href}>{f.link.label}</Link> : <a className="link inline-block py-2" href={f.link.href}>{f.link.label}</a>)}</div></details>)}</div></div></>;
}
