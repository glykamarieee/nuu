import type { Metadata } from "next";
import { Column } from "@/components/Bamboo";
import { Rise } from "@/components/Rise";
export const metadata: Metadata = { title: "Privacy", description: "What this website stores and why.", alternates: { canonical: "/privacy" } };
export default function Page() {
  return <><div className="page-head on-dark" data-tone="dark"><Column className="ph" /><h1><Rise>Privacy</Rise></h1></div><div className="page" data-tone="light"><div className="grid max-w-[62ch] gap-5">
    <p>This site is a design concept. Its forms don&apos;t send or store what you type.</p>
    <h2 className="!text-[2rem] mt-4">On your device</h2><p>The items in your order are saved in your browser so they&apos;re still there if you reload. Your name, number and notes are not saved. Remove the items or clear your browser data to delete them.</p>
    <h2 className="!text-[2rem] mt-4">Chat helper</h2><p>Answers are prepared in advance and matched inside your browser. Your questions aren&apos;t sent anywhere.</p>
    <h2 className="!text-[2rem] mt-4">Other services</h2><p>The map comes from Google and loads when you scroll near it, under Google&apos;s own privacy policy. Vercel hosts the site and may count page visits without cookies.</p>
  </div></div></>;
}
