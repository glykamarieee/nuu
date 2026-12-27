/** Frames rendered in Blender by scripts/hall. Change the folder name whenever the frames change. */
export type Set = { dir: string; count: number; thin: number };
export const WALK: Record<"wide" | "light" | "tall", Set> = { wide: { dir: "/walk/v5/wide", count: 96, thin: 0 }, light: { dir: "/walk/v5/light", count: 96, thin: 56 }, tall: { dir: "/walk/v5/phone", count: 72, thin: 44 } };
/** Lighter walks skip every other frame up to `thin`, where little moves, and keep every one near the table. */
export const inSet = (i: number, { thin }: Set) => i >= thin || i % 2 === 0;

/** Older computers: few processor cores or little memory. They get smaller, fewer pictures and the browser's own scrolling. */
export function weak(n: { hardwareConcurrency?: number; deviceMemory?: number }) {
  return (n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 4;
}

/** Load order: the whole walk roughly first, then the frames in between. */
export function loadOrder(count: number) {
  const seen = new Set<number>([0, count - 1]);
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < count; i += step) seen.add(i);
  return [...seen];
}

/** The closest frame at or before `at`, and the closest after it, that have arrived. */
export function around(at: number, has: (i: number) => boolean, count: number): [number, number] {
  let a = Math.floor(at), b = a + 1;
  while (a >= 0 && !has(a)) a--;
  while (b < count && !has(b)) b++;
  return [a, b < count ? b : -1];
}
