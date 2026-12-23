import Link from "next/link";
import { Column } from "@/components/Bamboo";
export default function NotFound() {
  return <div className="page-head on-dark" data-tone="dark"><Column className="ph" /><h1 className="max-w-[11ch]">Nothing growing here</h1><p>This page doesn&apos;t exist, or it moved.</p><div className="btns mt-8"><Link className="btn light" href="/">Go home</Link><Link className="btn quiet" href="/menu">See the menu</Link></div></div>;
}
