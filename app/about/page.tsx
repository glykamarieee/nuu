import type { Metadata } from "next";
import { Grow } from "@/components/Grow";
import { Colonnade } from "@/components/Colonnade";
import { Seats } from "@/components/Seats";
export const metadata: Metadata = { title: "About", description: "Inside NÚU Cafe in Mactan, Cebu: bamboo columns, garden seating, a pastry counter and brunch until midnight.", alternates: { canonical: "/about" } };
export default function Page() {
  return <>
    <Grow />
    <Seats />
    <Colonnade />
  </>;
}
