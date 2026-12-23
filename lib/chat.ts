import { faqs } from "../data/faq.ts";
import { allItems } from "../data/menu.ts";
import { status } from "./hours.ts";
import { peso } from "./order.ts";

export type Reply = { text: string; link?: { label: string; href: string } };
const norm = (s: string) => ` ${s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9-]+/g, " ").trim()} `;
const generic = new Set(["cafe", "with", "the", "and", "classic", "pasta", "premium", "garden", "open", "pot", "hot", "iced", "bread"]);

export function answer(input: string, now = new Date()): Reply {
  const q = norm(input);
  const has = (w: string) => q.includes(` ${w} `);
  const allergy = faqs.find((f) => f.id === "allergy")!;
  if (allergy.words.some(has)) return { text: allergy.a, link: allergy.link };

  const scored = allItems.map((i) => {
    const words = norm(i.name).trim().split(" ").filter((w) => w.length > 2 && !generic.has(w));
    return { i, hits: words.filter((w) => has(w) || has(w + "s")).length, size: words.length };
  }).filter((x) => x.hits).sort((a, b) => b.hits - a.hits || a.size - b.size);
  const topFaq = faqs.map((f) => ({ f, n: f.words.filter(has).length })).filter((x) => x.n).sort((a, b) => b.n - a.n)[0];
  const asksPrice = ["price", "how much", "magkano", "pila", "tagpila", "cost"].some(has);

  if (scored.length && (asksPrice || !topFaq || ["menu", "order"].includes(topFaq.f.id))) {
    const best = scored.filter((x) => x.hits === scored[0].hits).slice(0, 4);
    return {
      text: best.map(({ i }) => `${i.name}: ${i.variants.map((v) => `${v.label ? v.label + " " : ""}${peso(v.price)}`).join(", ")}`).join("\n"),
      link: { label: "See it on the menu", href: `/menu#${best[0].i.id}` },
    };
  }
  if (topFaq) {
    const { f } = topFaq;
    return { text: f.id === "hours" ? `${status(now).text}. ${f.a}` : f.a, link: f.link };
  }
  if (["hi", "hello", "hey", "kumusta", "good morning", "good evening", "maayong buntag"].some(has))
    return { text: "Hi! Ask me about hours, directions, pets or anything on the menu." };
  if (["thanks", "thank you", "salamat"].some(has)) return { text: "You're welcome. See you under the bamboo." };
  return { text: "I don't have an answer for that. The staff can help you by phone or on Messenger (NUU CAFE).", link: faqs.find((f) => f.id === "contact")!.link };
}
