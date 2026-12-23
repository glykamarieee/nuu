import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { BayRibs, Column, Leaf, Ribs, Thatch } from "@/components/Bamboo";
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
import hall from "@/assets/hall.jpg";
import interior from "@/assets/interior.jpg";
import flan from "@/assets/lecheflan.jpg";
import matcha from "@/assets/matcha-wide.jpg";
import oatmeal from "@/assets/oatmeal.jpg";
import omelette from "@/assets/omelette.jpg";
import sausage from "@/assets/sausage.jpg";
import table from "@/assets/table.jpg";
import tart from "@/assets/tart.jpg";
import tarts from "@/assets/tarts.jpg";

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

export default function Home() {
  return <>
    <section className="open"><div className="stage">
      <div className="photo" style={{ "--clip-d": archClip(44, 74), "--clip-m": archClip(96, 77) } as React.CSSProperties}>
        <Image src={interior} alt="Inside NÚU Cafe, where flared bamboo columns rise over the tables and pastry counter" sizes="(max-width: 900px) 150vw, 100vw" quality={60} preload fetchPriority="high" />
      </div>
      <div className="sway absolute inset-0 origin-bottom pointer-events-none"><Ribs /></div>
      <h1 className="word">NÚU<span className="sr-only"> Cafe, coffee, bakery and brunch in Mactan, Cebu</span></h1>
      <div className="intro"><p>{cafe.tagline}</p><div className="btns"><Link className="btn" href="/menu">See the menu</Link><a className="btn quiet" href={cafe.directions} target="_blank" rel="noopener">Get directions</a></div></div>
      <p className="now"><OpenStatus /><br />Mactan, Lapu-Lapu City</p>
      <div className="inside"><h2>Brunch under the bamboo</h2></div>
    </div></section>

    <Thatch color="var(--color-bark)" />
    <section className="space wrap">
      <Column className="drawn" /><Leaf />
      <div><p className="say">Look up first. Everyone does. The columns open like palms and meet above your table.</p>
        <p>Then find a seat. There are rattan chairs in the middle, cushioned benches along the garden, and stairs up to a second level.</p>
        <Link className="link" href="/about">More about the space</Link></div>
      <div className="a"><Image src={hall} alt="Guests at tables beneath the bamboo columns" sizes="(max-width: 760px) 80vw, 38vw" /></div>
      <div className="b"><Image src={tarts} alt="Iced coffee and three fruit tarts beside a cushioned bench" sizes="(max-width: 760px) 80vw, 55vw" /></div>
      <p className="c">Coffee on the table, green outside the window. That&apos;s most of the plan.</p>
    </section>

    <Thatch color="var(--color-husk)" />
    <section className="counter on-dark"><div className="pin">
      <div className="top wrap"><h2>The pastry counter</h2><p>Take a tray and tongs, and choose your own. All pastries are 30% off on weekdays, 9PM to 10PM.</p></div>
      <div className="track" tabIndex={0} role="group" aria-label="Pastries">
        {counter.map(([n, d, src, alt]) => <article className="bay" key={d}><div className="arch"><Image src={src} alt={alt} sizes="(max-width: 900px) 76vw, 450px" /><BayRibs /></div><h3>{n}</h3><p>{d}</p></article>)}
      </div>
    </div></section>

    <section className="matcha on-dark">
      <div className="pic"><Image src={matcha} alt="Three layered matcha drinks: strawberry, espresso and mango" sizes="(max-width: 900px) 190vw, 110vw" quality={60} /></div>
      <div className="text wrap"><h2>Matcha, three ways</h2><ul>
        <li><Link className="link" href="/menu#matcha-strawberry-latte">Strawberry</Link><span>₱250</span></li>
        <li><Link className="link" href="/menu#dirty-matcha-latte">Dirty, with espresso</Link><span>₱250</span></li>
        <li><Link className="link" href="/menu#matcha-mango-latte">Mango</Link><span>₱250</span></li>
      </ul></div>
    </section>

    <div>
      <article className="dish bg-husk"><div><h2>Cheesy Mushroom Omelette</h2><p>Folded thick, with mushrooms, tomatoes and ripe mango on the side.</p></div><div><Image fill src={omelette} alt="Omelette with mushrooms and tomatoes beside sliced mango and iced coffee" sizes="(max-width: 760px) 100vw, 50vw" /></div></article>
      <article className="dish bg-bamboo"><div><h2>Oatmeal, dressed up</h2><p>Banana, kiwi, blueberries and granola in a coconut bowl.</p></div><div><Image fill src={oatmeal} alt="Oatmeal in a coconut bowl with rows of banana, kiwi, blueberries and granola" sizes="(max-width: 760px) 100vw, 50vw" /></div></article>
      <article className="dish bg-husk"><div><h2>Order for the whole table</h2><p>Five pastas, five sandwiches, salads, eggs Benedict and 45 drinks to argue over.</p><Link className="btn" href="/menu">See the full menu</Link></div><div><Image fill src={table} alt="Croissants, creamy pasta, cappuccino and iced coffee on a sunny table" sizes="(max-width: 760px) 100vw, 50vw" /></div></article>
    </div>

    <section className="day on-dark" aria-label="A day at NÚU"><div className="sky">
      <div className="sun" /><Column className="col" />
      <p className="time" aria-hidden="true">9PM</p>
      <p className="msg" aria-hidden="true">30% off all pastries, every weekday until 10PM.</p>
      <ol><li><b>8AM</b>Doors open</li><li><b>9PM to 10PM</b>30% off pastries, weekdays</li><li><b>11PM</b>Last orders</li><li><b>12AM</b>We close</li></ol>
    </div></section>

    <Visit />
    <HomeMotion />
  </>;
}
