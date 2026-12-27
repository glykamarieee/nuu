import type { Metadata } from "next";
import { Questions } from "@/components/Questions";
import { Rise } from "@/components/Rise";
import { cafe } from "@/data/cafe";
export const metadata: Metadata = { title: "FAQ", description: "Opening hours, location, pets, pastry discounts and ordering at NÚU Cafe in Mactan, Cebu.", alternates: { canonical: "/faq" } };
export default function Page() {
  return <div className="plain" data-tone="light">
    <div className="page-head"><h1><Rise>Good questions</Rise></h1><p>Something missing? Call <a className="link whitespace-nowrap" href={cafe.phoneLink}>{cafe.phone}</a> and the staff will help.</p></div>
    <Questions />
  </div>;
}
