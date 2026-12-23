import Link from "next/link";
import { Column } from "@/components/Bamboo";
export default function NotFound() {
  return <div className="page relative isolate min-h-[80svh] overflow-hidden"><Column className="absolute right-0 bottom-0 -z-10 h-full w-[60vw] text-bamboo opacity-50" /><h1 className="max-w-[11ch]">Nothing growing here</h1><p className="lead">This page doesn&apos;t exist, or it moved.</p><div className="btns mt-8"><Link className="btn" href="/">Go home</Link><Link className="btn quiet" href="/menu">See the menu</Link></div></div>;
}
