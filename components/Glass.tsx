const tones: [RegExp, string][] = [[/strawberry/, "#d6525a"], [/mango/, "#f2a83a"], [/ube/, "#7d55a3"], [/dark chocolate|chocolate|mocha/, "#5a3423"], [/citron/, "#f0cd52"], [/grapefruit/, "#ee7f68"], [/green grape/, "#b3cc6c"], [/quince/, "#dfb052"], [/passion/, "#f0b43a"], [/tamarind/, "#96562a"], [/guava/, "#ee95a2"], [/lemon/, "#f3df6d"], [/mandarin/, "#ef9237"], [/hibiscus|berry/, "#ab2f52"], [/blueberry/, "#5f5f9f"], [/kiwi/, "#93b94f"], [/avocado/, "#a7bd63"], [/banana/, "#f0d885"], [/cookies/, "#857b72"], [/caramel/, "#c47f35"], [/coconut|coco/, "#f6f1e6"]];
const COFFEE = "#6b3f24", MILK = "#f6ecdc", MATCHA = "#7f9c40";

/** Soda thins the colour towards the top. */
const pale = (c: string, k: number) => "#" + [1, 3, 5].map((i) => { const v = parseInt(c.slice(i, i + 2), 16); return Math.round(v + (250 - v) * k).toString(16).padStart(2, "0"); }).join("");

/** The layers you'd see through the glass, top to bottom. */
export function layers(name: string, category: string): string[] {
  const n = name.toLowerCase(), t = tones.find(([r]) => r.test(n))?.[1];
  if (/matcha/.test(n)) return /dirty/.test(n) ? [COFFEE, MILK, MATCHA] : [MATCHA, MILK, t ?? MATCHA];
  if (/espresso|americano/.test(n)) return ["#b57a45", "#4a2817", "#4a2817"];
  if (category === "coffee" || /cafe latte|java/.test(n)) return [COFFEE, "#b98a5e", t && t !== COFFEE ? t : MILK];
  if (category === "latte") return [MILK, MILK, t ?? COFFEE];
  if (category === "ade") return [pale(t ?? "#e9c46a", 0.42), pale(t ?? "#e9c46a", 0.16), t ?? "#e9c46a"];
  if (category === "tea") return [t ?? "#c98a3d", t ?? "#c98a3d", t ?? "#c98a3d"];
  return [MILK, t ?? "#e8cfa5", t ?? "#e8cfa5"];
}
/** A small drawing of the drink, coloured by what's in it. */
export function Glass({ name, category, hot }: { name: string; category: string; hot?: boolean }) {
  return <span className={`glass ${hot ? "cup" : ""}`} aria-hidden="true"><span>{layers(name, category).map((c, i) => <i key={i} style={{ background: c }} />)}</span></span>;
}
