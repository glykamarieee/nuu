import type { Metadata } from "next";
import { Column } from "@/components/Bamboo";
import { Rise } from "@/components/Rise";
import { SimpleForm } from "@/components/SimpleForm";
import { Visit } from "@/components/Visit";
export const metadata: Metadata = { title: "Visit and contact", description: "Map, directions, opening hours and contact details for NÚU Cafe in Kalikasan District, Soong Dos Road, Mactan, Lapu-Lapu City.", alternates: { canonical: "/visit" } };
export default function Page() {
  return <><div className="page-head on-dark" data-tone="dark"><Column className="ph" /><h1><Rise>Visit us</Rise></h1><p>Open every day, 8AM to midnight.</p></div><div data-tone="light"><Visit /></div><section data-tone="light" className="page bg-bamboo grid gap-x-20 gap-y-8 md:grid-cols-2" id="contact"><div><h2>Write to us</h2><p className="mt-5 max-w-[34ch]">For anything urgent, like tonight&apos;s table, calling is faster.</p></div>
    <SimpleForm button="Send message" fields={[
      { name: "name", label: "Name", auto: "name", error: "Enter your name." },
      { name: "email", label: "Email", type: "email", auto: "email", error: "Enter an email address, like ana@example.com." },
      { name: "message", label: "Message", type: "long", error: "Write a short message." }]} /></section></>;
}
