"use client";

import { Icon } from "./Icon";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  labels,
  size = "md",
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  labels: { decrease: string; increase: string; quantity: string };
  size?: "sm" | "md";
}) {
  const btn = size === "sm" ? "size-9" : "size-11";
  return (
    <div
      className="inline-flex items-center rounded-full border-2 border-violet-deep bg-cream-deep"
      role="group"
      aria-label={labels.quantity}
    >
      <button type="button" className={`${btn} grid place-items-center rounded-full disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={labels.decrease}>
        <Icon name="minus" className="size-4" />
      </button>
      <output className={`${size === "sm" ? "w-7 text-base" : "w-10 text-lg"} text-center font-bold tabular-nums`} aria-live="polite">
        {value}
      </output>
      <button type="button" className={`${btn} grid place-items-center rounded-full disabled:opacity-40`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={labels.increase}>
        <Icon name="plus" className="size-4" />
      </button>
    </div>
  );
}
