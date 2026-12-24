/** Calls draw(0 to 1) as a tall section scrolls past, eased, and only while it is on screen. */
export function scene(el: HTMLElement, draw: (p: number) => void, ease = 0.14) {
  let raf = 0, p = -1, seen = false;
  const frame = () => {
    raf = seen ? requestAnimationFrame(frame) : 0;
    const r = el.getBoundingClientRect(), goal = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    if (goal === p) return;
    p = p < 0 || Math.abs(goal - p) < 0.0004 ? goal : p + (goal - p) * ease;
    draw(p);
  };
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(frame); });
  eye.observe(el);
  return () => { seen = false; eye.disconnect(); cancelAnimationFrame(raf); };
}
/** 0 before a, 1 after b, smooth in between. */
export const ramp = (p: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const phone = () => innerWidth < 761;
/** Phones scroll normally: only the walkthrough is held in place there. */
export const flat = () => still() || phone();
