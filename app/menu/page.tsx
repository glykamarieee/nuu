import type { Metadata } from "next";
import { Rise } from "@/components/Rise";
import view from "@/assets/view-menu.jpg";
import { HeadPhoto } from "@/components/HeadPhoto";
import { MenuBrowser } from "@/components/MenuBrowser";
export const metadata: Metadata = { title: "Menu and order", description: "The full NÚU Cafe menu with prices: brunch, sandwiches, pastas, salads, coffee, matcha, fruit teas and more in Mactan, Cebu.", alternates: { canonical: "/menu" } };
export default function Page() {
  return <><div className="page-head photo on-dark" data-tone="dark"><HeadPhoto src={view} /><h1><Rise>Menu</Rise></h1><p>18 dishes and 45 drinks. Tap Add to build a pickup order, or just browse. Pastries are chosen at the counter.</p></div><div className="page menu-page !pt-4" data-tone="light"><MenuBrowser /></div></>;
}
