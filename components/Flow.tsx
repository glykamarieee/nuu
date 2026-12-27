"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import poles from "@/assets/poles.webp";
import { still } from "@/lib/scene";
import { weak } from "@/lib/walk";

/** Rows that slide sideways can be dragged with a mouse or moved with its wheel, not only swiped. */
function slideRows() {
  const rows = ".chips, .jump, .shelf, .strip, .reel, .deck", off = new AbortController(), o = { signal: off.signal };
  const row = (e: Event) => { const r = (e.target as Element).closest?.<HTMLElement>(rows); return r && r.scrollWidth > r.clientWidth + 2 ? r : null; };
  let held: HTMLElement | null = null, x = 0, from = 0, moved = false;
  addEventListener("pointerdown", (e) => { moved = false; if (e.pointerType !== "mouse" || e.button) return; held = row(e); if (held) { x = e.clientX; from = held.scrollLeft; } }, o);
  addEventListener("pointermove", (e) => { if (!held) return; if (!(e.buttons & 1)) { held = null; return; } if (Math.abs(e.clientX - x) > 5) moved = true; if (moved) held.scrollLeft = from - (e.clientX - x); }, o);
  addEventListener("pointerup", () => { held = null; }, o);
  addEventListener("dragstart", (e) => { if (held) e.preventDefault(); }, o);
  addEventListener("click", (e) => { if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); } }, { ...o, capture: true }); // letting go after a drag isn't a click
  addEventListener("wheel", (e) => {
    const r = row(e); if (!r || !r.matches(".chips, .jump") || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const end = e.deltaY > 0 ? r.scrollLeft >= r.scrollWidth - r.clientWidth - 1 : r.scrollLeft <= 0;
    if (end) return; // nothing left this way, so the page scrolls as usual
    e.preventDefault(); e.stopPropagation(); r.scrollLeft += e.deltaY;
  }, { ...o, passive: false, capture: true });
  return () => off.abort();
}

/** Smooth scrolling, bamboo page transitions, rising headlines and the header's colour. */
export function Flow() {
  const path = usePathname(), router = useRouter();
  const slats = useRef<HTMLDivElement>(null), lenis = useRef<{ scrollTo: (t: number, o?: object) => void; resize: () => void } | null>(null);

  useEffect(() => { (window as Window & { nuuUp?: boolean }).nuuUp = true; if (!still()) document.documentElement.classList.add("js"); }, []);
  useEffect(slideRows, []);
  // phones and computers get different layouts, so start fresh if the window crosses between them
  useEffect(() => { const q = matchMedia("(max-width: 760px)"), again = () => location.reload(); q.addEventListener("change", again); return () => q.removeEventListener("change", again); }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false, stop = () => {};
    const touch = matchMedia("(pointer: coarse)").matches, shutFor = touch ? 520 : 820;
    if (!touch && !weak(navigator)) (async () => { // phones and older computers scroll best by themselves
      const { default: Lenis } = await import("lenis");
      if (gone) return;
      const l = new Lenis({ lerp: 0.095, anchors: true, prevent: (n: Element) => !!n.closest("dialog, .chat") });
      let raf = 0;
      const tick = (t: number) => { l.raf(t); raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick); lenis.current = l;
      stop = () => { cancelAnimationFrame(raf); l.destroy(); lenis.current = null; stop = () => {}; };
    })();
    const slow = () => stop();
    addEventListener("nuu-slow", slow);
    let timer = 0;
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      e.preventDefault();
      slats.current!.classList.add("shut");
      clearTimeout(timer);
      timer = window.setTimeout(() => { router.push(u.pathname + u.search + u.hash); timer = window.setTimeout(() => slats.current?.classList.remove("shut"), 4000); }, shutFor);
    };
    // back to the start of the walkthrough, behind closed bamboo
    const home = () => { slats.current!.classList.add("shut"); clearTimeout(timer); timer = window.setTimeout(() => { if (lenis.current) lenis.current.scrollTo(0, { immediate: true, force: true }); else scrollTo(0, 0); timer = window.setTimeout(() => slats.current?.classList.remove("shut"), 260); }, shutFor); };
    addEventListener("nuu-home", home);
    document.addEventListener("click", click, true);
    return () => { gone = true; stop(); removeEventListener("nuu-slow", slow); clearTimeout(timer); document.removeEventListener("click", click, true); removeEventListener("nuu-home", home); };
  }, [router]);

  useEffect(() => {
    if (!location.hash) lenis.current?.scrollTo(0, { immediate: true, force: true });
    lenis.current?.resize();
    const t = setTimeout(() => slats.current?.classList.remove("shut"), 160);
    document.documentElement.classList.toggle("home-only", path === "/");
    document.documentElement.classList.toggle("fixed-top", ["/menu", "/faq", "/privacy", "/partner"].includes(path));

    const eye = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); eye.unobserve(e.target); } }), { threshold: 0.2 });
    document.querySelectorAll("h1, h2").forEach((h) => h.querySelector(".rise") && eye.observe(h));

    const head = document.querySelector<HTMLElement>(".head")!;
    let last = scrollY, wait = 0;
    const read = () => {
      wait = 0;
      const y = scrollY, probe = 60;
      if (Math.abs(y - last) > 4) { head.classList.toggle("away", y > last && y > 260); last = y; }
      let tone = "light";
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= probe && r.bottom > probe) tone = s.dataset.tone!; });
      head.classList.toggle("ink", tone === "light");
      head.style.setProperty("--brand", String(Math.min(1, Math.max(0, (y - innerHeight * 0.3) / 160))));
    };
    const on = () => { if (!wait) wait = requestAnimationFrame(read); };
    const focus = () => head.classList.remove("away");
    read(); addEventListener("scroll", on, { passive: true }); addEventListener("nuu-tone", on); head.addEventListener("focusin", focus);
    return () => { clearTimeout(t); eye.disconnect(); cancelAnimationFrame(wait); removeEventListener("scroll", on); removeEventListener("nuu-tone", on); head.removeEventListener("focusin", focus); };
  }, [path]);

  return <>
    {/* if the page's code hasn't started after 5 seconds, show everything rather than wait for it */}
    <script dangerouslySetInnerHTML={{ __html: "(function(d){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('js');setTimeout(function(){if(!window.nuuUp)d.classList.remove('js')},5000)})(document.documentElement)" }} />
    <div className="slats" ref={slats} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--i": Math.abs(i - 5.5) - 0.5, "--at": `${(i / 11) * 100}%`, "--from": i % 2 ? 1 : -1, backgroundImage: `url(${poles.src})` } as React.CSSProperties} />)}</div>
  </>;
}
