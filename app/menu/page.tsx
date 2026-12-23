import type { Metadata } from "next";
import { MenuBrowser } from "@/components/MenuBrowser";
export const metadata: Metadata = { title: "Menu and order", description: "The full NÚU Cafe menu with prices: brunch, sandwiches, pastas, salads, coffee, matcha, fruit teas and more in Mactan, Cebu.", alternates: { canonical: "/menu" } };
export default function Page() { return <MenuBrowser />; }
