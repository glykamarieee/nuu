/** Splits a line into words that rise into view one after another. */
export function Rise({ children }: { children: string }) {
  return <>{children.split(" ").map((w, i) => <span key={i}><span className="rise" style={{ "--w": i } as React.CSSProperties}><span>{w}</span></span>{" "}</span>)}</>;
}
