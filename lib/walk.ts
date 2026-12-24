/** Frames rendered in Blender by scripts/hall. Change the folder name whenever the frames change. */
export const WALK = { wide: { dir: "/walk/v3/wide", count: 96 }, tall: { dir: "/walk/v3/phone", count: 36 } };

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
