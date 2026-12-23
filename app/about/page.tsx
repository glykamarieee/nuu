import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Grow } from "@/components/Grow";
import { Seats } from "@/components/Seats";
import logo from "@/assets/logo.jpg";
import table from "@/assets/table.jpg";
export const metadata: Metadata = { title: "About", description: "Inside NÚU Cafe in Mactan, Cebu: bamboo columns, garden seating, a pastry counter and brunch until midnight.", alternates: { canonical: "/about" } };
export default function Page() {
  return <>
    <Grow />
    <Seats />
    <section className="page duo">
      <figure><Image src={logo} alt="NÚU logo: two bamboo columns with a palm between them" sizes="(max-width: 760px) 60vw, 320px" /><Image src={table} alt="Cappuccino, iced coffee, croissants and pasta on a wooden table" sizes="(max-width: 760px) 70vw, 400px" /></figure>
      <div className="grid gap-4"><h2>Bakery first, brunch after</h2><p>The pastry counter runs through the middle of the room, so whatever is fresh is the first thing you walk past. Past it there&apos;s coffee, matcha and brunch, and the doors stay open until midnight.</p><div className="btns mt-3"><Link className="btn" href="/menu">See the menu</Link><Link className="btn quiet" href="/visit">Plan a visit</Link></div></div>
    </section>
  </>;
}
