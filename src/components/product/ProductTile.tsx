import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import type { Product } from "@/content/products";
import { formatPrice } from "@/domain/money";
import { PackImage } from "./PackImage";
import { AddToCartButton } from "./AddToCartButton";
import { FavoriteButton } from "./FavoriteButton";
import { BrushStripes } from "@/components/brand/BrandArt";

/** Shop tile: the pouch stands on its own colour, the buying controls stay on cream. */
export function ProductTile({ product: p, locale, priority = false }: { product: Product; locale: Locale; priority?: boolean }) {
  const t = getDictionary(locale);
  return (
    <article data-product-scope data-reveal="pop" className="group relative flex flex-col">
      <Link
        href={href(locale, "product", p.slug)}
        data-tilt
        className="relative block overflow-hidden rounded-[28px] border-[3px] border-violet-deep px-[14%] pb-6 pt-8"
        style={{ background: p.theme.bg }}
        aria-label={p.name}
      >
        <BrushStripes color="rgba(253,233,211,0.18)" count={4} seed={p.featuredRank * 13} />
        {p.isNew && (
          <span className="absolute left-4 top-4 z-10 rounded-full border-2 border-violet-deep bg-lime px-3 py-1 text-xs font-black uppercase text-violet-deep">
            {locale === "fr" ? "Nouveau" : "New"}
          </span>
        )}
        <div data-depth className="relative">
          <div className="transition-transform duration-500 ease-[var(--ease-pop)] group-hover:-translate-y-2 group-hover:-rotate-3 group-hover:scale-[1.04]">
            <PackImage slug={p.slug} name={p.name} priority={priority} />
          </div>
        </div>
      </Link>
      <FavoriteButton slug={p.slug} locale={locale} className="absolute right-3 top-3" />
      <div className="flex items-end justify-between gap-3 px-1 pt-4">
        <div>
          <h3 className="type-display text-[1.75rem]">
            <Link href={href(locale, "product", p.slug)} className="hover:text-violet">
              {p.shortName}
            </Link>
          </h3>
          <p className="mt-1 text-sm opacity-75">
            {t.categories[p.category]}, {p.weightGrams} g
          </p>
        </div>
        <p className="type-display text-2xl tabular-nums">{formatPrice(p.priceCents, locale)}</p>
      </div>
      <AddToCartButton slug={p.slug} locale={locale} variant="compact" className="mt-3 self-start" />
    </article>
  );
}
