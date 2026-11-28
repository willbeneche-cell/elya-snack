import type { Localized } from "@/i18n/config";
import { isProductSlug, productsBySlug, type ProductSlug } from "@/content/products";

/**
 * ELYA BOX: 4, 8 or 12 pouches with a growing discount.
 * A box is an ordered list of slots (one pouch per slot).
 */

export const boxSizes = ["mini", "classic", "mega"] as const;
export type BoxSize = (typeof boxSizes)[number];

export const BOX: Record<BoxSize, { slots: number; discountPct: number; label: string }> = {
  mini: { slots: 4, discountPct: 5, label: "Mini" },
  classic: { slots: 8, discountPct: 10, label: "Classic" },
  mega: { slots: 12, discountPct: 15, label: "Mega" },
};

export type BoxSlots = ProductSlug[];

export function isBoxSize(v: unknown): v is BoxSize {
  return typeof v === "string" && (boxSizes as readonly string[]).includes(v);
}

export function addToBox(slots: readonly ProductSlug[], slug: ProductSlug, size: BoxSize): BoxSlots {
  return slots.length >= BOX[size].slots ? [...slots] : [...slots, slug];
}

/** Removes the last pouch of this product. */
export function removeFromBox(slots: readonly ProductSlug[], slug: ProductSlug): BoxSlots {
  const i = slots.lastIndexOf(slug);
  return i === -1 ? [...slots] : [...slots.slice(0, i), ...slots.slice(i + 1)];
}

/** Moving to a smaller box keeps the first pouches. */
export function resizeBox(slots: readonly ProductSlug[], size: BoxSize): BoxSlots {
  return slots.slice(0, BOX[size].slots);
}

export function boxCounts(slots: readonly ProductSlug[]): Partial<Record<ProductSlug, number>> {
  const out: Partial<Record<ProductSlug, number>> = {};
  for (const s of slots) out[s] = (out[s] ?? 0) + 1;
  return out;
}

export function isBoxComplete(slots: readonly ProductSlug[], size: BoxSize): boolean {
  return slots.length === BOX[size].slots;
}

export type BoxPrice = { itemsCents: number; discountCents: number; totalCents: number };

export function priceBox(slots: readonly ProductSlug[], size: BoxSize): BoxPrice {
  const itemsCents = slots.reduce((sum, s) => sum + productsBySlug[s].priceCents, 0);
  const discountCents = Math.round((itemsCents * BOX[size].discountPct) / 100);
  return { itemsCents, discountCents, totalCents: itemsCents - discountCents };
}

/** Stable text form, used in share links and cart ids: "gummies:2,rings:1". */
export function encodeBox(slots: readonly ProductSlug[]): string {
  const counts = boxCounts(slots);
  return (Object.keys(counts) as ProductSlug[])
    .sort()
    .map((s) => `${s}:${counts[s]}`)
    .join(",");
}

/** Parses a share link; invalid parts are ignored, the result never exceeds the box size. */
export function decodeBox(text: string | null | undefined, size: BoxSize): BoxSlots {
  if (!text) return [];
  const slots: BoxSlots = [];
  for (const part of text.split(",")) {
    const [slug, raw] = part.split(":");
    const qty = Number(raw);
    if (!slug || !isProductSlug(slug) || !Number.isInteger(qty) || qty < 1) continue;
    for (let i = 0; i < qty; i++) slots.push(slug);
  }
  return resizeBox(slots, size);
}

export type BoxPreset = { id: string; size: BoxSize; name: string; tagline: Localized; slots: BoxSlots };

const many = (slug: ProductSlug, n: number): BoxSlots => Array.from({ length: n }, () => slug);

export const boxPresets: BoxPreset[] = [
  {
    id: "starter",
    size: "mini",
    name: "Starter Pack",
    tagline: { fr: "Les quatre classiques pour découvrir ELYA.", en: "The four classics to discover ELYA." },
    slots: ["gummies", "rings", "bears", "sour-blast"],
  },
  {
    id: "sour-squad",
    size: "classic",
    name: "Sour Squad",
    tagline: { fr: "Huit sachets qui piquent, du doux à l'extrême.", en: "Eight bags that sting, from mild to extreme." },
    slots: [...many("sour-blast", 3), ...many("sour-strips", 3), ...many("extreme", 2)],
  },
  {
    id: "choco-club",
    size: "classic",
    name: "Choco Club",
    tagline: { fr: "Fondant et croquant, moitié-moitié.", en: "Smooth and crunchy, half and half." },
    slots: [...many("choco-bites", 4), ...many("crunch", 4)],
  },
  {
    id: "la-totale",
    size: "mega",
    name: "La Totale",
    tagline: { fr: "Toute la gamme, plus les préférés en double.", en: "The whole range, plus the favourites twice." },
    slots: ["gummies", "rings", "bears", "choco-bites", "crunch", "sour-blast", "sour-strips", "extreme", "gummies", "sour-blast", "bears", "crunch"],
  },
];
