"use client";

/**
 * One-shot visual effects (sparkle bursts, bumps). Pure DOM + Web Animations:
 * nothing stays on the page once an effect ends, and nothing runs when the
 * visitor asked the system to reduce motion.
 */

export function prefersReducedMotion(): boolean {
  return typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const SPARK = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 0c.9 6.2 5.8 11.1 12 12-6.2.9-11.1 5.8-12 12-.9-6.2-5.8-11.1-12-12C6.2 11.1 11.1 6.2 12 0Z" fill="currentColor"/></svg>';
const HEART = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 21s-7.5-4.6-9.6-9.3C.8 8 3 4 6.8 4c2.2 0 3.7 1.2 5.2 3 1.5-1.8 3-3 5.2-3C21 4 23.2 8 21.6 11.7 19.5 16.4 12 21 12 21Z" fill="currentColor"/></svg>';

export type BurstShape = "spark" | "heart" | "dot";

export const BRAND_COLORS = ["#E5FC2B", "#FC1E9A", "#9110DD", "#FE730E", "#0294FD", "#FFD23F"];

/** Small pieces fly out of an element and fade. */
export function burst(
  origin: Element | null,
  { count = 10, colors = BRAND_COLORS, shapes = ["spark", "dot"] as BurstShape[], spread = 70, size = 14, duration = 700 } = {},
) {
  if (!origin || prefersReducedMotion()) return;
  const r = origin.getBoundingClientRect();
  if (r.width === 0) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, { position: "fixed", left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, width: "0", height: "0", zIndex: "85", pointerEvents: "none" });
  document.body.appendChild(layer);
  let left = count;
  for (let i = 0; i < count; i++) {
    const shape = shapes[i % shapes.length]!;
    const piece = document.createElement("span");
    const s = size * (0.6 + Math.random() * 0.7);
    Object.assign(piece.style, {
      position: "absolute",
      left: `${-s / 2}px`,
      top: `${-s / 2}px`,
      width: `${s}px`,
      height: `${s}px`,
      color: colors[i % colors.length]!,
      borderRadius: shape === "dot" ? "999px" : "0",
      background: shape === "dot" ? "currentColor" : "transparent",
    });
    if (shape !== "dot") piece.innerHTML = shape === "heart" ? HEART : SPARK;
    layer.appendChild(piece);
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.6;
    const d = spread * (0.55 + Math.random() * 0.6);
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d - spread * 0.25;
    const spin = (Math.random() - 0.5) * 300;
    piece
      .animate(
        [
          { transform: "translate(0,0) scale(0.2) rotate(0deg)", opacity: 1 },
          { transform: `translate(${x * 0.8}px, ${y * 0.8}px) scale(1) rotate(${spin * 0.6}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${x}px, ${y + spread * 0.35}px) scale(0.4) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: duration * (0.8 + Math.random() * 0.4), easing: "cubic-bezier(.2,.7,.3,1)" },
      )
      .finished.catch(() => undefined)
      .finally(() => {
        left -= 1;
        if (left === 0) layer.remove();
      });
  }
}

/** Restarts a CSS animation class on an element. */
export function bump(el: Element | null, className = "fx-bump") {
  if (!el) return;
  el.classList.remove(className);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(className);
}
