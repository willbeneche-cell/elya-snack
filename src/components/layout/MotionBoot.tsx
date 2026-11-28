"use client";

import { useEffect } from "react";
import { startMotion } from "@/lib/motion";

/** Attaches the scroll reveals, card tilt and parallax once for the whole site. */
export function MotionBoot() {
  useEffect(() => startMotion(), []);
  return null;
}
