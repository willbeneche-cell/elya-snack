"use client";

import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { productsBySlug, type ProductSlug } from "@/content/products";
import { toggleFavorite, useFavorites } from "@/stores/favorites-store";
import { ui } from "@/stores/ui-store";
import { Icon } from "@/components/ui/Icon";
import { bump, burst } from "@/lib/fx";

export function FavoriteButton({ slug, locale, className = "" }: { slug: ProductSlug; locale: Locale; className?: string }) {
  const t = getDictionary(locale);
  const active = useFavorites().includes(slug);
  const name = productsBySlug[slug].name;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `${t.product.removeFavorite} : ${name}` : `${t.product.addFavorite} : ${name}`}
      className={`grid size-11 place-items-center rounded-full border-2 border-violet-deep bg-cream-deep text-violet transition-transform duration-200 hover:scale-110 active:scale-90 ${className}`}
      onClick={(e) => {
        const now = toggleFavorite(slug);
        const el = e.currentTarget;
        bump(el, "animate-pop");
        if (now) burst(el, { count: 9, spread: 46, size: 12, shapes: ["heart", "spark", "heart"], colors: ["#FC1E9A", "#9110DD", "#E5FC2B"] });
        ui.toast(now ? t.toast.favoriteAdded(name) : t.toast.favoriteRemoved(name));
      }}
    >
      <Icon name={active ? "heart-filled" : "heart"} className="size-5" />
    </button>
  );
}
