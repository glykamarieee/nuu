import Link from "next/link";
export default function NotFound() {
  return <div className="page-head min-h-[80svh]"><h1 className="max-w-[11ch]">Nothing growing here</h1><p>This page doesn&apos;t exist, or it moved.</p><div className="btns mt-8"><Link className="btn" href="/">Go home</Link><Link className="btn quiet" href="/menu">See the menu</Link></div></div>;
}
