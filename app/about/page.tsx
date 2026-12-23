import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import view from "@/assets/view-about.jpg";
import { HeadPhoto } from "@/components/HeadPhoto";
import { Rise } from "@/components/Rise";
import interior from "@/assets/interior.jpg";
import logo from "@/assets/logo.jpg";
import table from "@/assets/table.jpg";
export const metadata: Metadata = { title: "About", description: "Inside NÚU Cafe in Mactan, Cebu: bamboo columns, garden seating, a pastry counter and brunch until midnight.", alternates: { canonical: "/about" } };
export default function Page() {
  return <>
    <div className="page-head photo on-dark" data-tone="dark"><HeadPhoto src={view} /><h1 className="max-w-[9ch]"><Rise>A cafe that grows upward</Rise></h1></div>
    <Image src={interior} alt="View from the second level over the bamboo columns, dining tables and pastry counter" sizes="100vw" quality={60} className="h-[88vh] w-full object-cover" preload />
    <section data-tone="light" className="page grid gap-x-20 gap-y-12 md:grid-cols-[1.4fr_1fr]">
      <p className="font-display uppercase text-[clamp(2rem,4vw,3.9rem)] leading-[1.02]">The columns are bundles of bamboo, narrow at the floor and wide at the ceiling. Stand between two of them and you&apos;re inside the shape in our logo.</p>
      <div className="grid content-end gap-5"><p>Around them are rattan chairs, long cushioned benches and tall windows onto the plants outside. Upstairs, you can sit level with the tops of the columns.</p><p>The bakery counter runs through the middle, under a thatched roof, so whatever is fresh is the first thing you walk past.</p></div>
    </section>
    <section className="grid md:grid-cols-2"><Image src={logo} alt="NÚU logo: two bamboo columns with a palm between them" sizes="(max-width: 760px) 100vw, 50vw" className="h-full w-full object-cover" /><Image src={table} alt="Cappuccino, iced coffee, croissants and pasta on a wooden table" sizes="(max-width: 760px) 100vw, 50vw" className="h-full max-h-[90vh] w-full object-cover" /></section>
    <section data-tone="dark" className="page on-dark bg-clay text-husk"><h2 className="max-w-[14ch]"><Rise>Coffee, bakery, brunch, until midnight</Rise></h2><div className="btns mt-9"><Link className="btn light" href="/menu">See the menu</Link><Link className="btn quiet" href="/visit">Plan a visit</Link></div></section>
  </>;
}
