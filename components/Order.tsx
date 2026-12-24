"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { cafe, isConcept } from "@/data/cafe";
import { pairing } from "@/data/menu";
import { pickupTimes } from "@/lib/hours";
import { addLine, clean, count, find, key, linePrice, peso, setQty, summary, total, type Line } from "@/lib/order";

type Ctx = { lines: Line[]; add: (id: string, variant: number) => void; openPanel: () => void };
const OrderContext = createContext<Ctx>({ lines: [], add: () => {}, openPanel: () => {} });
export const useOrder = () => useContext(OrderContext);
const STORE = "nuu-order";

export function OrderProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);
  const [said, setSaid] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try { setLines(clean(JSON.parse(localStorage.getItem(STORE) ?? "[]"))); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(STORE, JSON.stringify(lines)); } catch {} }, [lines, ready]);

  const value = useMemo<Ctx>(() => ({
    lines,
    add: (id, variant) => {
      const item = find(id);
      if (!item) return;
      setLines((l) => addLine(l, { id, variant, choice: item.choices?.[0], qty: 1 }));
      setSaid(`${item.name} added to your order`);
    },
    openPanel: () => dialog.current?.showModal(),
  }), [lines]);

  return <OrderContext.Provider value={value}>
    {children}
    <p className="sr-only" role="status">{said}</p>
    <dialog ref={dialog} className="panel" aria-labelledby="order-title" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <Panel lines={lines} setLines={setLines} add={value.add} close={() => dialog.current?.close()} />
    </dialog>
  </OrderContext.Provider>;
}

export function OrderButton({ className, short }: { className?: string; short?: boolean }) {
  const { lines, openPanel } = useOrder();
  const n = count(lines);
  const path = usePathname();
  if (!n && path !== "/menu") return <Link href="/menu" className={className}>Order</Link>;
  return <button type="button" className={className} onClick={openPanel} aria-label={`Your order, ${n} ${n === 1 ? "item" : "items"}`}>{short || !n ? "Order" : "Your order"}{n > 0 && <span key={n} className="count">{n}</span>}</button>;
}

function Panel({ lines, setLines, add, close }: { lines: Line[]; setLines: (f: (l: Line[]) => Line[]) => void; add: Ctx["add"]; close: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState("");
  const [copied, setCopied] = useState("");
  const [times, setTimes] = useState<ReturnType<typeof pickupTimes> | null>(null);
  useEffect(() => { const f = () => setTimes(pickupTimes(new Date())); f(); const t = setInterval(f, 60000); return () => clearInterval(t); }, []);
  useEffect(() => { setDone(""); setCopied(""); }, [lines]);

  const last = lines.at(-1), lastItem = last && find(last.id);
  const match = lastItem && find(pairing[lastItem.category]);
  const suggest = match && !lines.some((l) => l.id === match.id) ? match : null;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? "").trim();
    const err: Record<string, string> = {};
    if (v("name").length < 2) err.name = "Enter a name for the order.";
    if (!/^(\+?63|0)9\d{9}$/.test(v("mobile").replace(/[\s-]/g, ""))) err.mobile = "Enter an 11-digit mobile number, like 0917 123 4567.";
    if (!v("time")) err.time = "Choose a pickup time.";
    setErrors(err);
    const first = Object.keys(err)[0];
    if (first) { (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus(); return; }
    setDone(summary(lines, { name: v("name"), mobile: v("mobile"), time: `${times?.day}, ${v("time")}`, notes: v("notes") }));
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(done); setCopied("Copied"); } catch { setCopied("Select the text above to copy it"); }
  };
  const field = (name: string) => ({ id: `o-${name}`, name, "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `e-${name}` : undefined });
  const error = (name: string) => errors[name] && <p className="err" id={`e-${name}`}>{errors[name]}</p>;

  return <>
    <div className="flex items-center justify-between">
      <h2 id="order-title" className="!text-[1.6rem]">Your order</h2>
      <button type="button" className="x" onClick={close}>Close</button>
    </div>
    {!lines.length ? <div className="mt-8 grid justify-items-start gap-5"><p>Nothing here yet. Tap a price on the menu to add it.</p><Link href="/menu" className="btn" onClick={close}>See the menu</Link></div> : <>
      <ul className="mt-5 grid gap-5">
        {lines.map((l) => { const i = find(l.id)!, k = key(l); return <li key={k} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
          <div><b>{i.name}</b>{i.variants[l.variant].label && <span className="block">{i.variants[l.variant].label}</span>}</div>
          <b className="text-right">{peso(linePrice(l))}</b>
          {i.choices ? <select aria-label={`Side for ${i.name}`} className="min-h-11 rounded-[6px] bg-[#f8f7f4] px-3" value={l.choice}
            onChange={(e) => { const choice = e.target.value; setLines((all) => addLine(all.filter((x) => key(x) !== k), { ...l, choice })); }}>
            {i.choices.map((c) => <option key={c}>{c}</option>)}</select> : <span />}
          <span className="qty"><button type="button" aria-label={`One less ${i.name}`} onClick={() => setLines((a) => setQty(a, k, l.qty - 1))}>−</button><span>{l.qty}</span>
            <button type="button" aria-label={`One more ${i.name}`} onClick={() => setLines((a) => setQty(a, k, l.qty + 1))}>+</button></span>
        </li>; })}
      </ul>
      {suggest && <p className="mt-6">Goes well with {suggest.name}. <button type="button" className="link min-h-11" onClick={() => add(suggest.id, 0)}>Add for {peso(suggest.variants[0].price)}</button></p>}
      <p className="mt-5 flex justify-between border-t border-bark pt-4 text-[1.125rem] font-bold"><span>Total</span><span>{peso(total(lines))}</span></p>
      <p>Pay at the cafe.</p>
      {done ? <div className="mt-7 grid gap-4" role="status">
        <h3 className="text-[1.35rem]">{isConcept ? "Your order summary" : "Send this to the cafe"}</h3>
        <pre className="note whitespace-pre-wrap font-body">{done}</pre>
        <p><b>{isConcept ? "This order was not sent." : "Your order is confirmed once the cafe replies."}</b>{isConcept && ` This site is a design concept and doesn't take real orders. To order from the cafe, call ${cafe.phone}.`}</p>
        <div className="btns"><button type="button" className="btn" onClick={copy}>{copied || "Copy summary"}</button><button type="button" className="btn quiet" onClick={() => setDone("")}>Change details</button></div>
      </div> : null}
      <form className="form mt-8" noValidate onSubmit={submit} hidden={!!done}>
        {isConcept && <p className="note">This is a design concept. You can try ordering, but nothing is sent to the cafe.</p>}
        <div className="field"><label htmlFor="o-name">Name</label><input {...field("name")} autoComplete="name" />{error("name")}</div>
        <div className="field"><label htmlFor="o-mobile">Mobile number</label><input {...field("mobile")} type="tel" autoComplete="tel" />{error("mobile")}</div>
        <div className="field"><label htmlFor="o-time">Pickup time{times && `, ${times.day.toLowerCase()}`}</label>
          <select {...field("time")} defaultValue=""><option value="">Choose a time</option>{times?.slots.map((s) => <option key={s}>{s}</option>)}</select>{error("time")}</div>
        <div className="field"><label htmlFor="o-notes">Notes (optional)</label><textarea {...field("notes")} rows={2} maxLength={300} /></div>
        <button className="btn">Review order</button>
      </form>
    </>}
  </>;
}
