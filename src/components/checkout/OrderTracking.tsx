"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import { intlLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import { formatPrice } from "@/domain/money";
import { TRACKING_STEPS, trackingState, type OrderRecord } from "@/domain/order";
import { orders, useOrders } from "@/stores/orders-store";
import { ui } from "@/stores/ui-store";
import { Icon } from "@/components/ui/Icon";
import { Crown, Sparkle } from "@/components/brand/BrandArt";
import { OrderSummary } from "./OrderSummary";
import { burst } from "@/lib/fx";

export function OrderTracking({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const k = t.tracking;
  const params = useSearchParams();
  const id = params?.get("commande") ?? "";
  const thanks = params?.get("merci") === "1";
  const { list, hydrated } = useOrders();
  const [now, setNow] = useState(0);

  // The simulated journey advances on its own; refresh the clock every few seconds.
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  if (!hydrated || now === 0) return <div className="min-h-[50vh]" aria-busy="true" />;

  const order = id ? list.find((o) => o.id === id) : undefined;

  return (
    <div className="mx-auto max-w-[1100px] px-4 md:px-8">
      {id && order && <OrderDetail order={order} locale={locale} now={now} thanks={thanks} />}
      {id && !order && <p className="mt-12 rounded-3xl border-[3px] border-violet-deep bg-cream-deep p-5 text-lg">{k.notFound}</p>}
      {(!id || !order) && <OrderList list={list} locale={locale} now={now} />}
    </div>
  );
}

function OrderDetail({ order, locale, now, thanks }: { order: OrderRecord; locale: Locale; now: number; thanks: boolean }) {
  const t = getDictionary(locale);
  const k = t.tracking;
  const state = trackingState(order.createdAt, now);
  const currentIndex = TRACKING_STEPS.indexOf(state.current);
  const time = new Intl.DateTimeFormat(intlLocale[locale], { hour: "2-digit", minute: "2-digit" });
  const date = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "long", timeStyle: "short" });
  const card = useRef<HTMLDivElement>(null);

  // A burst of confetti greets a freshly confirmed (fictional) order.
  useEffect(() => {
    if (!thanks) return;
    const el = card.current;
    burst(el, { count: 22, spread: 320, size: 20 });
    const later = window.setTimeout(() => burst(el, { count: 14, spread: 220, size: 16 }), 260);
    return () => window.clearTimeout(later);
  }, [thanks, order.id]);

  return (
    <div className="mt-12">
      {thanks && (
        <p className="mb-6 flex items-center gap-3 text-xl font-bold" role="status">
          <Sparkle className="size-6" color="#9110DD" />
          {k.thanks}
        </p>
      )}
      <div ref={card} className="relative rounded-[32px] border-[3px] border-violet-deep bg-violet p-6 text-cream-deep shadow-[10px_10px_0_#35016D] md:p-10">
        <span data-reveal="drop" className="absolute -top-10 right-8 block w-20" style={{ ["--reveal-delay" as string]: "200ms" } as CSSProperties}>
          <Crown className="w-full rotate-6" fill="#E5FC2B" />
        </span>
        <p className="font-semibold opacity-85">{k.number}</p>
        <div className="mt-1 flex flex-wrap items-center gap-4">
          <p className="type-display text-[clamp(2rem,6vw,4rem)] tabular-nums tracking-wide" data-order-id>
            {order.id}
          </p>
          <button
            type="button"
            className="flex min-h-11 items-center gap-2 rounded-full border-2 border-cream-deep px-4 text-sm font-bold hover:bg-cream-deep hover:text-violet-deep"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(order.id);
                ui.toast(k.copied);
              } catch {
                ui.toast(order.id);
              }
            }}
          >
            <Icon name="copy" className="size-4" />
            {k.copy}
          </button>
        </div>
        <p className="mt-2 opacity-85">{k.placedOn(date.format(order.createdAt))}</p>

        <ol className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-0 md:grid-cols-4">
          {TRACKING_STEPS.map((step, i) => {
            const reached = i <= currentIndex;
            const current = i === currentIndex;
            return (
              <li key={step} className="relative flex gap-4 pb-6 md:flex-col md:gap-3 md:pb-0" aria-current={current ? "step" : undefined}>
                {i < TRACKING_STEPS.length - 1 && (
                  <span aria-hidden="true" className={`absolute left-[21px] top-11 h-[calc(100%-44px)] w-1 rounded md:left-11 md:top-[21px] md:h-1 md:w-[calc(100%-44px)] ${i < currentIndex ? "bg-lime" : "bg-cream-deep/25"}`} />
                )}
                <span
                  className={`relative grid size-11 shrink-0 place-items-center rounded-full border-[3px] ${reached ? "border-lime bg-lime text-violet-deep" : "border-cream-deep/40 text-cream-deep/60"} ${current && !state.done ? "animate-[pop_1.6s_ease-in-out_infinite]" : ""}`}
                  aria-hidden="true"
                >
                  {reached ? <Icon name={step === "shipped" || step === "delivered" ? "truck" : "check"} className="size-5" /> : <span className="type-display">{i + 1}</span>}
                </span>
                <span>
                  <span className={`type-display block text-xl ${reached ? "" : "opacity-60"}`}>{k.steps[step]}</span>
                  <span className="text-sm tabular-nums opacity-80">{reached ? time.format(state.reachedAt[step]) : "…"}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-6 max-w-2xl text-sm opacity-85">{k.simulated}</p>
      </div>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="tr-contents" className="rounded-[28px] border-[3px] border-violet-deep bg-cream-deep p-6">
          <h2 id="tr-contents" className="type-display mb-5 text-3xl">
            {k.contents}
          </h2>
          <OrderSummary locale={locale} lines={order.lines} boxes={order.boxes} totals={order.totals} method={order.method} />
        </section>
        <div className="flex flex-col gap-4">
          <p className="flex gap-3 rounded-2xl border-2 border-dashed border-violet-deep/50 p-4 text-[0.95rem]">
            <Icon name="lock" className="mt-0.5 size-5 shrink-0" />
            {k.noData}
          </p>
          <Link href={href(locale, "shop")} className="btn btn-primary">
            {k.continue}
          </Link>
          <Link href={href(locale, "tracking")} className="btn btn-ghost">
            {k.allOrders}
          </Link>
        </div>
      </div>
    </div>
  );
}

function OrderList({ list, locale, now }: { list: readonly OrderRecord[]; locale: Locale; now: number }) {
  const t = getDictionary(locale);
  const k = t.tracking;
  const date = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium", timeStyle: "short" });
  return (
    <section aria-labelledby="tr-list" className="mt-14">
      <h2 id="tr-list" className="type-display type-outline type-slant text-[clamp(2.25rem,6vw,4rem)]">
        {k.listTitle}
      </h2>
      {list.length === 0 ? (
        <div className="mt-6">
          <p className="text-lg">{k.listEmpty}</p>
          <Link href={href(locale, "shop")} className="btn btn-primary mt-6">
            {t.cart.emptyCta}
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-8 flex flex-col gap-3">
            {list.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border-[3px] border-violet-deep bg-cream-deep p-4">
                <span className="type-display text-2xl tabular-nums">{o.id}</span>
                <span className="text-sm">{date.format(o.createdAt)}</span>
                <span className="rounded-full bg-violet px-3 py-0.5 text-sm font-bold text-cream-deep">{k.steps[trackingState(o.createdAt, now).current]}</span>
                <span className="ml-auto font-bold tabular-nums">{formatPrice(o.totals.totalCents, locale)}</span>
                <Link href={`${href(locale, "tracking")}?commande=${o.id}`} className="btn btn-ghost min-h-11 px-4 text-sm">
                  {k.view}
                  <span className="sr-only"> : {o.id}</span>
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="mt-6 text-sm font-bold underline underline-offset-4"
            onClick={() => {
              orders.clear();
              ui.toast(k.cleared);
            }}
          >
            {k.clear}
          </button>
        </>
      )}
    </section>
  );
}
