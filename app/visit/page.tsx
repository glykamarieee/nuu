import type { Metadata } from "next";
import Image from "next/image";
import { RightNow } from "@/components/RightNow";
import { RouteMap } from "@/components/RouteMap";
import { SimpleForm } from "@/components/SimpleForm";
import logo from "@/assets/logo.jpg";
import { cafe } from "@/data/cafe";
export const metadata: Metadata = { title: "Visit and contact", description: "Map, directions, opening hours and contact details for NÚU Cafe in Kalikasan District, Soong Dos Road, Mactan, Lapu-Lapu City.", alternates: { canonical: "/visit" } };
export default function Page() {
  return <>
    <RightNow />
    <RouteMap />
    <section className="page" id="contact"><div className="postcard">
      <div><h2>Write to us</h2><SimpleForm button="Send message" fields={[
        { name: "message", label: "Message", type: "long", error: "Write a short message." },
        { name: "name", label: "Name", auto: "name", error: "Enter your name." },
        { name: "email", label: "Email", type: "email", auto: "email", error: "Enter an email address, like ana@example.com." }]} /></div>
      <address><span className="stamp"><Image src={logo} alt="" sizes="110px" /></span>
        <p>{cafe.name}</p><p>{cafe.street}</p><p>{cafe.area}</p>
        <p><a href={cafe.phoneLink}>{cafe.phone}</a></p><p><a href={`mailto:${cafe.email}`}>{cafe.email}</a></p><p>Messenger: {cafe.messenger}</p>
        <small>For tonight&apos;s table, calling is faster. Pets are welcome inside in a carrier, bag or stroller, with you watching them.</small></address>
    </div></section>
  </>;
}
