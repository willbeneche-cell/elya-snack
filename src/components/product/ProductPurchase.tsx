"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { ProductSlug } from "@/content/products";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { AddToCartButton } from "./AddToCartButton";
import { FavoriteButton } from "./FavoriteButton";

export function ProductPurchase({ slug, locale }: { slug: ProductSlug; locale: Locale }) {
  const t = getDictionary(locale).product;
  const [qty, setQty] = useState(1);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <QuantityStepper value={qty} onChange={setQty} labels={{ decrease: t.decrease, increase: t.increase, quantity: t.quantity }} />
      <AddToCartButton slug={slug} locale={locale} qty={qty} className="min-w-[220px] flex-1" />
      <FavoriteButton slug={slug} locale={locale} className="size-12" />
    </div>
  );
}
