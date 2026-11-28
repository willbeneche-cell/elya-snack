import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { productsBySlug } from "@/content/products";
import { BOX, boxCounts } from "@/domain/box";
import { boxLineTotalCents, lineTotalCents, type BoxLine, type CartLine, type CartTotals, type ShippingMethod } from "@/domain/cart";
import { formatPrice } from "@/domain/money";
import { PackImage } from "@/components/product/PackImage";

/** Bag contents and totals, shared by the checkout and the order tracking page. */
export function OrderSummary({ locale, lines, boxes, totals, method }: { locale: Locale; lines: readonly CartLine[]; boxes: readonly BoxLine[]; totals: CartTotals; method: ShippingMethod }) {
  const t = getDictionary(locale);
  const c = t.checkout;
  return (
    <div>
      <ul className="flex flex-col gap-3">
        {lines.map((line) => {
          const p = productsBySlug[line.slug];
          return (
            <li key={line.slug} className="flex items-center gap-3">
              <span className="relative w-12 shrink-0 rounded-xl p-1" style={{ background: p.theme.bg }}>
                <PackImage slug={p.slug} name={p.name} sizes="48px" decorative className="drop-shadow-none" />
                <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full border-2 border-violet-deep bg-lime text-xs font-black tabular-nums text-violet-deep" aria-hidden="true">
                  {line.qty}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="type-display block truncate text-lg leading-tight">{p.name}</span>
                <span className="sr-only">{c.qty(line.qty)}</span>
                <span className="text-sm opacity-75">{p.weightGrams} g</span>
              </span>
              <span className="font-bold tabular-nums">{formatPrice(lineTotalCents(line), locale)}</span>
            </li>
          );
        })}
        {boxes.map((box) => {
          const counts = boxCounts(box.slots);
          return (
            <li key={box.id} className="rounded-2xl bg-violet p-3 text-cream-deep">
              <div className="flex items-baseline justify-between gap-2">
                <span className="type-display text-lg leading-tight">
                  ELYA BOX {BOX[box.size].label}
                  {box.qty > 1 && <span className="ml-1 tabular-nums">×{box.qty}</span>}
                </span>
                <span className="font-bold tabular-nums">{formatPrice(boxLineTotalCents(box), locale)}</span>
              </div>
              <p className="mt-1 text-sm opacity-85">
                {(Object.keys(counts) as (keyof typeof counts)[]).map((slug) => `${productsBySlug[slug].shortName} ×${counts[slug]}`).join(", ")}
              </p>
            </li>
          );
        })}
      </ul>
      <dl className="mt-5 grid grid-cols-[1fr_auto] gap-y-1 border-t-2 border-violet-deep/15 pt-4">
        <dt>{t.cart.subtotal}</dt>
        <dd className="text-right tabular-nums">{formatPrice(totals.subtotalCents, locale)}</dd>
        <dt>{c.shipping(c.methods[method].name)}</dt>
        <dd className="text-right tabular-nums">{totals.shippingCents === 0 ? t.cart.free : formatPrice(totals.shippingCents, locale)}</dd>
        <dt className="type-display mt-2 text-2xl">{t.cart.total}</dt>
        <dd className="type-display mt-2 text-right text-2xl tabular-nums">{formatPrice(totals.totalCents, locale)}</dd>
      </dl>
    </div>
  );
}
