import Image, { type StaticImageData } from "next/image";

/** Full-width picture behind a page title, rendered from the same 3D hall as the home page. */
export function HeadPhoto({ src }: { src: StaticImageData }) {
  return <div className="head-photo"><Image src={src} alt="" fill sizes="(max-width: 760px) 170vw, 100vw" quality={60} preload fetchPriority="high" /></div>;
}
