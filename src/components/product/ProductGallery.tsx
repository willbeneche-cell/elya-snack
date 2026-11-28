"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Product } from "@/content/products";
import { PackImage } from "./PackImage";
import { BrushStripes, Crown, Sparkle } from "@/components/brand/BrandArt";
import { Icon } from "@/components/ui/Icon";

/** Product stage: the pouch on its colour, with a front/back flip. */
export function ProductGallery({ product: p, locale }: { product: Product; locale: Locale }) {
  const t = getDictionary(locale);
  const [side, setSide] = useState<"front" | "back">("front");
  return (
    <div data-tilt className="relative overflow-hidden rounded-[36px] border-[3px] border-violet-deep" style={{ background: p.theme.bg, color: p.theme.ink }}>
      <BrushStripes color="rgba(253,233,211,0.2)" count={6} seed={p.featuredRank * 7} />
      <Sparkle className="animate-float absolute left-[8%] top-[10%] size-8" color={p.theme.accent} />
      <Sparkle className="animate-float-slow absolute right-[10%] top-[30%] size-5" color="#FDE9D3" />
      <Crown className="absolute right-[7%] top-[6%] w-16 rotate-12" fill={p.theme.accent} />
      <div data-depth className="relative mx-auto w-[min(78%,460px)] px-2 pb-24 pt-14 [perspective:1400px]">
        <div
          className="relative transition-transform duration-700 ease-[var(--ease-snap)] [transform-style:preserve-3d]"
          style={{ transform: side === "back" ? "rotateY(180deg)" : "rotateY(0deg)" }}
        >
          <div className="[backface-visibility:hidden]">
            <PackImage slug={p.slug} name={p.name} side="front" priority sizes="(max-width: 1024px) 80vw, 40vw" />
          </div>
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <PackImage slug={p.slug} name={p.name} side="back" sizes="(max-width: 1024px) 80vw, 40vw" />
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-5 flex justify-center">
        <div className="flex rounded-full border-2 border-violet-deep bg-cream-deep p-1 text-violet-deep" role="group" aria-label={`${t.product.front} / ${t.product.back}`}>
          {(["front", "back"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={side === s}
              onClick={() => setSide(s)}
              className={`flex h-10 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors ${side === s ? "bg-violet text-cream-deep" : ""}`}
            >
              {s === "back" && <Icon name="flip" className="size-4" />}
              {s === "front" ? t.product.front : t.product.back}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
