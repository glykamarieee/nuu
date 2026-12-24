import Image from "next/image";
import Link from "next/link";
import { DayNight } from "@/components/DayNight";
import { OpenStatus } from "@/components/Chrome";
import { Picks } from "@/components/Picks";
import { Tray } from "@/components/Tray";
import { RouteMap } from "@/components/RouteMap";
import { Walk } from "@/components/Walk";
import { Wordmark } from "@/components/Wordmark";
import { cafe } from "@/data/cafe";
import posterTall from "@/assets/walk-tall.jpg";
import poster from "@/assets/walk-wide.jpg";

export default function Home() {
  return <>
    <section className="walk" id="walk" data-tone="dark"><div className="stage">
      <div className="view">
        <Image className="poster max-[760px]:hidden" src={poster} alt="" sizes="100vw" quality={60} preload fetchPriority="high" />
        <Image className="poster min-[761px]:hidden" src={posterTall} alt="" sizes="(max-width: 760px) 100vw, 1px" quality={60} preload fetchPriority="high" />
        <Walk />
        <p className="pin" data-pin="tray" data-from="0.08" data-to="0.2"><span>Fresh from the oven</span></p>
        <p className="pin" data-pin="seat" data-from="0.13" data-to="0.4"><span>Seats along the garden</span></p>
        <p className="pin" data-pin="bamboo" data-from="0.24" data-to="0.48"><span>Real bamboo, floor to ceiling</span></p>
        <p className="calm">{cafe.tagline}</p>
      </div>
      <div className="open on-dark">
        <h1><Wordmark /><span className="sr-only">NÚU Cafe, coffee, bakery and brunch in Mactan, Cebu</span></h1>
        <p>Coffee, bakery and brunch in Mactan</p>
        <div className="btns"><Link className="btn light" href="/menu">See the menu</Link><a className="btn quiet" href={cafe.directions} target="_blank" rel="noopener">Get directions</a></div>
        <p className="small"><OpenStatus /></p>
        <p className="hint small" aria-hidden="true">Scroll to walk in<i /></p>
      </div>
      <div className="laid on-dark"><Link className="spot" data-spot="cup" href="/menu#cafe-latte"><span>Coffee, from ₱110</span></Link>
        <Link className="spot" data-spot="bread" href="/#tray"><span>Pick a pastry</span></Link>
        <Link className="spot" data-spot="chair" href="/about#seats"><span>Find your seat</span></Link>
        <div className="after"><h2>This one&apos;s yours</h2><p>Sit anywhere, stay late. Tap something on the table to start.</p></div></div>
    </div></section>
    <DayNight />
    <Tray />
    <Picks />
    <RouteMap grow />
  </>;
}
