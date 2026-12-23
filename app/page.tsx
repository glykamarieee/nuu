import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { BayRibs, Ribs } from "@/components/Bamboo";
import { Grove } from "@/components/Grove";
import { Rise } from "@/components/Rise";
import { Wordmark } from "@/components/Wordmark";
import { OpenStatus } from "@/components/Chrome";
import { HomeMotion } from "@/components/HomeMotion";
import { Visit } from "@/components/Visit";
import { cafe } from "@/data/cafe";
import { archClip } from "@/lib/arch";
import chocolate from "@/assets/cake-chocolate.jpg";
import oreo from "@/assets/cake-oreo.jpg";
import strawberry from "@/assets/cake-strawberry.jpg";
import ube from "@/assets/cake-ube.jpg";
import cromboloni from "@/assets/cromboloni.jpg";
import interior from "@/assets/interior.jpg";
import flan from "@/assets/lecheflan.jpg";
import matcha from "@/assets/matcha-wide.jpg";
import oatmeal from "@/assets/oatmeal.jpg";
import omelette from "@/assets/omelette.jpg";
import sausage from "@/assets/sausage.jpg";
import table from "@/assets/table.jpg";
import tart from "@/assets/tart.jpg";
import posterTall from "@/assets/walk-tall.jpg";
import poster from "@/assets/walk-wide.jpg";

const counter: [string, string, StaticImageData, string][] = [
  ["Cromboloni", "Pistachio cream or sweet almond", cromboloni, "Chocolate-dipped cromboloni topped with pistachio and almonds"],
  ["Leche Flan Danish", "A square of flan, caramel and all", flan, "Danish pastry holding a square of leche flan"],
  ["Little Cakes", "The purple one, with a cherry", ube, "Small round purple cake with whipped cream and a cherry"],
  ["Danish Sausage", "For when sweet won't do", sausage, "Sausage danish with sauce and herbs in a basket"],
  ["Little Cakes", "The one wearing strawberries", strawberry, "Small round cake covered in sliced strawberries"],
  ["Fruit Tarts", "Berries on a crisp shell", tart, "Two fruit tarts with berries on small plates"],
  ["Little Cakes", "The one with the cookie", oreo, "Small round cookies and cream cake"],
  ["Little Cakes", "The very chocolate one", chocolate, "Small round chocolate cake with chocolate shards"],
];

const room = "Rattan chairs in the middle. Cushioned benches along the garden. Stairs to a second level, close to the bamboo. Sit anywhere. Stay late.";

export default function Home() {
  return <>
    <section className="walk on-dark" data-tone="dark"><div className="stage">
      <Image className="poster max-[760px]:hidden" src={poster} alt="" sizes="100vw" quality={60} preload fetchPriority="high" />
      <Image className="poster min-[761px]:hidden" src={posterTall} alt="" sizes="(max-width: 760px) 100vw, 1px" quality={60} preload fetchPriority="high" />
      <Grove /><div className="shade" />
      <h1 className="sign"><Wordmark /><span className="sr-only">NÚU Cafe, coffee, bakery and brunch in Mactan, Cebu</span></h1>
      <div className="sub"><p>Coffee, bakery, brunch</p><div className="btns"><Link className="btn light" href="/menu">See the menu</Link><a className="btn quiet" href={cafe.directions} target="_blank" rel="noopener">Get directions</a></div><p><OpenStatus /></p></div>
      <p className="beat">Come for<br />coffee</p><p className="beat">Stay for<br />the calm</p>
    </div></section>

    <section className="real" data-tone="light"><div className="stage">
      <Ribs />
      <div className="photo" style={{ "--clip": archClip(44, 62) } as React.CSSProperties}><Image src={interior} alt="Inside NÚU Cafe, where flared bamboo columns rise over the tables and pastry counter" sizes="(max-width: 760px) 170vw, 110vw" /></div>
      <div className="line"><h2><Rise>It really looks like this</Rise></h2></div>
      <div className="cap on-dark"><h2>Brunch under the bamboo</h2><p>Coffee, fresh pastries and brunch in Mactan, open every day from 8AM until midnight.</p></div>
    </div></section>

    <section className="words on-dark" data-tone="dark"><p>{room.split(" ").map((w, k) => <span key={k}><span className="w">{w}</span> </span>)}</p><Link className="link" href="/about">More about the space</Link></section>

    <section className="fan on-dark" data-tone="dark"><div className="stage max-h-none">
      <div className="top"><h2><Rise>The pastry counter</Rise></h2><p>Take a tray and tongs, and choose your own. 30% off on weekdays, 9PM to 10PM.</p></div>
      <div className="wheel" tabIndex={0} role="group" aria-label="Pastries">
        {counter.map(([n, d, src, alt]) => <article className="bay" key={d}><div className="arch"><Image src={src} alt={alt} sizes="(max-width: 760px) 74vw, 400px" /><BayRibs /></div><h3>{n}</h3><p>{d}</p></article>)}
      </div>
    </div></section>

    <section className="matcha on-dark" data-tone="dark"><div className="stage">
      <div className="pic"><Image src={matcha} alt="Three layered matcha drinks: strawberry, espresso and mango" sizes="(max-width: 760px) 200vw, 120vw" /></div>
      <div className="text"><h2>Matcha,<br className="min-[761px]:hidden" /> three ways</h2><ul>
        <li><Link className="link" href="/menu#matcha-strawberry-latte">Strawberry</Link><span>₱250</span></li>
        <li><Link className="link" href="/menu#dirty-matcha-latte">Dirty, with espresso</Link><span>₱250</span></li>
        <li><Link className="link" href="/menu#matcha-mango-latte">Mango</Link><span>₱250</span></li></ul></div>
    </div></section>

    <div className="dishes on-dark" data-tone="dark">
      <article className="dish"><Image fill src={omelette} alt="Omelette with mushrooms and tomatoes beside sliced mango and iced coffee" sizes="(max-width: 760px) 150vw, 100vw" /><div><h2><Rise>Cheesy mushroom omelette</Rise></h2><div><p>Folded thick, with tomatoes on top and mango on the side.</p></div></div></article>
      <article className="dish"><Image fill src={oatmeal} alt="Oatmeal in a coconut bowl with rows of banana, kiwi, blueberries and granola" sizes="(max-width: 760px) 120vw, 100vw" /><div><h2><Rise>Oatmeal, dressed up</Rise></h2><div><p>Banana, kiwi, blueberries and granola in a coconut bowl.</p></div></div></article>
      <article className="dish"><Image fill src={table} alt="Croissants, creamy pasta, cappuccino and iced coffee on a sunny table" sizes="100vw" /><div><h2><Rise>Feed the whole table</Rise></h2><div><p>18 dishes and 45 drinks to argue over.</p><Link className="btn light" href="/menu">See the full menu</Link></div></div></article>
    </div>

    <section className="day on-dark" data-tone="dark" aria-label="A day at NÚU"><div className="stage">
      <div className="pic"><Image src={interior} alt="" sizes="(max-width: 760px) 170vw, 110vw" /></div><div className="grade" /><div className="glow" /><div className="shade" />
      <div className="in"><p className="time" aria-hidden="true">9PM</p><p className="msg" aria-hidden="true">30% off all pastries, every weekday until 10PM.</p>
        <ol><li><b>8AM</b>Doors open</li><li><b>9PM to 10PM</b>30% off pastries, weekdays</li><li><b>11PM</b>Last orders</li><li><b>12AM</b>We close</li></ol></div>
    </div></section>

    <div data-tone="light"><Visit /></div>
    <HomeMotion />
  </>;
}
