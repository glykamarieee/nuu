/** The shape between two flared bamboo columns, taken from the logo. */
const unit = (() => {
  const left: [number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, q = 1 - t;
    left.push([3 * q * t * t * 0.3 + t ** 3 * 0.5, q ** 3 + 3 * q * q * t * 0.55 + 3 * q * t * t * 0.28]);
  }
  return [...left, ...left.slice(0, -1).reverse().map(([x, y]) => [1 - x, y] as [number, number])];
})();
/** Arch as a clip-path. Width, height and base line are percentages of the box. */
export const archClip = (w: number, h: number, base = 100) =>
  `polygon(${unit.map(([x, y]) => `${(50 + (x - 0.5) * w).toFixed(2)}% ${(base - (1 - y) * h).toFixed(2)}%`).join(",")})`;

/** Ribs of the two columns beside an arch, in the arch's own 0 to 1 space. */
export const columnRibs = (n = 5) => {
  const c = -0.08, out: string[] = [];
  for (let k = -n; k <= n; k++) {
    const i = k / n, b = c + i * 0.08, t = c + i * (0.5 - c), m = b + 0.6 * (t - b);
    for (const f of [(x: number) => x, (x: number) => 1 - x])
      out.push(`M${f(b).toFixed(3)} 1C${f(b).toFixed(3)} .55 ${f(m).toFixed(3)} .28 ${f(t).toFixed(3)} 0`);
  }
  return out;
};
