"use client";
import { useEffect } from "react";
import { archClip } from "@/lib/arch";
import { clock } from "@/lib/hours";

/** Scroll scenes for the home page. Without it, the page is complete and still. */
export function HomeMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = () => {}, gone = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
      const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
      const lerp = gsap.utils.interpolate, clamp = gsap.utils.clamp(0, 1);
      const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
      const smooth = gsap.parseEase("power2.inOut");
      const scene = (sel: string, draw: (p: number) => void) => {
        draw(0);
        ScrollTrigger.create({ trigger: sel, start: "top top", end: "bottom bottom", onUpdate: (s) => draw(s.progress), onRefresh: (s) => draw(s.progress) });
      };
      const mm = gsap.matchMedia();
      mm.add({ wide: "(min-width: 761px)", small: "(max-width: 760px)" }, (ctx) => {
        const { wide } = ctx.conditions as { wide: boolean };
        const fan = $(".fan"), bays = all(".bay");
        fan.classList.add("live");

        // 1. walk: the sign passes overhead, words come toward you
        const sign = $(".walk .sign"), sub = $(".walk .sub"), beats = all(".beat"), walk = $(".walk .stage");
        scene(".walk", (p) => {
          const a = span(p, 0, 0.2);
          sign.style.transform = `scale(${1 + a * a * 1.5}) translateY(${-a * a * 16}vh)`; sign.style.opacity = String(1 - span(p, 0.07, 0.19));
          sub.style.opacity = String(1 - span(p, 0.01, 0.07)); sub.style.visibility = p > 0.07 ? "hidden" : "visible";
          beats.forEach((b, i) => {
            const s = 0.2 + i * 0.27, t = span(p, s, s + 0.27);
            b.style.opacity = String(span(t, 0, 0.28) * (1 - span(t, 0.7, 1))); b.style.transform = `scale(${lerp(0.66, 1.42, t)})`;
          });
          walk.style.setProperty("--shade", String(1 - span(p, 0.68, 0.86)));
        });

        // 2. the arch opens onto the real room
        const photo = $(".real .photo"), img = $(".real .photo img"), ribs = $<SVGElement>(".real .ribs"), line = $(".real .line"), real = $(".real .stage"), realSec = $(".real");
        const [w0, h0] = wide ? [44, 62] : [88, 62];
        scene(".real", (p) => {
          const e = gsap.parseEase("power2.in")(span(p, 0.06, 0.74)), w = lerp(w0, 440, e), h = lerp(h0, 470, e), b = lerp(100, 135, e);
          photo.style.clipPath = e >= 1 ? "none" : archClip(w, h, b); img.style.transform = `scale(${lerp(1.16, 1, p)})`;
          ribs.style.transform = `translateY(${b - 100}svh) scale(${w / w0}, ${h / h0})`; ribs.style.opacity = String(1 - span(p, 0.4, 0.66));
          line.style.transform = `translateY(${-span(p, 0.05, 0.5) * 44}vh)`; line.style.opacity = String(1 - span(p, 0.2, 0.42));
          real.style.setProperty("--dim", String(span(p, 0.55, 0.8))); real.style.setProperty("--cap", String(span(p, 0.74, 0.9)));
          const tone = p > 0.5 ? "dark" : "light"; if (realSec.dataset.tone !== tone) { realSec.dataset.tone = tone; dispatchEvent(new Event("nuu-tone")); }
        });

        // 3. words
        gsap.fromTo(".words .w", { opacity: 0.42 }, { opacity: 1, stagger: 0.1, duration: 0.3, ease: "none", scrollTrigger: { trigger: ".words", start: "top 62%", end: "bottom 78%", scrub: 0.4 } });

        // 4. the fan turns, settling on each pastry
        let step = 0, near = -1;
        const measure = () => { const w = bays[0].offsetWidth, r = Math.max(innerHeight * 1.9, w * 3.6); step = ((2 * Math.asin(w / 2 / (r - w * 0.02)) * 180) / Math.PI) * 1.02; fan.style.setProperty("--r", `${r}px`); };
        const turn = (p: number) => {
          const x = span(p, 0.03, 0.97) * (bays.length - 1), i = Math.floor(x), f = x - i, at = i + smooth(span(f, 0.22, 0.78));
          bays.forEach((b, k) => {
            const d = k - at; b.style.transform = `rotate(${d * step}deg)`; b.style.visibility = Math.abs(d) > 5 ? "hidden" : "visible";
            b.style.setProperty("--near", String(1 - span(Math.abs(d), 0.12, 0.5)));
          });
          near = at;
        };
        measure(); scene(".fan", turn);
        ScrollTrigger.addEventListener("refreshInit", measure);

        // 5. slats open onto matcha
        const pic = $(".matcha .pic"), mimg = $(".matcha .pic img"), mtext = $(".matcha .text"), N = wide ? 11 : 6;
        scene(".matcha", (p) => {
          const pts: string[] = [];
          for (let i = 0; i < N; i++) {
            const o = smooth(span(p, 0.02 + Math.abs(i - (N - 1) / 2) * 0.02, 0.5 + Math.abs(i - (N - 1) / 2) * 0.02)), c = ((i + 0.5) / N) * 100, h = (o * 51) / N, top = (1 - o) * (i % 2 ? 30 : 12), bot = 100 - (1 - o) * (i % 2 ? 8 : 26);
            pts.push(`${c - h}% 100%`, `${c - h}% ${top}%`, `${c + h}% ${top}%`, `${c + h}% ${bot}%`, `${c - h}% ${bot}%`, `${c - h}% 100%`);
          }
          pic.style.clipPath = p > 0.62 ? "none" : `polygon(0% 100%, ${pts.join(",")}, 100% 100%)`;
          mimg.style.transform = `scale(${lerp(1.3, 1.02, p)})`;
          mtext.style.opacity = String(span(p, 0.5, 0.66)); mtext.style.transform = `translateY(${(1 - span(p, 0.5, 0.72)) * 70}px)`;
        });

        // 6. each plate settles back as the next arrives
        all(".dish").forEach((d, i, list) => {
          gsap.fromTo(d.querySelector("img"), { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: d, start: "top bottom", end: "top top", scrub: true } });
          if (i < list.length - 1) gsap.to(d, { scale: 0.9, "--out": 0.75, ease: "none", scrollTrigger: { trigger: list[i + 1], start: "top bottom", end: "top top", scrub: true } });
        });

        // 7. morning to midnight
        const time = $(".day .time"), msg = $(".day .msg"), grade = $(".day .grade"), glow = $(".day .glow"), dimg = $(".day .pic img"), day = $(".day .stage"), li = all(".day li");
        const tint = gsap.utils.interpolate(["#fff3df", "#ffffff", "#ffe6bd", "#e39a5c", "#a8694a", "#845140", "#6b4236"]);
        const says = ["Doors open. First coffee of the day.", "Pull up a chair.", "30% off all pastries, every weekday until 10PM.", "Still time for one more.", "Last orders are in. Finish slowly.", "Good night. See you at 8."];
        scene(".day", (p) => {
          const m = p < 0.55 ? 480 + (p / 0.55) * 780 : p < 0.78 ? 1260 + ((p - 0.55) / 0.23) * 60 : 1320 + ((p - 0.78) / 0.2) * 120;
          const t = Math.min(1440, Math.round(m / 15) * 15), d = clamp((m - 480) / 960);
          const s = t < 600 ? 0 : t < 1260 ? 1 : t < 1320 ? 2 : t < 1380 ? 3 : t < 1440 ? 4 : 5;
          if (time.textContent !== clock(t)) time.textContent = clock(t);
          if (msg.textContent !== says[s]) { msg.textContent = says[s]; gsap.fromTo(msg, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, overwrite: true }); }
          const on = [0, -1, 1, -1, 2, 3][s]; li.forEach((l, i) => l.classList.toggle("on", i === on));
          grade.style.backgroundColor = tint(d); glow.style.opacity = String(span(d, 0.55, 0.85)); day.style.setProperty("--p", String(d)); dimg.style.transform = `scale(${lerp(1.02, 1.2, p)})`;
        });

        gsap.fromTo(".foot .big svg", { yPercent: 60 }, { yPercent: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".foot", start: "top 70%", end: "bottom bottom", scrub: 0.6 } });
        ScrollTrigger.sort(); ScrollTrigger.refresh();
        return () => { fan.classList.remove("live"); bays.forEach((b) => b.removeAttribute("style")); ScrollTrigger.removeEventListener("refreshInit", measure); void near; };
      });
      stop = () => mm.revert();
    })();
    return () => { gone = true; stop(); };
  }, []);
  return null;
}
