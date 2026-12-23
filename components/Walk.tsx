"use client";
import { useEffect, useRef } from "react";
import { around, loadOrder, WALK } from "@/lib/walk";

const KEEP = 16; // decoded frames held in memory
const ZOOM = 0.011; // how much bigger the view gets from one frame to the next

/** Walks through the rendered hall as the page scrolls. The still poster stays if it can't run. */
export function Walk() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || net?.saveData) return;
    const canvas = ref.current!, host = canvas.closest<HTMLElement>(".walk")!, g = canvas.getContext("2d", { alpha: false });
    if (!g) return;
    const { dir, count } = innerWidth < 761 ? WALK.tall : WALK.wide;
    const files = new Map<number, Blob>(), ready = new Map<number, ImageBitmap>(), busy = new Set<number>(), quit = new AbortController();
    let raf = 0, p = -1, mx = 0, my = 0, tx = 0, ty = 0, seen = true, last = "", gone = false;

    const decode = (i: number) => {
      const f = files.get(i);
      if (!f || ready.has(i) || busy.has(i)) return;
      busy.add(i);
      createImageBitmap(f).then((b) => { busy.delete(i); if (gone) b.close(); else { ready.set(i, b); last = ""; } }, () => { busy.delete(i); files.delete(i); });
    };
    const trim = (at: number) => {
      if (ready.size <= KEEP) return;
      [...ready.keys()].sort((a, b) => Math.abs(b - at) - Math.abs(a - at)).slice(0, ready.size - KEEP).forEach((i) => { ready.get(i)!.close(); ready.delete(i); });
    };
    const paint = (b: ImageBitmap, zoom: number, alpha: number) => {
      const s = Math.max(canvas.width / b.width, canvas.height / b.height) * 1.035 * zoom, w = b.width * s, h = b.height * s;
      g.globalAlpha = alpha;
      g.drawImage(b, (canvas.width - w) / 2 - mx * canvas.width * 0.012, (canvas.height - h) / 2 - my * canvas.height * 0.01, w, h);
    };
    const frame = () => {
      raf = seen ? requestAnimationFrame(frame) : 0;
      const r = host.getBoundingClientRect(), goal = Math.round(Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * (count - 1)) / (count - 1); // rest on a whole frame, never between two
      p = p < 0 ? goal : Math.abs(goal - p) < 0.0002 ? goal : p + (goal - p) * 0.16; mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      const at = p * (count - 1), key = `${at.toFixed(3)} ${mx.toFixed(3)} ${my.toFixed(3)}`;
      const [wantA, wantB] = around(at, (i) => files.has(i), count);
      [wantA, wantB].forEach((i) => i >= 0 && decode(i));
      for (let i = 1; i < 6; i++) { decode(Math.floor(at) + i); decode(Math.floor(at) - i); }
      if (key === last) return;
      const [a, b] = around(at, (i) => ready.has(i), count);
      if (a < 0) return;
      last = key;
      const f = b < 0 ? 0 : (at - a) / (b - a), mix = Math.min(1, Math.max(0, (f - 0.3) / 0.4)), gap = b < 0 ? 0 : b - a;
      paint(ready.get(a)!, 1 + f * gap * ZOOM, 1);
      if (b >= 0 && mix > 0) paint(ready.get(b)!, 1 - (1 - f) * gap * ZOOM * 0.6, mix);
      const dawn = Math.min(1, Math.max(0, (p - 0.885) / 0.1));
      if (dawn) { g.globalAlpha = dawn * dawn * (3 - 2 * dawn); g.fillStyle = "#f0e2cb"; g.fillRect(0, 0, canvas.width, canvas.height); }
      canvas.classList.add("on");
      trim(at);
    };
    const size = () => { const d = Math.min(devicePixelRatio, 1.6); canvas.width = Math.round(canvas.clientWidth * d); canvas.height = Math.round(canvas.clientHeight * d); last = ""; };
    const load = async () => {
      const queue = loadOrder(count);
      await Promise.all(Array.from({ length: 6 }, async () => {
        for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
          try { const r = await fetch(`${dir}/${String(i).padStart(3, "0")}.webp`, { signal: quit.signal }); if (r.ok) files.set(i, await r.blob()); } catch { if (gone) return; }
        }
      }));
    };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; } };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(frame); });
    const ro = new ResizeObserver(size), start = () => { size(); ro.observe(canvas); eye.observe(host); void load(); };
    addEventListener("pointermove", move, { passive: true });
    if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
    return () => { gone = true; seen = false; quit.abort(); cancelAnimationFrame(raf); ro.disconnect(); eye.disconnect(); removeEventListener("pointermove", move); removeEventListener("load", start); ready.forEach((b) => b.close()); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
