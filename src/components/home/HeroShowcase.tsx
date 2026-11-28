"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import { products, type ProductSlug } from "@/content/products";
import { formatPrice } from "@/domain/money";
import { detectCapability, type Capability } from "@/lib/device";
import { Logo } from "@/components/brand/Logo";
import { BrushStripes, Crown, Sparkle } from "@/components/brand/BrandArt";
import { PackImage } from "@/components/product/PackImage";
import { burst } from "@/lib/fx";

const delay = (ms: number) => ({ ["--intro-delay" as string]: `${ms}ms` }) as CSSProperties;

/** Sparkles thrown out of the logo once, when the page opens. */
const BURST = [
  [-150, -70, "#E5FC2B"], [-60, -120, "#FDE9D3"], [70, -115, "#FC1E9A"], [160, -60, "#E5FC2B"],
  [175, 50, "#FDE9D3"], [-170, 45, "#FC1E9A"], [-90, 95, "#E5FC2B"], [100, 100, "#FDE9D3"],
] as const;

const PouchCarousel3D = dynamic(() => import("@/components/three/PouchCarousel3D"), { ssr: false });

/** Keeps the 2D hero if anything in the 3D scene fails (no WebGL, model or texture error). */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const lineup = [...products].sort((a, b) => a.featuredRank - b.featuredRank);
const slugs = lineup.map((p) => p.slug);
const scales: Partial<Record<ProductSlug, number>> = { extreme: 1.07, "choco-bites": 1.03, crunch: 1.03 };

export function HeroShowcase({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [cap, setCap] = useState<Capability | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const p = lineup[index]!;
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => setCap(detectCapability()), []);

  // Auto-advance until the visitor picks a product.
  useEffect(() => {
    if (interacted || cap?.reducedMotion !== false) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % lineup.length), 4800);
    return () => window.clearInterval(id);
  }, [interacted, cap]);

  const select = useCallback((i: number) => {
    const next = ((i % lineup.length) + lineup.length) % lineup.length;
    setInteracted(true);
    setIndex(next);
    const q = lineup[next]!;
    burst(stage.current, { count: 12, spread: 150, size: 16, colors: [q.theme.accent, "#FDE9D3", "#E5FC2B"], shapes: ["spark", "spark", "dot"] });
  }, []);
  const open = useCallback((slug: ProductSlug) => router.push(href(locale, "product", slug)), [router, locale]);
  const onReady = useCallback(() => setReady(true), []);
  const use3D = !!cap?.webgl && !cap.reducedMotion && !failed;

  return (
    <section
      className="relative -mt-[14px] overflow-hidden transition-colors duration-700"
      style={{ background: p.theme.bg, color: p.theme.ink }}
      aria-roledescription="carrousel"
      aria-label={t.home.rangeTitle}
    >
      <BrushStripes color="rgba(255,255,255,0.16)" count={7} seed={5} />
      <span className="intro-spark absolute left-[5%] top-[12%]" style={delay(1000)}>
        <Sparkle className="animate-float block size-9" color={p.theme.accent} />
      </span>
      <span className="intro-spark absolute right-[6%] top-[9%]" style={delay(1150)}>
        <Sparkle className="animate-float-slow block size-6" color="#FDE9D3" />
      </span>
      <span className="intro-spark absolute bottom-[18%] left-[44%] hidden lg:block" style={delay(1300)}>
        <Sparkle className="twinkle block size-5" color="#FDE9D3" style={{ ["--tw-delay" as string]: "1.2s" } as CSSProperties} />
      </span>
      <span className="intro-spark absolute right-[3%] top-[48%] hidden md:block" style={delay(1400)}>
        <Sparkle className="twinkle block size-4" color={p.theme.accent} style={{ ["--tw-delay" as string]: "2.6s" } as CSSProperties} />
      </span>

      <div className="relative mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)] items-center gap-4 px-4 pb-20 pt-10 md:px-8 lg:min-h-[calc(100svh-8rem)] lg:grid-cols-[1fr_1.15fr] lg:pt-4">
        <div className="relative z-10 text-center lg:text-left">
          <h1 className="relative mx-auto w-[min(88vw,600px)] lg:mx-0">
            <span className="sr-only">ELYA</span>
            <Crown className="intro-crown absolute right-[24%] top-[-14%] z-10 w-[13%] rotate-12" fill={p.theme.accent} />
            <span aria-hidden="true" className="intro-burst pointer-events-none absolute inset-0">
              {BURST.map(([x, y, c], i) => (
                <span key={i} style={{ ["--bx" as string]: `${x}px`, ["--by" as string]: `${y}px`, ["--intro-delay" as string]: `${560 + i * 30}ms` } as CSSProperties}>
                  <Sparkle className="block size-full" color={c} />
                </span>
              ))}
            </span>
            <Logo className="intro-logo relative w-full" priority alt="" />
          </h1>
          <p className="intro-script mt-1 font-script text-[clamp(2rem,5vw,3.75rem)] leading-none" style={{ rotate: "-4deg" }}>
            Too good to be ordinary.
          </p>
          <p className="intro-rise mx-auto mt-6 max-w-lg text-lg font-medium md:text-xl lg:mx-0" style={delay(820)}>
            {t.home.heroLead}
          </p>
          <div className="intro-rise mt-7 flex flex-wrap justify-center gap-3 lg:justify-start" style={delay(940)}>
            <Link href={href(locale, "shop")} className="btn btn-cream text-lg">
              {t.home.ctaShop}
            </Link>
            <Link href={href(locale, "box")} className="btn btn-ghost text-lg" style={{ borderColor: "currentColor" }}>
              {t.home.ctaBox}
            </Link>
          </div>
        </div>

        <div className="relative">
          <div ref={stage} className="intro-stage relative mx-auto aspect-[1/1] w-full max-w-[640px] lg:aspect-[1.05/1]">
            {/* 2D stage: shown until the 3D scene is ready, and kept when 3D is off. */}
            <div className={`absolute inset-0 grid place-items-center transition-opacity duration-700 ${use3D && ready ? "pointer-events-none opacity-0" : "opacity-100"}`}>
              <div key={p.slug} className="swap-in w-[52%]">
                <div className="animate-float" style={{ ["--tilt" as string]: "-4deg" } as CSSProperties}>
                  <Link href={href(locale, "product", p.slug)} aria-label={p.name}>
                    <PackImage slug={p.slug} name={p.name} priority sizes="(max-width: 1024px) 60vw, 30vw" />
                  </Link>
                </div>
              </div>
            </div>
            {use3D && (
              <SceneBoundary onError={() => setFailed(true)}>
                <PouchCarousel3D slugs={slugs} scales={scales} index={index} lite={!!cap?.lite} paused={!!cap?.reducedMotion} onSelect={select} onOpen={open} onReady={onReady} />
              </SceneBoundary>
            )}
          </div>

          <div style={delay(1000)} className="intro-rise relative z-10 mx-auto mt-2 flex max-w-[640px] items-center justify-between gap-4 rounded-full border-[3px] border-violet-deep bg-cream-deep py-2 pl-5 pr-2 text-violet-deep shadow-[0_5px_0_#35016D]">
            <div className="min-w-0" aria-live="polite">
              <p key={p.slug} className="swap-in type-display truncate text-2xl leading-none">{p.shortName}</p>
              <p className="text-sm font-semibold">
                {p.sticker}, {formatPrice(p.priceCents, locale)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => select(index - 1)} className="grid size-11 place-items-center rounded-full border-2 border-violet-deep text-xl font-black" aria-label={locale === "fr" ? "Produit précédent" : "Previous product"}>
                ‹
              </button>
              <button type="button" onClick={() => select(index + 1)} className="grid size-11 place-items-center rounded-full border-2 border-violet-deep text-xl font-black" aria-label={locale === "fr" ? "Produit suivant" : "Next product"}>
                ›
              </button>
              <Link href={href(locale, "product", p.slug)} className="btn btn-primary min-h-11 px-5 text-base shadow-none">
                {locale === "fr" ? "Voir" : "View"}
              </Link>
            </div>
          </div>
          <div style={delay(1080)} className="intro-rise mt-4 flex justify-center gap-2" role="tablist" aria-label={t.home.rangeTitle}>
            {lineup.map((item, i) => (
              <button key={item.slug} type="button" role="tab" aria-selected={i === index} aria-label={item.name} onClick={() => select(i)} className="grid h-8 min-w-6 place-items-center">
                <span
                  className={`block h-3 rounded-full border-2 border-violet-deep transition-all duration-300 ${i === index ? "w-9" : "w-3"}`}
                  style={{ background: i === index ? "#FDE9D3" : item.theme.bg }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="seal-edge absolute bottom-0 w-full" style={{ ["--seal-color" as string]: "var(--color-lime)" }} />
    </section>
  );
}
