"use client";

import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import { boxLineTotalCents, computeTotals, lineTotalCents } from "@/domain/cart";
import { BOX, boxCounts, priceBox } from "@/domain/box";
import { formatPrice } from "@/domain/money";
import { productsBySlug } from "@/content/products";
import { cart, useCart } from "@/stores/cart-store";
import { ui, useUi } from "@/stores/ui-store";
import { useDialog } from "@/lib/use-dialog";
import { Icon } from "@/components/ui/Icon";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { PackImage } from "@/components/product/PackImage";
import { Sparkle } from "@/components/brand/BrandArt";

export function CartDrawer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const { cartOpen } = useUi();
  const { lines, boxes } = useCart();
  const panel = useRef<HTMLDivElement>(null);
  useDialog(cartOpen, ui.closeCart, panel);
  const totals = computeTotals(lines, "standard", boxes);
  const empty = lines.length === 0 && boxes.length === 0;
  const reached = totals.freeShippingRemainingCents === 0;

  return (
    <div hidden={!cartOpen} className="fixed inset-0 z-[60]">
      <button type="button" aria-label={t.cart.close} tabIndex={-1} onClick={ui.closeCart} className="absolute inset-0 bg-violet-deep/55" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-l-[3px] border-violet-deep bg-cream"
      >
        <div className="flex items-center justify-between gap-3 bg-violet px-5 py-4 text-cream-deep">
          <h2 id="cart-title" className="type-display text-3xl">
            {t.cart.title}
          </h2>
          <span className="ml-auto text-sm font-semibold">{t.cart.items(totals.itemCount)}</span>
          <button type="button" onClick={ui.closeCart} className="grid size-11 place-items-center rounded-full border-2 border-cream-deep" aria-label={t.cart.close}>
            <Icon name="close" />
          </button>
        </div>

        {!empty && (
          <div className="border-b-2 border-violet-deep/15 px-5 py-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Icon name="truck" className="size-5 shrink-0" />
              {reached ? t.cart.reached : t.cart.remaining(formatPrice(totals.freeShippingRemainingCents, locale))}
            </p>
            <div
              className="mt-2 h-3 overflow-hidden rounded-full border-2 border-violet-deep bg-cream-deep"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(totals.freeShippingProgress * 100)}
              aria-label={t.cart.shipping}
            >
              <div className="h-full rounded-full bg-lime transition-[width] duration-500" style={{ width: `${totals.freeShippingProgress * 100}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {empty ? (
            <div className="grid h-full place-content-center gap-5 text-center">
              <Sparkle className="mx-auto size-10 text-violet" />
              <p className="text-lg">{t.cart.empty}</p>
              <Link href={href(locale, "shop")} onClick={ui.closeCart} className="btn btn-primary mx-auto">
                {t.cart.emptyCta}
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {lines.map((line, li) => {
                const p = productsBySlug[line.slug];
                return (
                  <li key={line.slug} className="drawer-item flex gap-4 rounded-3xl border-2 border-violet-deep bg-cream-deep p-3" style={{ ["--i" as string]: li } as CSSProperties}>
                    <Link
                      href={href(locale, "product", p.slug)}
                      onClick={ui.closeCart}
                      className="grid w-20 shrink-0 place-items-center rounded-2xl p-1.5"
                      style={{ background: p.theme.bg }}
                    >
                      <PackImage slug={p.slug} name={p.name} sizes="80px" decorative className="drop-shadow-none" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="type-display text-xl leading-none">{p.shortName}</p>
                          <p className="text-sm opacity-75">
                            {p.weightGrams} g, {formatPrice(p.priceCents, locale)}
                          </p>
                        </div>
                        <p className="font-bold tabular-nums">{formatPrice(lineTotalCents(line), locale)}</p>
                      </div>
                      <div className="mt-auto flex items-center justify-between">
                        <QuantityStepper
                          size="sm"
                          value={line.qty}
                          min={0}
                          onChange={(q) => cart.setQty(p.slug, q)}
                          labels={{ decrease: t.product.decrease, increase: t.product.increase, quantity: `${t.product.quantity} : ${p.name}` }}
                        />
                        <button type="button" onClick={() => cart.remove(p.slug)} className="flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
                          <Icon name="trash" className="size-4" />
                          {t.cart.remove}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
              {boxes.map((box, bi) => {
                const counts = boxCounts(box.slots);
                const price = priceBox(box.slots, box.size);
                return (
                  <li key={box.id} className="drawer-item rounded-3xl border-2 border-violet-deep bg-violet p-3 text-cream-deep" style={{ ["--i" as string]: lines.length + bi } as CSSProperties}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="type-display text-xl leading-none">ELYA BOX {BOX[box.size].label}</p>
                        <p className="text-sm opacity-85">
                          {t.box.pouches(BOX[box.size].slots)}, {t.box.discount(BOX[box.size].discountPct)}
                          {box.qty > 1 && `, ${formatPrice(price.totalCents, locale)} ×${box.qty}`}
                        </p>
                      </div>
                      <p className="font-bold tabular-nums">{formatPrice(boxLineTotalCents(box), locale)}</p>
                    </div>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {(Object.keys(counts) as (keyof typeof counts)[]).map((slug) => (
                        <li key={slug} className="rounded-full border border-cream-deep/50 px-2 py-0.5 text-xs font-semibold">
                          {productsBySlug[slug].shortName} ×{counts[slug]}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex items-center justify-between text-violet-deep">
                      <QuantityStepper
                        size="sm"
                        value={box.qty}
                        min={0}
                        onChange={(q) => cart.setBoxQty(box.id, q)}
                        labels={{ decrease: t.product.decrease, increase: t.product.increase, quantity: `${t.product.quantity} : ELYA BOX ${BOX[box.size].label}` }}
                      />
                      <button type="button" onClick={() => cart.setBoxQty(box.id, 0)} className="flex items-center gap-1 text-sm font-semibold text-cream-deep underline-offset-4 hover:underline">
                        <Icon name="trash" className="size-4" />
                        {t.cart.remove}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {!empty && (
          <div className="border-t-[3px] border-violet-deep bg-cream-deep px-5 py-5">
            <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-base">
              <dt>{t.cart.subtotal}</dt>
              <dd className="text-right tabular-nums">{formatPrice(totals.subtotalCents, locale)}</dd>
              <dt>{t.cart.shipping}</dt>
              <dd className="text-right tabular-nums">{totals.shippingCents === 0 ? t.cart.free : formatPrice(totals.shippingCents, locale)}</dd>
              <dt className="type-display mt-2 text-2xl">{t.cart.total}</dt>
              <dd className="type-display mt-2 text-right text-2xl tabular-nums">{formatPrice(totals.totalCents, locale)}</dd>
            </dl>
            <Link href={href(locale, "checkout")} className="btn btn-primary mt-4 w-full text-lg" onClick={() => ui.closeCart()}>
              {t.cart.checkout}
            </Link>
            <p className="mt-2 text-center text-xs opacity-75">{t.demo}</p>
          </div>
        )}
      </div>
    </div>
  );
}
