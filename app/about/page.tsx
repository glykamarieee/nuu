import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import view from "@/assets/view-about.jpg";
import { HeadPhoto } from "@/components/HeadPhoto";
import { Rise } from "@/components/Rise";
import logo from "@/assets/logo.jpg";
import table from "@/assets/table.jpg";
export const metadata: Metadata = { title: "About", description: "Inside NÚU Cafe in Mactan, Cebu: bamboo columns, garden seating, a pastry counter and brunch until midnight.", alternates: { canonical: "/about" } };
export default function Page() {
  return <>
    <div className="page-head"><h1><Rise>A cafe that grows upward</Rise></h1><p>Bamboo columns, a garden outside and a bakery counter through the middle, in Mactan, Cebu.</p></div>
    <HeadPhoto src={view} />
    <section className="page grid gap-x-24 gap-y-14 md:grid-cols-2 md:items-center">
      <Image src={logo} alt="NÚU logo: two bamboo columns with a palm between them" sizes="(max-width: 760px) 80vw, 380px" className="w-full max-w-[380px] justify-self-center" />
      <div className="grid max-w-[46ch] gap-4"><h2>Inside the logo</h2><p>The columns are bundles of bamboo, narrow at the floor and wide at the ceiling. Stand between two of them and you&apos;re inside the shape in our logo.</p><p>Around them are rattan chairs, long cushioned benches and tall windows onto the plants outside. Upstairs, you can sit level with the tops of the columns.</p></div>
      <div className="grid max-w-[46ch] gap-4 max-md:order-last md:justify-self-end"><h2>Bakery first</h2><p>The pastry counter runs through the middle of the room, so whatever is fresh is the first thing you walk past.</p><div className="btns mt-3"><Link className="btn" href="/menu">See the menu</Link><Link className="btn quiet" href="/visit">Plan a visit</Link></div></div>
      <Image src={table} alt="Cappuccino, iced coffee, croissants and pasta on a wooden table" sizes="(max-width: 760px) 80vw, 440px" className="w-full max-w-[440px]" />
    </section>
  </>;
}
