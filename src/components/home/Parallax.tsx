"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Sets --px / --py (-1..1) from the pointer position so children can drift
 * by depth. Disabled for touch screens and reduced motion.
 */
export function Parallax({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || still) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} className={className} style={{ ["--px" as string]: 0, ["--py" as string]: 0 }}>
      {children}
    </div>
  );
}

/** A layer that moves with the pointer; depth in pixels. */
export function Depth({ depth, children, className = "" }: { depth: number; children: ReactNode; className?: string }) {
  return (
    <div
      className={`transition-transform duration-300 ease-out ${className}`}
      style={{ transform: `translate3d(calc(var(--px) * ${depth}px), calc(var(--py) * ${depth}px), 0)` }}
    >
      {children}
    </div>
  );
}
