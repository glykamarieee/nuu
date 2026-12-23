import Image, { type StaticImageData } from "next/image";

/** Picture under a page title, rendered from the same 3D hall as the home page. */
export function HeadPhoto({ src }: { src: StaticImageData }) {
  return <div className="view-photo"><Image src={src} alt="" fill sizes="(max-width: 760px) 140vw, 92vw" quality={60} preload fetchPriority="high" /></div>;
}
