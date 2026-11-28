"use client";

import { prefersReducedMotion } from "./fx";

/**
 * Page-wide motion, attached once:
 *  - [data-reveal]   elements appear when they scroll into view (batched stagger)
 *  - [data-tilt]     cards lean toward the pointer (mouse / trackpad only)
 *  - [data-parallax] decorations drift slightly with scroll (desktop only)
 * Everything is driven by CSS variables and the individual translate/scale
 * properties, so existing transforms (slanted titles, rotated stickers) stay intact.
 */
export function startMotion(): () => void {
  const root = document.documentElement;
  const cleanups: (() => void)[] = [];

  // Header gets its hard shadow once the page has scrolled (not motion: always on).
  const onScrollState = () => root.classList.toggle("scrolled", window.scrollY > 8);
  onScrollState();
  window.addEventListener("scroll", onScrollState, { passive: true });
  cleanups.push(() => window.removeEventListener("scroll", onScrollState));
  if (prefersReducedMotion()) return () => cleanups.forEach((fn) => fn());

  // ---------- reveal on scroll ----------
  const STAGGER = 70;
  const MAX_STAGGER = 6;
  // A clipped element has no visible area to intersect, so "wipe" reveals
  // are watched through their parent.
  const targets = new Map<Element, HTMLElement>();
  const io = new IntersectionObserver(
    (entries) => {
      let n = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = targets.get(entry.target) ?? (entry.target as HTMLElement);
        io.unobserve(entry.target);
        targets.delete(entry.target);
        // A delay written in the markup wins over the automatic stagger.
        if (!el.style.getPropertyValue("--reveal-delay")) el.style.setProperty("--reveal-delay", `${Math.min(n, MAX_STAGGER) * STAGGER}ms`);
        el.dataset.shown = "";
        n += 1;
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
  );

  // Tracked per start, never written into the DOM: React may run this effect
  // twice (StrictMode in `next dev`), and the second run must see every element.
  const seen = new WeakSet<Element>();
  const scan = (initial: boolean) => {
    const vh = window.innerHeight;
    document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-shown])").forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (initial) {
        // Already on screen at first paint: show it as is, no flash.
        const r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          el.dataset.shown = "";
          return;
        }
      }
      const proxy = el.dataset.reveal === "wipe" && el.parentElement ? el.parentElement : el;
      targets.set(proxy, el);
      io.observe(proxy);
    });
  };
  scan(true);
  root.classList.add("reveal-on");

  let scheduled = false;
  const mo = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      scan(false);
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });

  // Fast scrolls and anchor jumps (#section links) can carry an element past the
  // viewport without it ever intersecting: anything already above the screen is shown.
  let passRaf = 0;
  const catchUp = () => {
    passRaf = 0;
    const passed: [Element, HTMLElement][] = [];
    targets.forEach((el, proxy) => {
      if (proxy.getBoundingClientRect().bottom < 0) passed.push([proxy, el]);
    });
    for (const [proxy, el] of passed) {
      io.unobserve(proxy);
      targets.delete(proxy);
      el.dataset.shown = "";
    }
  };
  const onPass = () => {
    if (!passRaf && targets.size) passRaf = requestAnimationFrame(catchUp);
  };
  window.addEventListener("scroll", onPass, { passive: true });
  cleanups.push(() => window.removeEventListener("scroll", onPass));
  cleanups.push(() => {
    io.disconnect();
    mo.disconnect();
    root.classList.remove("reveal-on");
  });

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------- tilt ----------
  if (finePointer) {
    let active: HTMLElement | null = null;
    let raf = 0;
    let px = 0;
    let py = 0;
    const reset = (el: HTMLElement) => {
      delete el.dataset.tilting;
      el.style.removeProperty("--tx");
      el.style.removeProperty("--ty");
    };
    const apply = () => {
      raf = 0;
      if (!active) return;
      const r = active.getBoundingClientRect();
      const x = Math.max(-0.5, Math.min(0.5, (px - r.left) / r.width - 0.5));
      const y = Math.max(-0.5, Math.min(0.5, (py - r.top) / r.height - 0.5));
      active.style.setProperty("--tx", x.toFixed(3));
      active.style.setProperty("--ty", y.toFixed(3));
      active.dataset.tilting = "";
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (el !== active) {
        if (active) reset(active);
        active = el;
      }
      if (!active) return;
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      if (active) reset(active);
      active = null;
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    cleanups.push(() => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      cancelAnimationFrame(raf);
    });
  }

  // ---------- parallax ----------
  if (finePointer && window.innerWidth >= 900) {
    const visible = new Set<HTMLElement>();
    const pio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) visible.add(el);
        else visible.delete(el);
      }
      tick();
    });
    const pseen = new WeakSet<Element>();
    const watchParallax = () =>
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        if (pseen.has(el)) return;
        pseen.add(el);
        pio.observe(el);
      });
    watchParallax();
    const pmo = new MutationObserver(() => requestAnimationFrame(watchParallax));
    pmo.observe(document.body, { childList: true, subtree: true });
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      visible.forEach((el) => {
        const speed = Number(el.dataset.parallax) || 0.1;
        const r = el.getBoundingClientRect();
        const offset = (r.top + r.height / 2 - mid) * -speed;
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      });
    };
    function tick() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", tick, { passive: true });
    cleanups.push(() => {
      pio.disconnect();
      pmo.disconnect();
      window.removeEventListener("scroll", tick);
      cancelAnimationFrame(raf);
    });
  }

  return () => cleanups.forEach((fn) => fn());
}
