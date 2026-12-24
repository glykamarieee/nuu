// Small stand-ins for things older phones don't have. Each one only loads where it's missing.
type Any = any; // eslint-disable-line
const at = function (this: ArrayLike<unknown>, n: number) { const i = Math.trunc(n) || 0; return this[i < 0 ? this.length + i : i]; };
for (const P of [Array.prototype, String.prototype, Object.getPrototypeOf(Int8Array.prototype)] as Any[]) if (!P.at) Object.defineProperty(P, "at", { value: at, writable: true, configurable: true });
if (!Object.hasOwn) Object.defineProperty(Object, "hasOwn", { value: (o: object, k: PropertyKey) => Object.prototype.hasOwnProperty.call(o, k), writable: true, configurable: true });
if (typeof window !== "undefined") {
  const w = window as Any;
  // pop-up panels: iOS before 15.4 has no <dialog>
  if (!w.HTMLDialogElement) {
    Object.defineProperty(HTMLElement.prototype, "open", { configurable: true, get(this: HTMLElement) { return this.hasAttribute("open"); }, set(this: HTMLElement, v: boolean) { this.toggleAttribute("open", !!v); } });
    w.HTMLElement.prototype.showModal = function (this: HTMLElement) { this.setAttribute("open", ""); this.classList.add("no-dialog"); document.documentElement.style.overflow = "hidden"; };
    w.HTMLElement.prototype.close = function (this: HTMLElement) { if (!this.hasAttribute("open")) return; this.removeAttribute("open"); document.documentElement.style.overflow = ""; this.dispatchEvent(new Event("close")); };
  }
  if (!w.requestIdleCallback) w.requestIdleCallback = (f: Any) => setTimeout(() => f({ didTimeout: false, timeRemaining: () => 8 }), 1);
  if (!w.structuredClone) w.structuredClone = (v: unknown) => JSON.parse(JSON.stringify(v));
}
export {};
