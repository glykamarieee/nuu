/** Lists every drink with its colours, for the Blender scripts. Run: node scripts/drinks.ts > renders/drinks.json */
import { allItems } from "../data/menu.ts";
import { layers } from "../lib/drinks.ts";
console.log(JSON.stringify(allItems.filter((i) => i.group === "drinks").map((i) => ({ id: i.id, name: i.name, category: i.category, layers: layers(i.name, i.category), hot: i.variants.every((v) => !/iced/i.test(v.label)) && !/iced/i.test(i.desc ?? "") }))));
