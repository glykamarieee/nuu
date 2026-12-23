import { allItems } from "../data/menu.ts";

export type Line = { id: string; variant: number; choice?: string; qty: number };
export const MAX_QTY = 20;
export const key = (l: Pick<Line, "id" | "variant" | "choice">) => `${l.id}|${l.variant}|${l.choice ?? ""}`;
export const find = (id: string) => allItems.find((i) => i.id === id);
/** Prices always come from the menu, never from saved data. */
export const linePrice = (l: Line) => (find(l.id)?.variants[l.variant]?.price ?? 0) * l.qty;
export const total = (lines: Line[]) => lines.reduce((s, l) => s + linePrice(l), 0);
export const count = (lines: Line[]) => lines.reduce((s, l) => s + l.qty, 0);
export const peso = (n: number) => "₱" + n.toLocaleString("en-PH");

export function addLine(lines: Line[], line: Line): Line[] {
  const k = key(line);
  return lines.some((l) => key(l) === k)
    ? lines.map((l) => (key(l) === k ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) } : l))
    : [...lines, line];
}
export const setQty = (lines: Line[], k: string, qty: number) =>
  lines.flatMap((l) => (key(l) !== k ? [l] : qty < 1 ? [] : [{ ...l, qty: Math.min(MAX_QTY, qty) }]));

/** Drops anything stale or tampered with in a saved order. */
export function clean(raw: unknown): Line[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((l): l is Line => {
    const v = l && find(l.id)?.variants[l.variant];
    return !!v && !v.dineInOnly && !find(l.id)?.soldOut && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= MAX_QTY;
  });
}
export function summary(lines: Line[], who: { name: string; mobile: string; time: string; notes: string }) {
  return [
    `Order for ${who.name} (${who.mobile})`, `Pickup: ${who.time}`, "",
    ...lines.map((l) => {
      const i = find(l.id)!, extra = [i.variants[l.variant].label, l.choice].filter(Boolean).join(", ");
      return `${l.qty} x ${i.name}${extra ? ` (${extra})` : ""}: ${peso(linePrice(l))}`;
    }), "", `Total: ${peso(total(lines))}, pay at the cafe`, ...(who.notes ? [`Notes: ${who.notes}`] : []),
  ].join("\n");
}
