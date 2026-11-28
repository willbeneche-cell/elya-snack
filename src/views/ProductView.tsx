import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import type { Product } from "@/content/products";
import { formatPrice, pricePerKgCents } from "@/domain/money";
import { relatedProducts } from "@/domain/search";
import { SHIPPING } from "@/domain/cart";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { AcidityMeter, ProductDetails } from "@/components/product/ProductDetails";
import { ProductTile } from "@/components/product/ProductTile";
import { Icon } from "@/components/ui/Icon";

export function ProductView({ product: p, locale }: { product: Product; locale: Locale }) {
  const t = getDictionary(locale);
  const related = relatedProducts(p, 4);
  return (
    <>
      <div className="mx-auto max-w-[1400px] px-4 pt-8 md:px-8">
        <nav aria-label="Fil d'Ariane" className="text-sm font-semibold">
          <ol className="flex flex-wrap gap-2 opacity-80">
            <li>
              <Link href={href(locale, "shop")} className="underline-offset-4 hover:underline">{t.nav.shop}</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`${href(locale, "shop")}?cat=${p.category}`} className="underline-offset-4 hover:underline">{t.categories[p.category]}</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{p.shortName}</li>
          </ol>
        </nav>
        <div data-product-scope className="mt-6 grid items-start gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div className="lg:sticky lg:top-28">
            <ProductGallery product={p} locale={locale} />
          </div>
          <div className="flex flex-col gap-6 pb-4">
            <div>
              <p className="flex flex-wrap items-center gap-3 text-sm font-bold uppercase tracking-wide">
                <span className="rounded-full border-2 border-violet-deep px-3 py-1" style={{ background: p.theme.bg, color: p.theme.ink }}>
                  {t.categories[p.category]}
                </span>
                {p.isNew && <span className="rounded-full border-2 border-violet-deep bg-lime px-3 py-1">{locale === "fr" ? "Nouveau" : "New"}</span>}
              </p>
              <h1 className="type-display mt-4 text-[clamp(3.25rem,8vw,6.5rem)]">
                <span className="block text-[0.45em] text-violet">ELYA</span>
                {p.shortName}
              </h1>
              <p className="mt-3 font-script text-3xl text-violet" style={{ rotate: "-2deg" }}>{p.tagline[locale]}</p>
            </div>
            <div className="flex flex-wrap items-end gap-x-5 gap-y-1">
              <p className="type-display text-5xl tabular-nums">{formatPrice(p.priceCents, locale)}</p>
              <p className="pb-1 text-sm font-semibold opacity-80">
                {t.product.weight} {p.weightGrams} g, {formatPrice(pricePerKgCents(p.priceCents, p.weightGrams), locale)} {t.product.perKg}
              </p>
            </div>
            <p className="max-w-xl text-lg leading-relaxed">{p.description[locale]}</p>
            {p.acidity > 0 && <AcidityMeter level={p.acidity} label={t.product.acidity} />}
            <ProductPurchase slug={p.slug} locale={locale} />
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Icon name="truck" className="size-5" />
              {locale === "fr"
                ? `Livraison standard offerte dès ${formatPrice(SHIPPING.freeStandardFromCents, locale)} (démonstration).`
                : `Free standard delivery from ${formatPrice(SHIPPING.freeStandardFromCents, locale)} (demo).`}
            </p>
            <ProductDetails product={p} locale={locale} />
          </div>
        </div>
      </div>

      <section className="mx-auto mt-24 max-w-[1400px] px-4 md:px-8">
        <h2 className="type-display type-outline type-slant text-[clamp(2.5rem,7vw,5rem)]">{t.product.related}</h2>
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {related.map((r) => (
            <ProductTile key={r.slug} product={r} locale={locale} />
          ))}
        </div>
      </section>
    </>
  );
}
