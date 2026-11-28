import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import { products, productsBySlug, type ProductSlug } from "@/content/products";
import { formatPrice } from "@/domain/money";
import { BrushStripes, Crown, SealEdge, Sparkle } from "@/components/brand/BrandArt";
import { PackImage } from "@/components/product/PackImage";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { AcidityMeter } from "@/components/product/ProductDetails";
import { HeroShowcase } from "@/components/home/HeroShowcase";

const reviews = [
  { initials: "LM", name: "Lina, 18", stars: 5, slug: "sour-blast" as ProductSlug, fr: "J'ai fini le sachet de Sour Blast dans le bus. Je regrette rien.", en: "Finished the Sour Blast bag on the bus. No regrets." },
  { initials: "YK", name: "Yanis, 21", stars: 5, slug: "crunch" as ProductSlug, fr: "Le Crunch fait trop de bruit pour la bibliothèque. Tant pis.", en: "Crunch is way too loud for the library. Oh well." },
  { initials: "AS", name: "Awa, 19", stars: 4, slug: "bears" as ProductSlug, fr: "Les Bears, c'est le sachet qu'on se dispute à chaque soirée.", en: "Bears is the bag everyone fights over at every party." },
];

export function HomeView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const sour = products.filter((p) => p.category === "sour");

  return (
    <>
      <HeroShowcase locale={locale} />

      {/* MARQUEE */}
      <div className="marquee overflow-hidden border-y-[3px] border-violet-deep bg-lime py-3 text-violet-deep" aria-hidden="true">
        <div className="animate-marquee flex w-max items-center gap-8">
          {[...t.home.marquee, ...t.home.marquee].map((word, i) => (
            <span key={i} className="flex items-center gap-8">
              <span className="type-display text-3xl md:text-4xl">{word}</span>
              <Sparkle className="size-6" color="#9110DD" />
            </span>
          ))}
        </div>
      </div>

      {/* RANGE */}
      <section id="gamme" className="mx-auto max-w-[1400px] px-4 pt-20 md:px-8 md:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 data-reveal="stamp" className="type-display type-outline type-slant text-[clamp(3.5rem,11vw,9rem)]">{t.home.rangeTitle}</h2>
          <p data-reveal="up" className="max-w-sm text-lg">{t.home.rangeLead}</p>
        </div>
        <ul className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 md:mx-0 md:grid md:grid-cols-4 md:gap-x-6 md:gap-y-12 md:overflow-visible md:px-0 xl:grid-cols-8 xl:gap-x-3">
          {products.map((p, i) => (
            <li key={p.slug} data-reveal="pop" className="w-[46vw] shrink-0 snap-start md:w-auto">
              <Link href={href(locale, "product", p.slug)} className="group block text-center">
                <div className="relative px-2 pt-6">
                  <span className="absolute inset-x-1 bottom-0 top-1/3 rounded-[28px] border-[3px] border-violet-deep transition-transform duration-500 group-hover:scale-y-110" style={{ background: p.theme.bg }} />
                  <Sparkle className="absolute right-1 top-[30%] z-10 size-6 scale-0 transition-[scale] duration-300 ease-[var(--ease-pop)] group-hover:scale-100 group-focus-visible:scale-100" color={p.theme.accent} />
                  <Sparkle className="absolute left-2 top-[52%] z-10 size-4 scale-0 transition-[scale] delay-75 duration-300 ease-[var(--ease-pop)] group-hover:scale-100 group-focus-visible:scale-100" color="#E5FC2B" />
                  <div
                    className="relative transition-transform duration-500 ease-[var(--ease-pop)] group-hover:-translate-y-4 group-hover:scale-105"
                    style={{ rotate: `${i % 2 ? 3 : -3}deg` }}
                  >
                    <PackImage slug={p.slug} name={p.name} sizes="(max-width: 768px) 46vw, (max-width: 1280px) 22vw, 12vw" />
                  </div>
                </div>
                <p className="type-display mt-4 text-2xl leading-none group-hover:text-violet">{p.shortName}</p>
                <p className="mt-1 text-sm font-semibold tabular-nums opacity-80">{formatPrice(p.priceCents, locale)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* SOUR SQUAD */}
      <section className="relative mt-24 bg-pink text-violet-deep">
        <SealEdge color="var(--color-cream)" />
        <div className="relative overflow-hidden">
        <BrushStripes color="rgba(253,233,211,0.35)" count={6} seed={23} reveal />
        <div className="relative mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 py-20 md:px-8 lg:grid-cols-2">
          <div className="relative mx-auto w-full max-w-[560px]">
            <div data-reveal="left" className="absolute left-0 top-10 w-[46%] -rotate-12 opacity-95">
              <div data-parallax="0.06">
                <PackImage slug="sour-strips" name={productsBySlug["sour-strips"].name} decorative />
              </div>
            </div>
            <div data-reveal="right" className="absolute right-0 top-10 w-[46%] rotate-12 opacity-95">
              <div data-parallax="0.1">
                <PackImage slug="extreme" name={productsBySlug.extreme.name} decorative />
              </div>
            </div>
            <div data-reveal="pop" className="relative mx-auto w-[58%]">
              <div className="animate-float" style={{ ["--tilt" as string]: "-3deg" } as CSSProperties}>
                <PackImage slug="sour-blast" name={productsBySlug["sour-blast"].name} />
              </div>
            </div>
            <Sparkle className="twinkle absolute left-[12%] top-[4%] size-7" color="#E5FC2B" />
            <Sparkle className="twinkle absolute bottom-[8%] right-[10%] size-5" color="#FDE9D3" style={{ ["--tw-delay" as string]: "1.8s" } as CSSProperties} />
          </div>
          <div>
            <h2 data-reveal="stamp" className="type-display type-outline type-slant text-[clamp(3.5rem,10vw,8rem)]">{t.home.sourTitle}</h2>
            <p data-reveal="up" className="mt-6 max-w-lg text-xl font-semibold">{t.home.sourLead}</p>
            <ul className="mt-8 flex flex-col gap-3">
              {sour.map((p) => (
                <li key={p.slug} data-product-scope data-reveal="up" className="grid grid-cols-[56px_1fr_auto] items-center gap-x-4 gap-y-2 rounded-3xl border-[3px] border-violet-deep bg-cream-deep p-3 pr-4 sm:grid-cols-[56px_1fr_auto_auto]">
                  <span className="row-span-2 w-14 rounded-2xl p-1 sm:row-span-1" style={{ background: p.theme.bg }}>
                    <PackImage slug={p.slug} name={p.name} sizes="56px" className="drop-shadow-none" />
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="type-display text-2xl leading-none">{p.shortName}</span>
                    <AcidityMeter level={p.acidity} label={t.product.acidity} />
                  </span>
                  <span className="font-bold tabular-nums">{formatPrice(p.priceCents, locale)}</span>
                  <AddToCartButton slug={p.slug} locale={locale} variant="compact" className="col-start-2 justify-self-start sm:col-start-auto" />
                </li>
              ))}
            </ul>
            <Link data-reveal="up" href={`${href(locale, "shop")}?cat=sour`} className="btn btn-cream mt-8 text-lg">
              {t.home.sourCta}
            </Link>
          </div>
        </div>
        </div>
        <SealEdge color="var(--color-violet-deep)" flip />
      </section>

      {/* ELYA BOX */}
      <section className="relative overflow-hidden bg-violet-deep text-cream-deep">
        <BrushStripes color="rgba(145,16,221,0.45)" count={5} seed={41} reveal />
        <div className="relative mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 py-24 md:px-8 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative" data-reveal="pop">
            <div className="rotate-[-3deg] overflow-hidden rounded-[32px] border-[3px] border-lime bg-cream shadow-[12px_12px_0_#E5FC2B]">
              <Image src="/brand/collection.webp" alt="" width={1536} height={1024} sizes="(max-width: 1024px) 92vw, 50vw" className="h-auto w-full" />
            </div>
            <span data-reveal="drop" className="absolute -right-3 -top-8 block w-20" style={{ ["--reveal-delay" as string]: "250ms" } as CSSProperties}>
              <Crown className="w-full rotate-12" fill="#E5FC2B" />
            </span>
          </div>
          <div>
            <h2 data-reveal="stamp" className="type-display text-[clamp(3.5rem,10vw,8rem)] text-lime">{t.home.boxTitle}</h2>
            <p data-reveal="up" className="mt-6 max-w-lg text-xl">{t.home.boxLead}</p>
            <Link data-reveal="up" href={href(locale, "box")} className="btn btn-lime mt-8 text-lg">
              {t.home.boxCta}
            </Link>
          </div>
        </div>
      </section>

      {/* REVIEWS (demo data) */}
      <section className="mx-auto max-w-[1400px] px-4 pt-24 md:px-8">
        <h2 data-reveal="stamp" className="type-display type-outline type-slant text-[clamp(3rem,9vw,7rem)]">{t.home.reviewsTitle}</h2>
        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {reviews.map((r, i) => {
            const p = productsBySlug[r.slug];
            return (
              <li
                key={r.initials}
                data-reveal="pop"
                className="relative rounded-[28px] border-[3px] border-violet-deep bg-cream-deep p-6 shadow-[8px_8px_0_rgba(53,1,109,0.9)]"
                style={{ rotate: `${[-2, 1.5, -1][i]}deg` }}
              >
                <span className="absolute -top-4 left-6 rounded-full border-2 border-violet-deep bg-lime px-3 py-1 text-xs font-black uppercase">{t.home.reviewsDemo}</span>
                <p className="text-xl text-violet" aria-label={`${r.stars}/5`}>
                  {"★".repeat(r.stars)}
                  <span className="opacity-25">{"★".repeat(5 - r.stars)}</span>
                </p>
                <p className="mt-3 text-lg font-semibold">{locale === "fr" ? `« ${r.fr} »` : `“${r.en}”`}</p>
                <div className="mt-5 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full border-2 border-violet-deep font-black" style={{ background: p.theme.bg, color: p.theme.ink }}>
                    {r.initials}
                  </span>
                  <span className="text-sm">
                    <span className="block font-bold">{r.name}</span>
                    {p.name}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
