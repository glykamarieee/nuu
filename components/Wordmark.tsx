import { WORDMARK, WORDMARK_BOX } from "@/lib/wordmark-path";
/** The NÚU lettering from the logo. */
export function Wordmark({ className }: { className?: string }) {
  return <svg className={className} viewBox={WORDMARK_BOX} aria-hidden="true"><path d={WORDMARK} fill="currentColor" /></svg>;
}
