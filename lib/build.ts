/** Pictures of the hall raising itself, made by scripts/hall/build.sh. Phones get the tall set. */
export const BUILD = { wide: Array.from({ length: 37 }, (_, i) => i), tall: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 35, 36] };
export const buildSrc = (set: keyof typeof BUILD, n: number) => `/build/v1/${set}/${String(n).padStart(2, "0")}.webp`;
