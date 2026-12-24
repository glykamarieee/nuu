"use client";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import plate from "@/assets/plate.webp";
import type { FullItem } from "@/data/menu";
import { made } from "@/data/plates";
import { layers } from "@/lib/drinks";
import { FRAG, VERT } from "@/lib/glass-shader";
import { still } from "@/lib/scene";
import { Buys } from "./Buys";
import { Wordmark } from "./Wordmark";

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

/** A glass that empties and refills with the layers of whichever drink you're looking at. */
function Pour({ item }: { item: FullItem }) {
  const ref = useRef<HTMLCanvasElement>(null), set = useRef<(i: FullItem) => void>(() => {});
  useEffect(() => {
    const c = ref.current!, g = c.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!g) return;
    c.width = 640; c.height = 800;
    const make = (k: number, src: string) => { const s = g.createShader(k)!; g.shaderSource(s, src); g.compileShader(s); return s; };
    const pr = g.createProgram()!; g.attachShader(pr, make(g.VERTEX_SHADER, VERT)); g.attachShader(pr, make(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(pr)); return; }
    g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, "a"); g.vertexAttribPointer(g.getAttribLocation(pr, "a"), 2, g.FLOAT, false, 0, 0);
    const u = (n: string) => g.getUniformLocation(pr, n), at = { r: u("r"), t: u("t"), lv: u("lv"), hot: u("hot"), s: u("s"), a: [u("a0"), u("a1"), u("a2")] };
    let raf = 0, seen = false, level = 0, stir = 0.5, hot = 0, now: number[][] | null = null, next: number[][] = [], nextHot = 0, drain = false;
    const quiet = still();
    const frame = (ms: number) => {
      raf = seen && !quiet ? requestAnimationFrame(frame) : 0;
      if (!now) return;
      if (drain) { level -= 0.07; if (level <= 0.02 || quiet) { level = 0.02; drain = false; now = next; hot = nextHot; stir = 0.55; } }
      else { level += (0.92 - level) * (quiet ? 1 : 0.055); stir += (0.02 - stir) * 0.018; }
      g.viewport(0, 0, c.width, c.height); g.uniform2f(at.r, c.width, c.height); g.uniform1f(at.t, ms / 1000); g.uniform1f(at.lv, level); g.uniform1f(at.hot, hot); g.uniform1f(at.s, stir);
      now.forEach((v, i) => g.uniform3f(at.a[i], v[0], v[1], v[2])); g.drawArrays(g.TRIANGLES, 0, 3);
    };
    set.current = (i) => {
      next = layers(i.name, i.category).map(rgb); nextHot = i.variants.every((v) => !/iced/i.test(v.label)) ? 1 : 0;
      if (!now) { now = next; hot = nextHot; } else drain = true;
      if (quiet) { frame(0); frame(0); }
    };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(frame); });
    eye.observe(c);
    return () => { seen = false; eye.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => { set.current(item); }, [item]);
  return <div className="pour"><canvas ref={ref} /><Wordmark /></div>;
}

const Chevron = () => <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M12.5 4l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** One dish or drink up close, with everything you can order it with. Arrows, arrow keys and swipes move along the menu. */
export function Closeup({ item, photo, from, move, close }: { item: FullItem; photo?: StaticImageData; from: [number, number]; move: (by: number) => void; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), start = useRef(0), [shared, setShared] = useState("Share");
  const drink = item.group === "drinks", parts = made[item.id];
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  const share = async () => {
    const url = `${location.origin}/menu#${item.id}`;
    try { if (navigator.share) await navigator.share({ title: item.name, url }); else { await navigator.clipboard.writeText(url); setShared("Link copied"); setTimeout(() => setShared("Share"), 2000); } } catch {}
  };
  return <dialog ref={ref} className={`closeup ${drink ? "on-dark" : ""}`} data-group={item.group} aria-label={item.name} style={{ "--x": `${from[0]}px`, "--y": `${from[1]}px` } as React.CSSProperties}
    onClose={close} onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
    onTouchStart={(e) => { start.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - start.current; if (Math.abs(d) > 70) move(d < 0 ? 1 : -1); }}>
    <button type="button" className="x" onClick={() => ref.current!.close()}>Close</button>
    <div className="art">{drink ? <Pour item={item} /> : <div className="dish" key={item.id}><Image src={plate} alt="" sizes="520px" />{photo ? <Image className="food" src={photo} alt="" sizes="420px" /> : <ul>{(parts ?? [item.name]).map((w, i) => <li key={w} style={{ "--w": i } as React.CSSProperties}><span>{w}</span></li>)}</ul>}</div>}</div>
    <div className="told" key={item.id}><h2>{item.name}</h2>{item.desc && <p>{item.desc}</p>}
      {photo && parts && <p className="small">On the plate: {parts.join(", ").toLowerCase()}</p>}
      <Buys item={item} all />{item.choices && <p className="small">Choose the fried side or bread in your order.</p>}
      <button type="button" className="link min-h-11 justify-self-start" onClick={share}>{shared}</button></div>
    <div className="along"><button type="button" aria-label="Previous" onClick={() => move(-1)}><Chevron /></button><button type="button" aria-label="Next" onClick={() => move(1)}><Chevron /></button></div>
  </dialog>;
}
