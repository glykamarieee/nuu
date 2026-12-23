"use client";
import { useEffect } from "react";
import { archClip } from "@/lib/arch";
import { clock } from "@/lib/hours";

/** All scroll scenes for the home page. Without it, the page is complete and still. */
export function HomeMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = () => {}, gone = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
      const mm = gsap.matchMedia();
      const lerp = gsap.utils.interpolate, clamp = gsap.utils.clamp(0, 1);

      mm.add({ wide: "(min-width: 901px)", small: "(max-width: 900px)" }, (ctx) => {
        const { wide } = ctx.conditions as { wide: boolean };

        // 1. the arch opens until you are inside
        const [w0, h0] = wide ? [44, 74] : [96, 77];
        const photo = $(".open .photo"), img = $(".open .photo img"), ribs = $<SVGElement>(".ribs"), word = $(".word"), intro = $(".open .intro"), now = $(".open .now"), inside = $(".open .inside");
        const ease = gsap.parseEase("power2.in");
        const draw = (p: number) => {
          const e = ease(clamp(p / 0.72)), w = lerp(w0, 440, e), h = lerp(h0, 470, e), b = lerp(100, 135, e);
          photo.style.clipPath = e >= 1 ? "none" : archClip(w, h, b);
          photo.style.setProperty("--dim", String(wide ? clamp((p - 0.35) / 0.35) : 1));
          img.style.transform = `scale(${lerp(1.12, 1, clamp(p))})`;
          ribs.style.transform = `translateY(${b - 100}svh) scale(${w / w0}, ${h / h0})`;
          ribs.style.opacity = String(1 - clamp((p - 0.35) / 0.3));
          const f = clamp(p / 0.4);
          word.style.transform = `translateY(${-f * 30}vh)`; word.style.opacity = String(1 - clamp((p - 0.12) / 0.3));
          const g = 1 - clamp(p / 0.2);
          for (const el of [intro, now]) { el.style.opacity = String(g); el.style.visibility = g ? "visible" : "hidden"; }
          const i = clamp((p - 0.66) / 0.2);
          inside.style.opacity = String(i); inside.style.transform = `translateY(${(1 - i) * 50}px)`;
        };
        draw(0);
        ScrollTrigger.create({ trigger: ".open", start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => draw(s.progress), onRefresh: (s) => draw(s.progress) });

        // the columns lean a little toward the cursor
        let off = () => {};
        if (wide && matchMedia("(pointer: fine)").matches) {
          const sway = gsap.quickTo(".open .sway", "skewX", { duration: 1.2, ease: "power3.out" });
          const move = (e: PointerEvent) => sway((e.clientX / innerWidth - 0.5) * -3);
          const stage = $(".stage"); stage.addEventListener("pointermove", move); off = () => stage.removeEventListener("pointermove", move);
        }

        // 2. bamboo draws itself, photos drift
        gsap.fromTo(".drawn", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".space", start: "top 80%", end: "center center", scrub: true } });
        gsap.fromTo(".space .a", { y: 90 }, { y: -60, ease: "none", scrollTrigger: { trigger: ".space", start: "top bottom", end: "bottom top", scrub: true } });

        // 4. matcha
        gsap.fromTo(".matcha .pic", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".matcha", start: "top bottom", end: "bottom top", scrub: true } });

        // 6. morning to midnight
        const sky = $(".day .sky"), sun = $(".day .sun"), time = $(".day .time"), msg = $(".day .msg"), li = [...document.querySelectorAll(".day li")];
        const colors = gsap.utils.interpolate(["#f0e2cb", "#ecc27e", "#e0ad66", "#87461f", "#2d190d", "#2d190d"]);
        const moon = gsap.utils.interpolate("#87461f", "#a9672f");
        const says = ["Doors open. First coffee of the day.", "Open all day.", "30% off all pastries, every weekday until 10PM.", "Still time for one more.", "Last orders are in. Finish slowly.", "Good night. See you at 8."];
        const tick = (p: number) => {
          const m = p < 0.55 ? 480 + (p / 0.55) * 780 : p < 0.78 ? 1260 + ((p - 0.55) / 0.23) * 60 : 1320 + ((p - 0.78) / 0.22) * 120;
          const t = Math.min(1440, Math.round(m / 15) * 15), d = (m - 480) / 960;
          time.textContent = clock(t);
          msg.textContent = says[t < 600 ? 0 : t < 1260 ? 1 : t < 1320 ? 2 : t < 1380 ? 3 : t < 1440 ? 4 : 5];
          const on = t < 600 ? 0 : t < 1260 ? -1 : t < 1320 ? 1 : t < 1380 ? -1 : t < 1440 ? 2 : 3;
          li.forEach((l, i) => l.classList.toggle("on", i === on));
          sky.style.backgroundColor = colors(d);
          const night = d > 0.5;
          sky.style.color = night ? "#f0e2cb" : "#2d190d";
          sun.style.backgroundColor = night ? moon(clamp((d - 0.62) / 0.2)) : "#fff8ea";
          const a = Math.PI * (night ? (d - 0.5) * 2 : d * 2);
          sun.style.transform = `translate(${lerp(wide ? 46 : 30, wide ? 82 : 64, night ? (d - 0.5) * 2 : d * 2)}vw, ${78 - Math.sin(Math.min(a, Math.PI * (night ? 0.62 : 1))) * 66}svh)`;
        };
        tick(0);
        ScrollTrigger.create({ trigger: ".day", start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => tick(s.progress), onRefresh: (s) => tick(s.progress) });
        return () => off();
      });

      // 3. on larger screens the counter moves sideways. Phones swipe it.
      mm.add("(min-width: 901px) and (pointer: fine)", () => {
        const sec = $(".counter"), track = $(".track");
        sec.classList.add("rail");
        const dist = () => Math.max(0, track.scrollWidth - innerWidth);
        const size = () => sec.style.setProperty("--rail", `${dist() + innerHeight}px`);
        size(); ScrollTrigger.addEventListener("refreshInit", size);
        gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } });
        ScrollTrigger.sort(); ScrollTrigger.refresh();
        return () => { sec.classList.remove("rail"); ScrollTrigger.removeEventListener("refreshInit", size); };
      });
      stop = () => mm.revert();
    })();
    return () => { gone = true; stop(); };
  }, []);
  return null;
}
