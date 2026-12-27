"use client";
import { useEffect, useRef } from "react";
import pins from "@/data/pins.json";
import { ramp, still } from "@/lib/scene";
import { around, loadOrder, WALK, weak } from "@/lib/walk";

const KEEP = 14; // decoded frames held in memory
const END = 0.84; // the walk is over here; after it you are at the table
// things on the table you can tap: where they are in the last frame, wide and tall
const SPOTS = { cup: [[0.587, 0.465], [0.76, 0.475]], bread: [[0.466, 0.435], [0.4, 0.447]], chair: [[0.3, 0.61], [0.62, 0.376]] } as const;
type Pin = ([number, number] | number[] | null)[];
const ZOOM = 0.011; // how much bigger the view gets from one frame to the next

/** Walks through the rendered hall as the page scrolls. The still poster stays if it can't run. */
export function Walk() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    type Shot = ImageBitmap | HTMLImageElement;
    const drop = (b: Shot) => { if ("close" in b) b.close(); };
    // older iPhones can't make bitmaps, so they use plain pictures
    const shot = async (f: Blob): Promise<Shot> => {
      if (typeof createImageBitmap === "function") try { return await createImageBitmap(f); } catch { /* use a picture instead */ }
      const img = new Image(), url = URL.createObjectURL(f);
      try { await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; }); return img; } finally { URL.revokeObjectURL(url); }
    };
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    // fewer pictures on slow or metered data; a handful of soft fades for people who ask for less motion
    const gentle = still(), step = gentle ? 12 : net?.saveData || /2g|3g/.test(net?.effectiveType ?? "") ? 4 : 1;
    const canvas = ref.current!, host = canvas.closest<HTMLElement>(".walk")!, g = canvas.getContext("2d", { alpha: false });
    if (!g) return;
    const small = innerWidth < 761, old = !small && weak(navigator), { dir, count } = small ? WALK.tall : old ? WALK.light : WALK.wide;
    const labels = [...host.querySelectorAll<HTMLElement>(".pin")].map((el) => ({ el, at: (small ? pins.tall : pins.wide)[el.dataset.pin as "tray"] as Pin, from: Number(el.dataset.from), to: Number(el.dataset.to) }));
    const stage = host.querySelector<HTMLElement>(".stage")!, posters = host.querySelectorAll<HTMLElement>(".poster"), view = canvas.parentElement!, title = host.querySelector<HTMLElement>(".open")!, after = host.querySelector<HTMLElement>(".after")!, spots = [...host.querySelectorAll<HTMLElement>(".spot")], calm = host.querySelector<HTMLElement>(".calm")!;
    let tone = "", shown = -1, moving = false;
    const files = new Map<number, Blob>(), ready = new Map<number, Shot>(), busy = new Set<number>(), quit = new AbortController();
    let raf = 0, p = -1, mx = 0, my = 0, tx = 0, ty = 0, seen = true, last = "", gone = false, sharp = 1, then = 0, pace = 16, drawn = 0;

    const decode = (i: number) => {
      const f = files.get(i);
      if (!f || ready.has(i) || busy.has(i)) return;
      busy.add(i);
      shot(f).then((b) => { busy.delete(i); if (gone) drop(b); else { ready.set(i, b); last = ""; } }, () => { busy.delete(i); files.delete(i); });
    };
    const trim = (at: number) => {
      if (ready.size <= KEEP) return;
      [...ready.keys()].sort((a, b) => Math.abs(b - at) - Math.abs(a - at)).slice(0, ready.size - KEEP).forEach((i) => { drop(ready.get(i)!); ready.delete(i); });
    };
    const paint = (b: Shot, zoom: number, alpha: number) => {
      const s = Math.max(canvas.width / b.width, canvas.height / b.height) * 1.035 * zoom, w = b.width * s, h = b.height * s;
      g.globalAlpha = alpha;
      g.drawImage(b, (canvas.width - w) / 2 - mx * canvas.width * 0.012, (canvas.height - h) / 2 - my * canvas.height * 0.01, w, h);
    };
    // at the end the view leans in over the table and the things on it name themselves
    const settle = (v: number) => {
      const lean = 1 + (gentle ? 0 : ramp(v, END, 1) * 0.05), open = 1 - ramp(v, 0.015, 0.075);
      view.style.transform = lean > 1 ? `scale(${lean.toFixed(4)})` : "";
      title.style.opacity = String(open); title.style.visibility = open < 0.02 ? "hidden" : "visible";
      title.style.transform = `translate3d(0,${(1 - open) * -30}px,0)`;
      calm.style.opacity = String(ramp(v, 0.6, 0.66) * (1 - ramp(v, 0.78, 0.84)));
      const laid = ramp(v, 0.845, 0.89); after.style.opacity = String(laid); after.style.visibility = laid ? "visible" : "hidden"; after.style.transform = `translate3d(0,${(1 - laid) * 24}px,0)`;
      const W = canvas.clientWidth, H = canvas.clientHeight, iw = small ? 720 : 1600, ih = small ? 1280 : 900, s = Math.max(W / iw, H / ih) * 1.035;
      spots.forEach((e, i) => {
        const [x, y] = SPOTS[e.dataset.spot as "cup"][small ? 1 : 0], o = ramp(v, 0.86 + i * 0.025, 0.9 + i * 0.025);
        e.style.left = `${W / 2 + ((x - 0.5) * iw * s - mx * W * 0.012) * lean}px`; e.style.top = `${H / 2 + ((y - 0.5) * ih * s - my * H * 0.01) * lean}px`; e.style.opacity = String(o); e.style.visibility = o ? "visible" : "hidden"; e.style.setProperty("--grow", String(o));
      });
      const now = "dark";
      if (now !== tone) { tone = host.dataset.tone = now; dispatchEvent(new Event("nuu-tone")); }
    };
    // captions stay fixed to the things they name
    const label = (at: number) => {
      const all = (small ? pins.tall : pins.wide).tray.length, on = (at / (count - 1)) * (all - 1), i = Math.floor(on), f = on - i, W = canvas.clientWidth, H = canvas.clientHeight, s = Math.max(W / (small ? 720 : 1600), H / (small ? 1280 : 900)) * 1.035, w = (small ? 720 : 1600) * s, h = (small ? 1280 : 900) * s;
      for (const l of labels) {
        const a = l.at[i], b = l.at[Math.min(i + 1, all - 1)] ?? a, n = at / (count - 1), o = a ? ramp(n, l.from, l.from + 0.035) * (1 - ramp(n, l.to - 0.035, l.to)) : 0;
        l.el.style.opacity = String(o);
        if (!a || !b || !o) continue;
        const x = (W - w) / 2 + (a[0] + (b[0] - a[0]) * f) * w - mx * W * 0.012, y = (H - h) / 2 + (a[1] + (b[1] - a[1]) * f) * h - my * H * 0.01;
        if (x < 14 || x > W - 14) { l.el.style.opacity = "0"; continue; } // never point at something off screen
        l.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; l.el.classList.toggle("flip", x > W * 0.55); l.el.style.setProperty("--grow", String(o));
      }
    };
    // if this computer can't keep up, draw fewer pixels until it can
    const keepUp = (now: number) => {
      const dt = now - then; then = now;
      if (dt > 250) return; // a pause, not a slow picture
      pace += (dt - pace) * 0.08;
      if (++drawn < 45 || pace < 27) return;
      drawn = 0; pace = 16;
      if (sharp > 0.55) { sharp *= 0.8; size(); } else dispatchEvent(new Event("nuu-slow"));
    };
    const frame = (now: number) => {
      raf = seen ? requestAnimationFrame(frame) : 0;
      const r = host.getBoundingClientRect(), all = Math.min(1, Math.max(0, -r.top / (r.height - stage.offsetHeight)));
      const rest = gentle ? step : 1, goal = Math.min(count - 1, Math.round((Math.min(1, all / END) * (count - 1)) / rest) * rest) / (count - 1); // rest on a whole frame, never between two
      const was = shown;
      shown = shown < 0 || Math.abs(all - shown) < 0.0003 ? all : shown + (all - shown) * 0.14;
      if (shown !== was || Math.abs(tx - mx) + Math.abs(ty - my) > 0.002 || last === "") settle(shown);
      // the still picture moves with you until the first frames arrive
      if (!moving && !gentle) posters.forEach((e) => { e.style.transform = `scale(${(1 + shown * 0.5).toFixed(3)})`; });
      p = p < 0 ? goal : Math.abs(goal - p) < 0.0002 ? goal : p + (goal - p) * 0.16; mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      const at = p * (count - 1), key = `${at.toFixed(3)} ${mx.toFixed(3)} ${my.toFixed(3)}`;
      const [wantA, wantB] = around(at, (i) => files.has(i), count);
      [wantA, wantB].forEach((i) => i >= 0 && decode(i));
      for (let i = 1; i < (small ? 4 : 6); i++) { decode(Math.floor(at) + i); decode(Math.floor(at) - i); }
      label(at);
      if (key === last || !files.size) return;
      const [a, b] = around(at, (i) => ready.has(i), count);
      if (a < 0) return;
      last = key; keepUp(now);
      const f = b < 0 ? 0 : (at - a) / (b - a), mix = Math.min(1, Math.max(0, (f - 0.3) / 0.4)), gap = b < 0 ? 0 : b - a;
      const zoom = gentle ? 0 : count < 96 ? ZOOM * 2 : ZOOM;
      paint(ready.get(a)!, 1 + f * gap * zoom, 1);
      if (b >= 0 && mix > 0) paint(ready.get(b)!, 1 - (1 - f) * gap * zoom * 0.6, mix);
      if (!moving) { moving = true; canvas.classList.add("on"); }
      trim(at);
    };
    const size = () => { const d = Math.min(devicePixelRatio, small ? 1.5 : old ? 1 : 1.6, (old ? 1280 : 2200) / canvas.clientWidth) * sharp; canvas.width = Math.round(canvas.clientWidth * d); canvas.height = Math.round(canvas.clientHeight * d); last = ""; };
    const load = async () => {
      const queue = loadOrder(count).filter((i) => i % step === 0 || i === count - 1);
      await Promise.all(Array.from({ length: old ? 4 : 6 }, async () => {
        for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
          try { const r = await fetch(`${dir}/${String(i).padStart(3, "0")}.webp`, { signal: quit.signal }); if (r.ok) files.set(i, await r.blob()); } catch { if (gone) return; }
        }
      }));
    };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; } };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(frame); });
    const ro = new ResizeObserver(size), start = () => { if (began) return; began = true; void load(); };
    addEventListener("pointermove", move, { passive: true });
    let began = false;
    size(); ro.observe(canvas); eye.observe(host); // scrolling works straight away, the pictures follow
    const poster = [...posters].find((e) => e.offsetWidth) as HTMLImageElement | undefined;
    if (document.readyState === "complete" || poster?.complete) start(); else { poster?.addEventListener("load", start, { once: true }); addEventListener("load", start, { once: true }); }
    const late = setTimeout(start, 1500);
    return () => { gone = true; clearTimeout(late); seen = false; quit.abort(); cancelAnimationFrame(raf); ro.disconnect(); eye.disconnect(); removeEventListener("pointermove", move); removeEventListener("load", start); ready.forEach(drop); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
