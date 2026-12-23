"use client";
import { useEffect, useRef } from "react";

/** Loads the 3D hall after the page is ready. The still poster stays if it can't run. */
export function Grove() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!, host = canvas.closest<HTMLElement>(".walk")!;
    let gone = false, stop = () => {};
    const start = async () => {
      try {
        const { makeGrove } = await import("@/lib/grove");
        if (gone) return;
        const small = innerWidth < 761, grove = makeGrove(canvas, small);
        let raf = 0, p = -1, mx = 0, my = 0, tx = 0, ty = 0, seen = true;
        const size = () => grove.resize(canvas.clientWidth, canvas.clientHeight);
        const frame = (t: number) => {
          raf = 0;
          const r = host.getBoundingClientRect(), goal = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
          p = p < 0 ? goal : p + (goal - p) * 0.14; mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
          grove.draw(p, mx, my, t / 1000);
          if (seen) raf = requestAnimationFrame(frame);
        };
        const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; } };
        const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(frame); });
        size(); frame(0); canvas.classList.add("on");
        const ro = new ResizeObserver(size); ro.observe(canvas); eye.observe(host); addEventListener("pointermove", move, { passive: true });
        stop = () => { cancelAnimationFrame(raf); seen = false; ro.disconnect(); eye.disconnect(); removeEventListener("pointermove", move); grove.dispose(); };
      } catch { canvas.remove(); }
    };
    const idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300);
    return () => { gone = true; if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number); else clearTimeout(idle); stop(); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
