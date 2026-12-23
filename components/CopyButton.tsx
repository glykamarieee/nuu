"use client";
import { useState } from "react";
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [t, setT] = useState(label);
  return <button type="button" className="link min-h-11" onClick={async () => {
    try { await navigator.clipboard.writeText(text); setT("Copied"); } catch { setT("Couldn't copy"); }
    setTimeout(() => setT(label), 2000);
  }}><span aria-live="polite">{t}</span></button>;
}
