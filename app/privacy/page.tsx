import type { Metadata } from "next";
import { Rise } from "@/components/Rise";
export const metadata: Metadata = { title: "Privacy", description: "What this website stores and why.", alternates: { canonical: "/privacy" } };
const parts = [
  ["On your device", "The items in your order are saved in your browser so they're still there if you reload. Your name, number and notes are not saved. Remove the items or clear your browser data to delete them."],
  ["Chat helper", "Answers are prepared in advance and matched inside your browser. Your questions aren't sent anywhere."],
  ["Other services", "The map comes from Google and loads when you scroll near it, under Google's own privacy policy. Vercel hosts the site and may count page visits without cookies."],
];
export default function Page() {
  return <div className="plain" data-tone="light">
    <div className="page-head"><h1><Rise>Privacy</Rise></h1></div>
    <p className="lead">This site is a design concept. Its forms don&apos;t send or store what you type.</p>
    <div className="terms">{parts.map(([h, t]) => <section key={h}><h2>{h}</h2><p>{t}</p></section>)}</div>
  </div>;
}
