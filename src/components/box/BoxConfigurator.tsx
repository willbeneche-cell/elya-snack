"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { products, productsBySlug, type ProductSlug } from "@/content/products";
import { addToBox, BOX, boxCounts, boxPresets, boxSizes, decodeBox, encodeBox, isBoxComplete, isBoxSize, priceBox, removeFromBox, resizeBox, type BoxSize, type BoxSlots } from "@/domain/box";
import { formatPrice } from "@/domain/money";
import { cart } from "@/stores/cart-store";
import { ui } from "@/stores/ui-store";
import { PackImage } from "@/components/product/PackImage";
import { Crown, Sparkle } from "@/components/brand/BrandArt";
import { Icon } from "@/components/ui/Icon";
import { burst } from "@/lib/fx";

const grid: Record<BoxSize, string> = { mini: "grid-cols-2 sm:grid-cols-4", classic: "grid-cols-4", mega: "grid-cols-4 sm:grid-cols-6" };

export function BoxConfigurator({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const b = t.box;
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const builder = useRef<HTMLDivElement>(null);
  const boxEl = useRef<HTMLDivElement>(null);
  const wasComplete = useRef(false);

  const initialSize = isBoxSize(params?.get("size")) ? (params!.get("size") as BoxSize) : "classic";
  const [size, setSize] = useState<BoxSize>(initialSize);
  const [slots, setSlots] = useState<BoxSlots>(() => decodeBox(params?.get("box"), initialSize));

  // Keep the composition in the URL so it can be shared and survives a reload.
  useEffect(() => {
    const qs = new URLSearchParams({ size, ...(slots.length ? { box: encodeBox(slots) } : {}) }).toString();
    router.replace(`${pathname}?${qs}`, { scroll: false });
  }, [size, slots, pathname, router]);

  const counts = boxCounts(slots);
  const price = priceBox(slots, size);
  const cap = BOX[size].slots;
  const complete = isBoxComplete(slots, size);
  const full = slots.length >= cap;
  const boxName = `ELYA BOX ${BOX[size].label}`;
  // Celebrate the moment the box gets full.
  useEffect(() => {
    if (complete && !wasComplete.current) burst(boxEl.current, { count: 16, spread: 200, size: 18 });
    wasComplete.current = complete;
  }, [complete]);

  const presetPrices = useMemo(() => boxPresets.map((p) => priceBox(p.slots, p.size)), []);

  const load = (size: BoxSize, next: BoxSlots) => {
    setSize(size);
    setSlots([...next]);
    builder.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const addToCart = (size: BoxSize, content: BoxSlots, name: string, from?: Element | null) => {
    burst(from ?? null, { count: 12, spread: 80 });
    cart.addBox(size, content);
    ui.toast(b.added(name));
    ui.openCart();
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 md:px-8">
      {/* Ready-made boxes */}
      <section aria-labelledby="presets-title" className="pt-14">
        <h2 id="presets-title" data-reveal="stamp" className="type-display type-outline type-slant text-[clamp(2.5rem,7vw,5rem)]">{b.presetsTitle}</h2>
        <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 sm:grid-cols-2 xl:grid-cols-4">
          {boxPresets.map((preset, i) => {
            const pp = presetPrices[i]!;
            const shown = [...new Set(preset.slots)].slice(0, 4);
            return (
              <li key={preset.id} data-reveal="pop" className="flex flex-col rounded-[28px] border-[3px] border-violet-deep bg-cream-deep p-5 shadow-[6px_6px_0_#35016D]">
                <div data-tilt className="relative grid h-40 place-items-center overflow-hidden rounded-2xl bg-violet">
                  <div data-depth className="flex -space-x-8">
                    {shown.map((slug, k) => (
                      <div key={slug} className="w-20" style={{ rotate: `${(k - (shown.length - 1) / 2) * 9}deg`, translate: `0 ${Math.abs(k - (shown.length - 1) / 2) * 6}px` }}>
                        <PackImage slug={slug} name={productsBySlug[slug].name} sizes="80px" decorative />
                      </div>
                    ))}
                  </div>
                  <span className="absolute right-3 top-3 rounded-full border-2 border-violet-deep bg-lime px-2.5 py-0.5 text-xs font-black text-violet-deep">{b.discount(BOX[preset.size].discountPct)}</span>
                </div>
                <h3 className="type-display mt-4 text-3xl">{preset.name}</h3>
                <p className="mt-1 text-sm font-semibold">
                  {BOX[preset.size].label}, {b.pouches(BOX[preset.size].slots)}
                </p>
                <p className="mt-2 flex-1 text-[0.95rem]">{preset.tagline[locale]}</p>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="type-display text-3xl tabular-nums">{formatPrice(pp.totalCents, locale)}</span>
                  <span className="text-sm tabular-nums line-through opacity-60">{formatPrice(pp.itemsCents, locale)}</span>
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-primary min-h-11 flex-1 px-4 text-sm" onClick={(e) => addToCart(preset.size, preset.slots, preset.name, e.currentTarget)}>
                    {b.addPreset}
                  </button>
                  <button type="button" className="btn btn-ghost min-h-11 px-4 text-sm" onClick={() => load(preset.size, preset.slots)}>
                    {b.customize}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Builder */}
      <section ref={builder} aria-labelledby="builder-title" className="scroll-mt-28 pt-24">
        <h2 id="builder-title" data-reveal="stamp" className="type-display type-outline type-slant text-[clamp(2.5rem,7vw,5rem)]">{b.builderTitle}</h2>

        <div className="mt-8 flex flex-wrap gap-3" role="radiogroup" aria-label={b.size}>
          {boxSizes.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={size === s}
              onClick={() => {
                setSize(s);
                setSlots((cur) => resizeBox(cur, s));
              }}
              className={`chip flex min-h-14 items-center gap-3 rounded-full border-[3px] border-violet-deep px-5 text-left transition-colors ${size === s ? "bg-violet-deep text-cream-deep" : "bg-cream-deep hover:bg-lime"}`}
            >
              <span className="type-display text-2xl">{BOX[s].label}</span>
              <span className="text-sm font-semibold leading-tight">
                {b.pouches(BOX[s].slots)}
                <br />
                {b.discount(BOX[s].discountPct)}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[1.15fr_1fr]">
          {/* The box itself */}
          <div ref={boxEl} className="relative rounded-[32px] border-[3px] border-violet-deep bg-violet p-4 pt-12 shadow-[10px_10px_0_#35016D] md:p-6 md:pt-14 lg:sticky lg:top-28">
            <div className="absolute inset-x-0 top-0 flex items-center justify-between rounded-t-[28px] bg-violet-deep px-5 py-2.5 text-cream-deep">
              <span className="type-display text-xl">{boxName}</span>
              <span className="text-sm font-bold tabular-nums" aria-live="polite">
                {slots.length}/{cap}
              </span>
            </div>
            <Crown className="absolute -right-4 -top-9 w-16 rotate-12" fill="#E5FC2B" />
            <ol className={`grid ${grid[size]} gap-2.5 md:gap-3`}>
              {Array.from({ length: cap }, (_, i) => {
                const slug = slots[i];
                return (
                  <li key={i} className="aspect-[3/4]">
                    {slug ? (
                      <button
                        type="button"
                        onClick={() => setSlots((cur) => [...cur.slice(0, i), ...cur.slice(i + 1)])}
                        className="swap-in group relative grid h-full w-full place-items-center rounded-2xl border-2 border-violet-deep p-1.5 transition-transform hover:-rotate-2 hover:scale-[1.03]"
                        style={{ background: productsBySlug[slug].theme.bg }}
                        aria-label={b.removeSlot(productsBySlug[slug].shortName)}
                      >
                        <PackImage slug={slug} name={productsBySlug[slug].name} sizes="120px" decorative className="drop-shadow-none" />
                        <span className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-cream-deep text-violet-deep opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                          <Icon name="close" className="size-3.5" />
                        </span>
                      </button>
                    ) : (
                      <span className="grid h-full w-full place-items-center rounded-2xl border-2 border-dashed border-cream-deep/60 text-cream-deep/70" aria-label={b.emptySlot}>
                        <Icon name="plus" className="size-6" />
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Picker + live price */}
          <div className="flex flex-col gap-5">
            <div className="rounded-[28px] border-[3px] border-violet-deep bg-cream-deep p-4">
              <p className="px-1 pb-2 font-bold">{b.pick}</p>
              <ul className="divide-y-2 divide-violet-deep/10">
                {products.map((p) => {
                  const n = counts[p.slug] ?? 0;
                  return (
                    <li key={p.slug} className="flex items-center gap-3 py-2">
                      <span className="w-10 shrink-0 rounded-lg p-1" style={{ background: p.theme.bg }}>
                        <PackImage slug={p.slug} name={p.name} sizes="40px" decorative className="drop-shadow-none" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="type-display block truncate text-xl leading-none">{p.shortName}</span>
                        <span className="text-sm tabular-nums opacity-75">{formatPrice(p.priceCents, locale)}</span>
                      </span>
                      <button type="button" onClick={() => setSlots((cur) => removeFromBox(cur, p.slug))} disabled={n === 0} className="grid size-10 place-items-center rounded-full border-2 border-violet-deep disabled:opacity-30" aria-label={`${t.product.decrease} : ${p.name}`}>
                        <Icon name="minus" className="size-4" />
                      </button>
                      <output className="w-6 text-center text-lg font-bold tabular-nums" aria-label={`${p.name} : ${n}`}>{n}</output>
                      <button type="button" onClick={() => setSlots((cur) => addToBox(cur, p.slug, size))} disabled={full} className="grid size-10 place-items-center rounded-full border-2 border-violet-deep bg-violet text-cream-deep disabled:opacity-30" aria-label={`${t.product.increase} : ${p.name}`}>
                        <Icon name="plus" className="size-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              {full && <p className="px-1 pt-2 text-sm font-semibold">{b.full}</p>}
            </div>

            <div className="rounded-[28px] border-[3px] border-violet-deep bg-cream-deep p-5" aria-live="polite">
              <div className="h-3 overflow-hidden rounded-full border-2 border-violet-deep" role="progressbar" aria-valuemin={0} aria-valuemax={cap} aria-valuenow={slots.length} aria-label={b.items}>
                <div className="h-full bg-lime transition-[width] duration-300" style={{ width: `${(slots.length / cap) * 100}%` }} />
              </div>
              <p className="mt-2 flex items-center gap-2 text-sm font-bold">
                {complete && <Sparkle className="size-4" color="#9110DD" />}
                {b.remaining(cap - slots.length)}
              </p>
              <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1">
                <dt>{b.items}</dt>
                <dd className="text-right tabular-nums">{formatPrice(price.itemsCents, locale)}</dd>
                <dt>
                  {b.saving} ({b.discount(BOX[size].discountPct)})
                </dt>
                <dd className="text-right tabular-nums">-{formatPrice(price.discountCents, locale)}</dd>
                <dt className="type-display mt-2 text-2xl">{b.total}</dt>
                <dd className="type-display mt-2 text-right text-2xl tabular-nums">{formatPrice(price.totalCents, locale)}</dd>
              </dl>
              <button type="button" className="btn btn-primary mt-4 w-full text-lg" disabled={!complete} onClick={(e) => addToCart(size, slots, boxName, e.currentTarget)}>
                <Icon name="bag" className="size-5" />
                {b.addBox}
              </button>
              <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm font-bold">
                <button type="button" className="underline underline-offset-4 disabled:opacity-40" onClick={() => setSlots([])} disabled={slots.length === 0}>
                  {b.clear}
                </button>
                <button
                  type="button"
                  className="underline underline-offset-4 disabled:opacity-40"
                  disabled={slots.length === 0}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.href);
                      ui.toast(b.linkCopied);
                    } catch {
                      ui.toast(window.location.href);
                    }
                  }}
                >
                  {b.share}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
