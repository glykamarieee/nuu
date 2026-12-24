"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cafe, isConcept } from "@/data/cafe";
import { status } from "@/lib/hours";
import { walkAgain } from "./Guide";
import { Icon } from "./Icon";
import { OrderButton } from "./Order";
import { Wordmark } from "./Wordmark";

export function Header() {
  const path = usePathname();
  const link = (href: string, label: string, cls = "") => <Link href={href} className={cls} aria-current={path === href ? "page" : undefined}>{label}</Link>;
  return <>
    <a className="btn skip" href="#main">Skip to content</a>
    {isConcept && <p className="concept">Design concept. Not NÚU Cafe&apos;s official website.</p>}
    <header className="head wrap">
      <nav aria-label="Main">{link("/", "Home")}{link("/menu", "Menu")}{link("/about", "About")}</nav>
      <Link href="/" className="brand" aria-label="NÚU Cafe home"><Wordmark /></Link>
      <nav aria-label="Visit and order">{link("/visit", "Visit")}<OrderButton className="btn" /></nav>
    </header>
  </>;
}
export function BottomBar() {
  const path = usePathname();
  return <nav className="bottom on-dark" aria-label="Quick actions">
    {path === "/" ? <button type="button" onClick={walkAgain}><Icon name="home" />Home</button> : <Link href="/"><Icon name="home" />Home</Link>}
    {path === "/menu" ? <button type="button" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}><Icon name="menu" />Menu</button> : <Link href="/menu"><Icon name="menu" />Menu</Link>}<span className="slot"><Icon name="bag" /><OrderButton className="go" short /></span>
    <a href={cafe.directions} target="_blank" rel="noopener"><Icon name="pin" />Map</a><button type="button" onClick={() => dispatchEvent(new Event("nuu-chat"))}><Icon name="chat" />Ask us</button></nav>;
}
export function OpenStatus() {
  const [text, setText] = useState("Open every day, 8AM to 12AM");
  useEffect(() => { const f = () => setText(status(new Date()).text); f(); const t = setInterval(f, 30000); return () => clearInterval(t); }, []);
  return <>{text}</>;
}
