import type { Metadata } from "next";
import { MenuBrowser } from "@/components/MenuBrowser";
export const metadata: Metadata = { title: "Menu and order", description: "The full NÚU Cafe menu with prices: brunch, sandwiches, pastas, salads, coffee, matcha, fruit teas and more in Mactan, Cebu.", alternates: { canonical: "/menu" } };
export default function Page() {
  return <div className="page menu-page"><h1>Menu</h1><p className="lead">18 dishes and 45 drinks. Tap Add to build a pickup order, or just browse. Pastries are chosen at the counter.</p><MenuBrowser /></div>;
}
