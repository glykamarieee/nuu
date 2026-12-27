"use client";
import Image from "next/image";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { allItems, menu, type FullItem } from "@/data/menu";
import table from "@/assets/menu-table.jpg";
import { shot } from "@/lib/shot";
import { Buys } from "./Buys";
import { Closeup } from "./Closeup";
import { Rise } from "./Rise";

const isCoffee = (i: FullItem) => i.category === "coffee" || /cafe latte|dirty|java/i.test(i.name);
const filters: [string, (i: FullItem) => boolean][] = [
  ["Iced", (i) => i.group === "drinks" && i.variants.some((v) => /iced/i.test(v.label))],
  ["Hot", (i) => i.group === "drinks" && (i.id === "espresso" || i.variants.some((v) => /hot/i.test(v.label)))],
  ["Coffee", isCoffee], ["Matcha", (i) => /matcha/i.test(i.name)], ["Under ₱200", (i) => i.variants.some((v) => v.price < 200)],
];
const moods: Record<string, [string, string[]][]> = {
  "Something to eat": [["Eggs", ["bacon-eggs-benedict", "salmon-eggs-benedict", "chicken-sunrise-sandwich"]], ["Pasta", ["chicken-alfredo-pasta-with-puto-cheese", "shrimp-aglio-e-olio-pasta-with-ukoy", "truffle-mushroom-cream-pasta-with-ukoy"]],
    ["Fresh and light", ["feta-melon-garden", "seasonal-garden-egg-salad", "atlantic-salmon-garden"]], ["Something to hold", ["classic-club-sandwich", "shrimp-royale-burger", "golden-cheese-ham-toastie"]]],
  "Something to drink": [["Hot coffee", ["cappuccino", "spanish-cafe-latte", "espresso"]], ["Iced coffee", ["americano", "caramel-macchiato", "spanish-cafe-latte"]],
    ["Matcha", ["premium-matcha-latte", "matcha-strawberry-latte", "matcha-mango-latte"]], ["Fruity, no coffee", ["passion-fruit-ade", "mango-yogurt-smoothie", "coco-mango-shake"]]],
};

type Open = (item: FullItem, e: React.MouseEvent) => void;

/** What goes in a dish, set out on its plate, or a drink standing on the ledge. */
function Card({ item, plain, open, n = 0 }: { item: FullItem; plain?: boolean; open: Open; n?: number }) {
  const drink = item.group === "drinks";
  return <li className={`item ${drink ? "drink" : "food"}`} id={plain ? undefined : item.id} style={{ "--n": n % 7 } as React.CSSProperties}>
    <button type="button" className="look" aria-label={`Look closer at ${item.name}`} onClick={(e) => open(item, e)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...shot(item)} sizes={drink ? "(max-width: 760px) 40vw, 230px" : "(max-width: 760px) 46vw, 310px"} alt="" loading="lazy" decoding="async" />
    </button>
    <div className="said"><h3>{item.name}{item.isNew && " (new)"}</h3>{item.desc && <p>{item.desc}</p>}</div>
    <Buys item={item} open={(e) => open(item, e)} />
  </li>;
}
/** How many stand side by side on a wide screen, so no row ends half empty. */
const across = (n: number) => (n <= 7 ? Math.max(n, 3) : n % 5 === 0 ? 5 : n % 6 === 0 ? 6 : n % 4 === 0 ? 4 : 5);
/** Drawn once per list, so scrolling and switching never redraw the whole menu. */
const Spread = memo(function Spread({ items, plain, open }: { items: FullItem[]; plain?: boolean; open: Open }) {
  const food = items.filter((i) => i.group === "food"), drinks = items.filter((i) => i.group === "drinks");
  const row = (l: FullItem[], cls: string) => l.length > 0 && <ul className={cls} style={{ "--c": across(l.length) } as React.CSSProperties}>{l.map((i, n) => <Card key={i.id} item={i} n={n} plain={plain} open={open} />)}</ul>;
  return <>{row(food, "plates")}{row(drinks, "racks")}</>;
});
const lists = Object.fromEntries(menu.map((c) => [c.id, allItems.filter((i) => i.category === c.id)]));

export function MenuBrowser() {
  const [tab, setTab] = useState<"food" | "drinks">("food");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [help, setHelp] = useState<string | null>(null);
  const [mood, setMood] = useState("");

  useEffect(() => {
    const go = () => {
      const id = decodeURIComponent(location.hash.slice(1)), hit = allItems.find((i) => i.id === id);
      if (!hit) return;
      setTab(hit.group); setQ(""); setFilter("");
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "center" })));
    };
    go(); addEventListener("hashchange", go);
    const t = setTimeout(go, 300);
    return () => { removeEventListener("hashchange", go); clearTimeout(t); };
  }, []);

  const plainText = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const found = useMemo(() => {
    if (!q.trim() && !filter) return null;
    const words = plainText(q).split(/\s+/).filter(Boolean), test = filters.find(([n]) => n === filter)?.[1];
    return allItems.filter((i) => words.every((w) => plainText(`${i.name} ${i.desc ?? ""}`).includes(w)) && (!test || test(i)));
  }, [q, filter]);
  const picks = mood && help ? moods[help].find(([n]) => n === mood)![1].map((id) => allItems.find((i) => i.id === id)!) : null;
  const jump = (id: string) => document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  // plates roll in and glasses slide along the ledge the first time you reach them
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const eye = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("served"); eye.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    host.current!.querySelectorAll(".item:not(.served)").forEach((e) => eye.observe(e));
    return () => eye.disconnect();
  }, [tab, q, filter, mood, help]);
  const [here, setHere] = useState("");
  useEffect(() => {
    const eye = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setHere(e.target.id.slice(4)); }), { rootMargin: "-35% 0px -64% 0px" });
    host.current!.querySelectorAll(".cat").forEach((e) => eye.observe(e));
    return () => eye.disconnect();
  }, []);
  // keep the category you're in visible in the bar
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = bar.current!, on = b.querySelector<HTMLElement>("[aria-current]"); if (on) b.scrollTo({ left: on.offsetLeft - b.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" }); }, [here, tab]);

  const [near, setNear] = useState<{ item: FullItem; from: [number, number] } | null>(null);
  const open = useCallback<Open>((item, e) => { const r = e.currentTarget.getBoundingClientRect(); setNear({ item, from: [r.left + r.width / 2, r.top + r.height / 2] }); }, []);
  const move = (by: number) => setNear((o) => { if (!o) return o; const l = allItems.filter((i) => i.group === o.item.group), k = l.findIndex((i) => i.id === o.item.id); return { ...o, item: l[(k + by + l.length) % l.length] }; });
  const turn = (t: "food" | "drinks") => {
    setTab(t);
    const top = host.current!.querySelector<HTMLElement>(".menu-body")!.getBoundingClientRect().top;
    if (top < 0) scrollTo(0, scrollY + top - 4);
  };

  return <div className="board" ref={host} data-group={tab} data-tone="dark">
    <div className="spreadview">
      <Image src={table} alt="A long timber table in the bamboo hall, with plates on the left and drinks on the right" preload quality={82} sizes="(max-width: 760px) 420vw, 135vw" />
      <div className="page-head"><h1><Rise>Menu</Rise></h1><p>18 dishes and 45 drinks. Tap a price to add it to a pickup order, or tap a plate or glass to look closer.</p></div>
    </div>
    <div className="no-print finder wrap">
      <div className="field"><label htmlFor="find">Find a dish or drink</label><input id="find" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try: ube, shrimp, matcha" /></div>
      <div className="chips" role="group" aria-label="Filter drinks and prices">{filters.map(([n]) => <button key={n} type="button" className="chip" aria-pressed={filter === n} onClick={() => setFilter(filter === n ? "" : n)}>{n}</button>)}
        <button type="button" className="chip" aria-expanded={help !== null} onClick={() => { setHelp(help === null ? "" : null); setMood(""); }}>Help me choose</button></div>
      {help !== null && <div className="note helper grid gap-3" aria-live="polite">
        <p><b>{!help ? "What are you after?" : !mood ? "What sounds good?" : "Try one of these"}</b></p>
        {!picks && <div className="flex flex-wrap gap-2">{(help ? moods[help].map(([n]) => n) : Object.keys(moods)).map((n) => <button key={n} type="button" className="btn" onClick={() => (help ? setMood(n) : setHelp(n))}>{n}</button>)}</div>}
        {picks && <Spread items={picks} plain open={open} />}
        {help && <button type="button" className="link min-h-11 justify-self-start" onClick={() => { setHelp(""); setMood(""); }}>Start again</button>}
      </div>}
    </div>
    {found ? <section aria-live="polite" className="pt-10"><div className="wrap"><h2 className="!text-[1.5rem]">{found.length ? `${found.length} ${found.length === 1 ? "match" : "matches"}` : "No matches"}</h2>
      {!found.length && <p className="mt-3">Try a shorter word, or clear the search.</p>}
      <button type="button" className="link min-h-11" onClick={() => { setQ(""); setFilter(""); }}>Show the full menu</button></div>
      <Spread items={found} plain open={open} /></section> : null}
    <div className="menu-body" hidden={!!found}>
      <div className="tools">
        <div className="switch" role="tablist" aria-label="Menu">{(["food", "drinks"] as const).map((t) => <button key={t} role="tab" type="button" id={`tab-${t}`} aria-controls={`panel-${t}`} aria-selected={tab === t} tabIndex={tab === t ? 0 : -1} className="chip tab"
          onClick={() => turn(t)} onKeyDown={(e) => { if (/Arrow(Left|Right)/.test(e.key)) { const n = t === "food" ? "drinks" : "food"; turn(n); document.getElementById(`tab-${n}`)?.focus(); } }}>{t === "food" ? "Food" : "Drinks"}</button>)}</div>
        <div className="jump" ref={bar} role="group" aria-label="Jump to">{menu.filter((c) => c.group === tab).map((c) => <button key={c.id} type="button" aria-current={here === c.id ? "true" : undefined} onClick={() => jump(c.id)}>{c.name}</button>)}</div>
      </div>
      {(["food", "drinks"] as const).map((g) => <div key={g} role="tabpanel" id={`panel-${g}`} aria-labelledby={`tab-${g}`} hidden={tab !== g}>
        {menu.filter((c) => c.group === g).map((c) => <section className="cat" key={c.id} id={`cat-${c.id}`}><div className="wrap"><h2>{c.name}</h2>{c.note && <p>{c.note}</p>}</div><Spread items={lists[c.id]} open={open} /></section>)}
      </div>)}
      <p className="wrap fine">{tab === "food" ? "The plates show what goes in each dish. The kitchen serves them its own way. " : ""}Pastries are chosen at the counter.</p>
    </div>
    {near && <Closeup item={near.item} from={near.from} move={move} close={() => setNear(null)} />}
  </div>;
}
