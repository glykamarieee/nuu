import type { Metadata } from "next";
import view from "@/assets/view-partner.jpg";
import Image from "next/image";
import { Rise } from "@/components/Rise";
import { SimpleForm } from "@/components/SimpleForm";
export const metadata: Metadata = { title: "Partner with us", description: "For suppliers, event hosts, creators and brands who want to work with NÚU Cafe in Mactan, Cebu.", alternates: { canonical: "/partner" } };
export default function Page() {
  return <><div className="page-head"><h1><Rise>Partner with us</Rise></h1></div><div className="view-photo"><Image src={view} alt="" fill sizes="(max-width: 760px) 140vw, 92vw" quality={60} preload /></div><div className="page grid gap-x-20 gap-y-12 md:grid-cols-2" data-tone="light"><div><p className="max-w-[38ch] ">Do you grow, bake, host, film or make something that belongs under the bamboo? Tell us what you have in mind.</p>
    <p className="mt-5 max-w-[42ch]">A few lines is enough: who you are, what you&apos;d like to do, and when.</p></div>
    <SimpleForm button="Send proposal" fields={[
      { name: "name", label: "Name", auto: "name", error: "Enter your name." },
      { name: "business", label: "Business or page name", auto: "organization", error: "Enter your business or page name." },
      { name: "email", label: "Email", type: "email", auto: "email", error: "Enter an email address, like ana@example.com." },
      { name: "type", label: "Type of partnership", options: ["Supplier", "Event", "Creator", "Brand", "Something else"], error: "Choose a type." },
      { name: "message", label: "Your idea", type: "long", error: "Tell us a little about your idea." }]} /></div></>;
}
