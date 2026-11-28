"use client";

export type Capability = { webgl: boolean; lite: boolean; reducedMotion: boolean };

/**
 * Decides whether the 3D scenes run, and in which quality.
 * lite = touch screens, small screens, low memory or few CPU cores.
 */
export function detectCapability(): Capability {
  if (typeof window === "undefined") return { webgl: false, lite: true, reducedMotion: true };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let webgl = false;
  try {
    const canvas = document.createElement("canvas");
    webgl = !!canvas.getContext("webgl2");
  } catch {
    webgl = false;
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const saveData = nav.connection?.saveData === true;
  const lite =
    window.matchMedia("(pointer: coarse)").matches ||
    window.innerWidth < 900 ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) ||
    (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4);
  return { webgl: webgl && !saveData, lite, reducedMotion };
}
