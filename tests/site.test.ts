import test from "node:test";
import assert from "node:assert/strict";
import { allItems, menu, pairing } from "../data/menu.ts";
import { pastryDeal, pickupTimes, status } from "../lib/hours.ts";
import { addLine, clean, key, setQty, summary, total } from "../lib/order.ts";
import { answer } from "../lib/chat.ts";
import { existsSync } from "node:fs";
import { shot } from "../lib/shot.ts";
import { BUILD, buildSrc } from "../lib/build.ts";
import { around, inSet, loadOrder, WALK, weak } from "../lib/walk.ts";
const at = (s: string) => new Date(s + "+08:00");

test("menu is complete with unique ids", () => {
  assert.equal(allItems.filter((i) => i.group === "food").length, 18);
  assert.equal(allItems.filter((i) => i.group === "drinks").length, 45);
  assert.equal(new Set(allItems.map((i) => i.id)).size, 63);
  for (const c of menu) assert.ok(allItems.some((i) => i.id === pairing[c.id]), c.id);
});
test("open status around the edges", () => {
  assert.equal(status(at("2026-12-23T07:59:00")).open, false);
  assert.equal(status(at("2026-12-23T08:00:00")).open, true);
  assert.match(status(at("2026-12-23T23:00:00")).text, /Last orders/);
  assert.equal(status(at("2026-12-24T00:00:00")).open, false);
});
test("pastry deal is weekdays 9 to 10PM only", () => {
  assert.equal(pastryDeal(at("2026-12-23T20:59:00")), false);
  assert.equal(pastryDeal(at("2026-12-23T21:00:00")), true);
  assert.equal(pastryDeal(at("2026-12-23T22:00:00")), false);
  assert.equal(pastryDeal(at("2026-12-26T21:30:00")), false);
});
test("pickup times stay inside ordering hours", () => {
  assert.equal(pickupTimes(at("2026-12-23T03:00:00")).slots[0], "8:15AM");
  assert.equal(pickupTimes(at("2026-12-23T12:00:00")).slots[0], "12:30PM");
  assert.equal(pickupTimes(at("2026-12-23T12:00:00")).slots.at(-1), "10:45PM");
  assert.equal(pickupTimes(at("2026-12-23T22:50:00")).day, "Tomorrow");
});
test("order totals", () => {
  let o = addLine([], { id: "cafe-latte", variant: 0, qty: 2 });
  o = addLine(o, { id: "cafe-latte", variant: 1, qty: 1 });
  o = addLine(o, { id: "cafe-latte", variant: 0, qty: 1 });
  assert.equal(o.length, 2); assert.equal(total(o), 180 * 3 + 170);
  o = setQty(o, key(o[1]), 0); assert.equal(total(o), 540);
  assert.match(summary(o, { name: "A", mobile: "1", time: "9AM", notes: "" }), /3 x Cafe Latte \(Iced\): ₱540/);
});
test("saved orders are cleaned", () => {
  assert.deepEqual(clean([{ id: "nope", variant: 0, qty: 1 }, { id: "citron-tea", variant: 1, qty: 1 }, { id: "citron-tea", variant: 0, qty: -2 }, null]), []);
  assert.deepEqual(clean("x"), []);
});
test("chat answers", () => {
  const now = at("2026-12-23T19:00:00");
  const cases: [string, RegExp][] = [
    ["Are you open now?", /Open now.*8AM/], ["asa mo dapit?", /Soong Dos/], ["saan kayo", /Soong Dos/], ["Can I bring my dog", /carrier/],
    ["magkano ang ube latte", /Ube Latte: Iced ₱200/], ["how much is the shrimp burger", /₱430/], ["pila ang citron tea", /₱160/],
    ["is there gluten in the pasta", /ask the staff/], ["How do I order?", /pickup/], ["Show me the menu", /45 drinks/],
    ["pastry discount", /30%/], ["do you have wifi", /don't have an answer/], ["salamat", /welcome/]];
  for (const [q, re] of cases) assert.match(answer(q, now).text, re, q);
});

test("walk loads every frame once and copes with missing ones", () => {
  for (const set of Object.values(WALK)) {
    const { dir, count } = set;
    assert.deepEqual([...loadOrder(count)].sort((a, b) => a - b), Array.from({ length: count }, (_, i) => i));
    for (let i = 0; i < count; i++) if (inSet(i, set)) for (const d of [dir, `${dir}/near`]) assert.ok(existsSync(`public${d}/${String(i).padStart(3, "0")}.webp`), `${d} ${i}`);
    assert.ok(inSet(0, set) && inSet(count - 1, set));
  }
  const has = (i: number) => [0, 8, 95].includes(i);
  assert.deepEqual(around(3.5, has, 96), [0, 8]);
  assert.deepEqual(around(95, has, 96), [95, -1]);
});
test("older computers get the lighter walk", () => {
  assert.equal(weak({ hardwareConcurrency: 2 }), true); assert.equal(weak({ hardwareConcurrency: 8, deviceMemory: 4 }), true);
  assert.equal(weak({ hardwareConcurrency: 8, deviceMemory: 8 }), false); assert.equal(weak({}), false);
});
test("every dish and drink has its picture in both sizes", () => {
  for (const i of allItems) for (const f of [shot(i).src, shot(i).srcSet.split(" ")[0]]) assert.ok(existsSync(`public${f}`), f);
});
test("the hall that builds itself has every picture", () => {
  for (const set of ["wide", "tall"] as const) for (const n of BUILD[set]) assert.ok(existsSync(`public${buildSrc(set, n)}`), `${set} ${n}`);
});
