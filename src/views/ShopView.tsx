import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { BrushStripes, Sparkle } from "@/components/brand/BrandArt";
import { ShopExplorer } from "@/components/shop/ShopExplorer";

export function ShopView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <>
      <section className="relative -mt-[14px] overflow-hidden bg-violet pb-28 pt-16 text-cream-deep">
        <BrushStripes color="rgba(194,65,252,0.5)" count={6} seed={17} />
        <Sparkle className="animate-float absolute right-[12%] top-[22%] size-9" color="#E5FC2B" />
        <div className="relative mx-auto max-w-[1400px] px-4 text-center md:px-8">
          <h1 className="type-display type-outline type-slant text-[clamp(4rem,13vw,10rem)]">{t.shop.title}</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg md:text-xl">{t.shop.lead}</p>
        </div>
      </section>
      <div className="relative mx-auto -mt-16 max-w-[1400px] px-4 md:px-8">
        <Suspense fallback={<div className="h-40" aria-busy="true" />}>
          <ShopExplorer locale={locale} />
        </Suspense>
      </div>
    </>
  );
}
