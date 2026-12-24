"use client";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useMemo, useState } from "react";
import { allItems, menu, type FullItem, type Item } from "@/data/menu";
import { peso } from "@/lib/order";
import burger from "@/assets/t-burger.jpg";
import matcha from "@/assets/t-matcha.jpg";
import mushroom from "@/assets/t-mushroom.jpg";
import salad from "@/assets/t-salad.jpg";
import tea from "@/assets/t-tea.jpg";
import poles from "@/assets/poles.webp";
import { Glass } from "./Glass";
import { useOrder } from "./Order";
import { Rise } from "./Rise";
import { Sample } from "./Sample";

const home = new Map(allItems.map((i) => [i.id, i]));

const photos: Record<string, StaticImageData> = { burger, matcha, mushroom, salad, tea };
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

function Row({ item, plain }: { item: Item; plain?: boolean }) {
  const { add } = useOrder();
  const [did, setDid] = useState(-1);
  const [shared, setShared] = useState("Share");
  const buy = (v: number) => { add(item.id, v); setDid(v); setTimeout(() => setDid(-1), 1100); };
  const share = async () => {
    const url = `${location.origin}/menu#${item.id}`;
    try { if (navigator.share) await navigator.share({ title: item.name, url }); else { await navigator.clipboard.writeText(url); setShared("Link copied"); setTimeout(() => setShared("Share"), 2000); } } catch {}
  };
  const full = home.get(item.id)!, hot = item.variants.every((v) => !/iced/i.test(v.label));
  return <li className={`item ${item.photo ? "pictured" : ""}`} id={plain ? undefined : item.id} data-item={item.id}>
    {item.photo ? <Image src={photos[item.photo]} alt="" sizes="170px" /> : full.group === "drinks" ? <Glass name={item.name} category={full.category} hot={hot} /> : null}
    <div>
      <h3>{item.name}{item.isNew && <span className="ml-3 text-clay">New</span>}</h3>{item.desc && <p className="d">{item.desc}</p>}
      {!plain && <button type="button" className="share" onClick={share} aria-label={`Share ${item.name}`}>{shared}</button>}</div>
    <div className={`buys ${item.variants.length > 2 ? "many" : ""}`}>{item.variants.map((v, i) => v.dineInOnly || item.soldOut
      ? <span key={v.label} className="self-center">{v.label} {peso(v.price)}, {item.soldOut ? "sold out" : "dine-in only"}</span>
      : <button key={v.label} type="button" className={`buy ${did === i ? "did" : ""}`} onClick={() => buy(i)} aria-label={`Add ${item.name}${v.label ? `, ${v.label}` : ""}, ${peso(v.price)}`}>
          {v.label && <span>{v.label}</span>}{peso(v.price)}<span aria-hidden="true">{did === i ? "Added" : "Add"}</span></button>)}</div>
  </li>;
}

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

  const [on, setOn] = useState<Record<string, string>>({ food: menu[0].items[0].id, drinks: "dirty-matcha-latte" });
  const show = (id?: string) => { const i = id && home.get(id); if (i) setOn((o) => (o[i.group] === id ? o : { ...o, [i.group]: id })); };
  const [here, setHere] = useState("");
  useEffect(() => {
    let raf = 0;
    const read = () => { raf = 0; let k = ""; document.querySelectorAll<HTMLElement>(".board [role=tabpanel]:not([hidden]) .cat").forEach((c) => { if (!k || c.getBoundingClientRect().top < innerHeight * 0.4) k = c.id.slice(4); }); setHere(k);
      if (scrollY > 260) { let best = 1e9, id = ""; document.querySelectorAll<HTMLElement>(".board [role=tabpanel]:not([hidden]) .item").forEach((e) => { const r = e.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * 0.48); if (d < best) { best = d; id = e.dataset.item!; } }); if (best < 400) show(id); } };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read(); addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [tab]);
  useEffect(() => { dispatchEvent(new Event("nuu-tone")); }, [tab]);
  const cats = menu.filter((c) => c.group === tab), turn = (t: "food" | "drinks") => setTab(t);

  return <div className="board" data-group={tab} data-tone={tab === "drinks" ? "dark" : "light"} onPointerOver={(e) => e.pointerType === "mouse" && show((e.target as HTMLElement).closest<HTMLElement>("[data-item]")?.dataset.item)} onFocus={(e) => show(e.target.closest<HTMLElement>("[data-item]")?.dataset.item)}>
    <div className="lists"><div className="page-head"><h1><Rise>Menu</Rise></h1><p>18 dishes and 45 drinks. Tap Add to build a pickup order. Pastries are chosen at the counter.</p></div>
    <div className="wrap menu-page">
    <div className="no-print finder grid gap-4">
      <div className="field max-w-[440px]"><label htmlFor="find">Find a dish or drink</label><input id="find" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try: ube, shrimp, matcha" /></div>
      <div className="chips" role="group" aria-label="Filter drinks and prices">{filters.map(([n]) => <button key={n} type="button" className="chip" aria-pressed={filter === n} onClick={() => setFilter(filter === n ? "" : n)}>{n}</button>)}
        <button type="button" className="chip" aria-expanded={help !== null} onClick={() => { setHelp(help === null ? "" : null); setMood(""); }}>Help me choose</button></div>
      {help !== null && <div className="note grid gap-3" aria-live="polite">
        <p><b>{!help ? "What are you after?" : !mood ? "What sounds good?" : "Try one of these"}</b></p>
        {!picks && <div className="flex flex-wrap gap-2">{(help ? moods[help].map(([n]) => n) : Object.keys(moods)).map((n) => <button key={n} type="button" className="btn" onClick={() => (help ? setMood(n) : setHelp(n))}>{n}</button>)}</div>}
        {picks && <ul>{picks.map((i) => <Row key={i.id} item={i} plain />)}</ul>}
        {help && <button type="button" className="link min-h-11 justify-self-start" onClick={() => { setHelp(""); setMood(""); }}>Start again</button>}
      </div>}
    </div>
    {found ? <section aria-live="polite" className="pt-10"><h2 className="!text-[1.5rem]">{found.length ? `${found.length} ${found.length === 1 ? "match" : "matches"}` : "No matches"}</h2>
      {!found.length && <p className="mt-3">Try a shorter word, or clear the search.</p>}
      <button type="button" className="link min-h-11" onClick={() => { setQ(""); setFilter(""); }}>Show the full menu</button>
      <ul className="max-w-[900px]">{found.map((i) => <Row key={i.id} item={i} plain />)}</ul></section> : null}
    <div hidden={!!found}>
      <div className="tools grid gap-2">
        <div className="switch" role="tablist" aria-label="Menu">{(["food", "drinks"] as const).map((t) => <button key={t} role="tab" type="button" id={`tab-${t}`} aria-controls={`panel-${t}`} aria-selected={tab === t} tabIndex={tab === t ? 0 : -1} className="chip tab"
          onClick={() => turn(t)} onKeyDown={(e) => { if (/Arrow(Left|Right)/.test(e.key)) { const n = t === "food" ? "drinks" : "food"; turn(n); document.getElementById(`tab-${n}`)?.focus(); } }}>{t === "food" ? "Food" : "Drinks"}</button>)}</div>
        <div className="chips jump" role="group" aria-label="Jump to">{menu.filter((c) => c.group === tab).map((c) => <button key={c.id} type="button" className="link min-h-11 flex-none px-2" onClick={() => jump(c.id)}>{c.name}</button>)}</div>
      </div>
      <div className="shelfed"><nav className="stalk no-print" aria-label="Menu sections"><i style={{ backgroundImage: `url(${poles.src})` }} aria-hidden="true" />{cats.map((c) => <button key={c.id} type="button" aria-current={here === c.id ? "true" : undefined} onClick={() => jump(c.id)}>{c.name}</button>)}</nav><div>
      {(["food", "drinks"] as const).map((g) => <div key={g} role="tabpanel" id={`panel-${g}`} aria-labelledby={`tab-${g}`} hidden={tab !== g}>
        {menu.filter((c) => c.group === g).map((c) => <section className="cat" key={c.id} id={`cat-${c.id}`}><div><h2>{c.name}</h2>{c.note && <p className="mt-2 max-w-[28ch]">{c.note}</p>}</div><ul>{c.items.map((i) => <Row key={i.id} item={i} />)}</ul></section>)}
      </div>)}
      </div></div>
    </div>
    </div></div>
    <Sample item={home.get(on[tab])!} />
  </div>;
}
