"use client";
import { useEffect, useRef, useState } from "react";
import { cafe } from "@/data/cafe";

/** Google's map only loads once it is close to the screen. */
export function MapCard() {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); o.disconnect(); } }, { rootMargin: "300px" });
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  return <div className="map" ref={box}>{near ? <iframe src={cafe.mapEmbed} title="Google Map showing the area around NÚU Cafe" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />
    : <div className="hold"><p>Map loading</p></div>}</div>;
}
