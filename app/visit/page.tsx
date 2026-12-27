import type { Metadata } from "next";
import { Letter } from "@/components/Letter";
import { RightNow } from "@/components/RightNow";
import { RouteMap } from "@/components/RouteMap";
export const metadata: Metadata = { title: "Visit and contact", description: "Map, directions, opening hours and contact details for NÚU Cafe in Kalikasan District, Soong Dos Road, Mactan, Lapu-Lapu City.", alternates: { canonical: "/visit" } };
export default function Page() {
  return <>
    <RightNow />
    <RouteMap />
    <Letter />
  </>;
}
