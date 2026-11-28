import type { CSSProperties } from "react";

/** Deterministic pseudo-random numbers so server and client render the same shapes. */
function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** One diagonal brush stroke with ragged edges, like the stripes on the packs. */
function strokePath(x: number, width: number, seed: number, height = 1000): string {
  const r = rand(seed);
  const steps = 14;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const y = (height * i) / steps;
    const jitterL = (r() - 0.5) * width * 0.35;
    const jitterR = (r() - 0.5) * width * 0.35;
    const taper = i === 0 || i === steps ? width * 0.25 : 0;
    left.push(`${(x + jitterL + taper).toFixed(1)},${y.toFixed(1)}`);
    right.unshift(`${(x + width + jitterR - taper).toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${left.join(" L")} L${right.join(" L")} Z`;
}

/**
 * Brush stripes background. Fills its positioned parent.
 * `color` is the stripe colour; the parent's background shows between stripes.
 */
export function BrushStripes({
  color = "rgba(255,255,255,0.12)",
  count = 7,
  angle = -32,
  seed = 7,
  className = "",
  reveal = false,
}: {
  color?: string;
  count?: number;
  angle?: number;
  seed?: number;
  className?: string;
  /** Paint the stripes in, left to right, when the section scrolls into view. */
  reveal?: boolean;
}) {
  const r = rand(seed);
  const stripes = Array.from({ length: count }, (_, i) => {
    const slot = 1600 / count;
    const width = slot * (0.25 + r() * 0.35);
    const x = -300 + i * slot + r() * slot * 0.3;
    return strokePath(x, width, seed * 31 + i * 7);
  });
  return (
    <svg
      aria-hidden="true"
      data-reveal={reveal ? "wipe" : undefined}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      viewBox="0 0 1000 1000"
      preserveAspectRatio="xMidYMid slice"
    >
      <g transform={`rotate(${angle} 500 500)`} fill={color}>
        {stripes.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** Four-point sparkle used all over the packs. */
export function Sparkle({ className = "", style, color = "currentColor" }: { className?: string; style?: CSSProperties; color?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} style={style}>
      <path d="M12 0c.9 6.2 5.8 11.1 12 12-6.2.9-11.1 5.8-12 12-.9-6.2-5.8-11.1-12-12C6.2 11.1 11.1 6.2 12 0Z" fill={color} />
    </svg>
  );
}

/** Hand-drawn crown that sits above the logo on every pack. */
export function Crown({ className = "", fill = "#9110DD", stroke = "#35016D" }: { className?: string; fill?: string; stroke?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 48" className={className}>
      <path
        d="M6 40 L4 14 L19 26 L31 6 L43 25 L59 12 L56 40 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M8 34 Q31 30 55 34" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      {[
        [4, 12],
        [31, 4],
        [59, 10],
      ].map(([cx, cy]) => (
        <circle key={`${cx}`} cx={cx} cy={cy} r="3.6" fill={fill} stroke={stroke} strokeWidth="2.5" />
      ))}
    </svg>
  );
}

/** Round flavour sticker, bottom-right on every pack ("Fruity Flavour"). */
export function FlavourSticker({
  text,
  bg = "#FFD23F",
  ink = "#35016D",
  className = "",
}: {
  text: string;
  bg?: string;
  ink?: string;
  className?: string;
}) {
  const [first, ...rest] = text.split(" ");
  return (
    <span
      className={`inline-grid aspect-square place-items-center rounded-full border-[3px] text-center font-script leading-[0.95] ${className}`}
      style={{ background: bg, color: ink, borderColor: ink, rotate: "-10deg" }}
    >
      <span className="px-2">
        {first}
        <br />
        {rest.join(" ")}
      </span>
    </span>
  );
}

/** Crimped seal edge between sections (the zigzag of a heat-sealed bag). */
export function SealEdge({ color, flip = false, className = "" }: { color: string; flip?: boolean; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`seal-edge w-full ${className}`}
      style={{ ["--seal-color" as string]: color, transform: flip ? "scaleY(-1)" : undefined }}
    />
  );
}
