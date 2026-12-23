import { columnRibs } from "@/lib/arch";

/** Two bamboo columns, simplified from the logo. */
export function Mark() {
  const d: string[] = [];
  for (const c of [27, 81]) for (let i = -4; i <= 4; i++) d.push(`M${c + i} 58C${c + i} 34 ${c + i * 3} 14 ${c + i * 6.2} 2`);
  return <svg className="mark" viewBox="0 0 108 60" aria-hidden="true">{d.map((p) => <path key={p} d={p} />)}</svg>;
}
/** One column, used for small icons and large backdrops. */
export function Column({ className }: { className?: string }) {
  const d: string[] = [];
  for (let i = -7; i <= 7; i++) d.push(`M${50 + i * 0.9} 100C${50 + i * 0.9} 58 ${50 + i * 3} 26 ${50 + i * 7} 0`);
  return <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    {d.map((p) => <path key={p} d={p} pathLength={1} fill="none" stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" />)}</svg>;
}
export function Ribs() {
  return <svg className="ribs" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">{columnRibs().map((p) => <path key={p} d={p} />)}</svg>;
}
/** Ribs filling the corners around an arched photo, so neighbours form whole columns. */
export function BayRibs() {
  const d: string[] = [];
  for (let i = 0; i <= 7; i++) for (const s of [0, 1]) {
    const f = (x: number) => (s ? 100 - x : x).toFixed(1), t = i / 7;
    d.push(`M${f(8 * t)} 125C${f(8 * t)} 70 ${f(20 * t)} 35 ${f(50 * t)} 0`);
  }
  return <svg viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true">
    <path d={d.join("")} fill="none" stroke="currentColor" strokeWidth={1.6} vectorEffect="non-scaling-stroke" /></svg>;
}
export function Leaf() {
  let d = "";
  for (let i = 0; i < 15; i++) {
    const x = 40 + i * 34, y = 300 - i * 13 - i * i * 0.35, l = 150 - Math.abs(i - 6) * 9;
    for (const s of [-1, 1]) d += `M${x} ${y}q${l * 0.5} ${s * l * 0.25 - 12} ${l * 0.75} ${s * l * 0.95}q${-l * 0.55} ${-s * l * 0.4} ${-l * 0.75} ${-s * l * 0.95}z`;
  }
  return <svg className="leaf" viewBox="0 0 640 460" aria-hidden="true"><path d={d} fill="currentColor" /></svg>;
}
/** Uneven palm thatch hanging from the section above. */
export function Thatch({ color }: { color: string }) {
  return <svg className="thatch" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true" style={{ color }}><use href="#thatch" /></svg>;
}
export function Shapes() {
  let d = "";
  for (let i = 0; i < 170; i++) {
    const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, x = i * 8.6, len = 22 + r * 44, lean = (r - 0.5) * 12;
    d += `M${x.toFixed(0)} 0h13L${(x + 7 + lean).toFixed(0)} ${len.toFixed(0)}z`;
  }
  return <svg width="0" height="0" className="absolute" aria-hidden="true">
    <clipPath id="arch" clipPathUnits="objectBoundingBox"><path d="M.08 1C.08 .56 .2 .28 .5 0C.8 .28 .92 .56 .92 1Z" /></clipPath>
    <symbol id="thatch" viewBox="0 0 1440 70" preserveAspectRatio="none"><path d={d + "M0 0h1440v14H0z"} fill="currentColor" /></symbol>
  </svg>;
}
