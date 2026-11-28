"use client";

import Link from "next/link";
import { Suspense } from "react";
import { BoxConfigurator } from "@/components/box/BoxConfigurator";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import { productsBySlug } from "@/content/products";
import { useFavorites } from "@/stores/favorites-store";
import { ProductTile } from "@/components/product/ProductTile";
import { BrushStripes, Sparkle } from "@/components/brand/BrandArt";

function Banner({ title, lead }: { title: string; lead?: string }) {
  return (
    <section className="relative -mt-[14px] overflow-hidden bg-violet pb-20 pt-16 text-cream-deep">
      <BrushStripes color="rgba(194,65,252,0.5)" count={6} seed={29} />
      <div className="relative mx-auto max-w-[1400px] px-4 text-center md:px-8">
        <h1 className="type-display type-outline type-slant text-[clamp(3.5rem,11vw,8.5rem)]">{title}</h1>
        {lead && <p className="mx-auto mt-5 max-w-2xl text-lg md:text-xl">{lead}</p>}
      </div>
    </section>
  );
}

export function FavoritesView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const favorites = useFavorites();
  return (
    <>
      <Banner title={t.favorites.title} />
      <div className="mx-auto max-w-[1400px] px-4 pt-14 md:px-8">
        {favorites.length === 0 ? (
          <div className="grid place-items-center gap-6 py-10 text-center">
            <Sparkle className="size-10 text-violet" />
            <p className="max-w-md text-lg">{t.favorites.empty}</p>
            <Link href={href(locale, "shop")} className="btn btn-primary">{t.cart.emptyCta}</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {favorites.map((slug) => (
              <ProductTile key={slug} product={productsBySlug[slug]} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function BoxView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <>
      <Banner title={t.box.title} lead={t.box.lead} />
      <Suspense fallback={<div className="h-96" aria-busy="true" />}>
        <BoxConfigurator locale={locale} />
      </Suspense>
    </>
  );
}

export function NotFoundView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <>
      <Banner title={t.notFound.title} />
      <div className="grid place-items-center pt-12">
        <Link href={href(locale, "home")} className="btn btn-primary text-lg">{t.notFound.cta}</Link>
      </div>
    </>
  );
}
