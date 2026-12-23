"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/** Smooth scrolling, bamboo page transitions, rising headlines and the header's colour. */
export function Flow() {
  const path = usePathname(), router = useRouter();
  const slats = useRef<HTMLDivElement>(null), lenis = useRef<{ scrollTo: (t: number, o?: object) => void; resize: () => void } | null>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false, stop = () => {};
    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]);
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      const l = new Lenis({ lerp: 0.095, anchors: true, prevent: (n: Element) => !!n.closest("dialog, .chat") });
      l.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => l.raf(t * 1000);
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0); lenis.current = l;
      stop = () => { gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
    })();
    let timer = 0;
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      e.preventDefault();
      slats.current!.classList.add("shut");
      clearTimeout(timer);
      timer = window.setTimeout(() => { router.push(u.pathname + u.search + u.hash); timer = window.setTimeout(() => slats.current?.classList.remove("shut"), 4000); }, 820);
    };
    document.addEventListener("click", click, true);
    return () => { gone = true; stop(); clearTimeout(timer); document.removeEventListener("click", click, true); };
  }, [router]);

  useEffect(() => {
    if (!location.hash) lenis.current?.scrollTo(0, { immediate: true, force: true });
    lenis.current?.resize();
    const t = setTimeout(() => slats.current?.classList.remove("shut"), 160);
    document.documentElement.classList.toggle("home-only", path === "/");
    document.documentElement.classList.toggle("fixed-top", path === "/menu");

    const eye = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); eye.unobserve(e.target); } }), { threshold: 0.2 });
    document.querySelectorAll("h1, h2").forEach((h) => h.querySelector(".rise") && eye.observe(h));

    const head = document.querySelector<HTMLElement>(".head")!;
    let last = scrollY, wait = 0;
    const read = () => {
      wait = 0;
      const y = scrollY, probe = 60;
      if (Math.abs(y - last) > 4) { head.classList.toggle("away", y > last && y > 260); last = y; }
      let tone = "dark";
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= probe && r.bottom > probe) tone = s.dataset.tone!; });
      head.classList.toggle("ink", tone === "light");
      head.style.setProperty("--brand", String(Math.min(1, Math.max(0, (y - innerHeight * 0.5) / 200))));
    };
    const on = () => { if (!wait) wait = requestAnimationFrame(read); };
    const focus = () => head.classList.remove("away");
    read(); addEventListener("scroll", on, { passive: true }); addEventListener("nuu-tone", on); head.addEventListener("focusin", focus);
    return () => { clearTimeout(t); eye.disconnect(); cancelAnimationFrame(wait); removeEventListener("scroll", on); removeEventListener("nuu-tone", on); head.removeEventListener("focusin", focus); };
  }, [path]);

  return <>
    <script dangerouslySetInnerHTML={{ __html: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js')" }} />
    <div className="slats" ref={slats} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</div>
  </>;
}
