"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import { computeTotals, SHIPPING, type ShippingMethod } from "@/domain/cart";
import { formatPrice } from "@/domain/money";
import { COUNTRIES, createOrder, DEMO_CONTACT, EMPTY_CONTACT, validateContact, type ContactErrors, type ContactForm } from "@/domain/order";
import { cart, useCart } from "@/stores/cart-store";
import { orders } from "@/stores/orders-store";
import { Icon } from "@/components/ui/Icon";
import { OrderSummary } from "./OrderSummary";

type Step = 1 | 2 | 3;
type FieldName = Exclude<keyof ContactForm, "country">;

/**
 * Demo checkout. Contact details live in component state only: they are never
 * written to storage, never sent anywhere, and are wiped when the order is placed.
 */
export function CheckoutFlow({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const c = t.checkout;
  const router = useRouter();
  const { lines, boxes, hydrated } = useCart();
  const [step, setStep] = useState<Step>(1);
  const [reached, setReached] = useState<Step>(1);
  const [contact, setContact] = useState<ContactForm>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [method, setMethod] = useState<ShippingMethod>("standard");
  const [ack, setAck] = useState(false);
  const [ackError, setAckError] = useState(false);
  const [placing, setPlacing] = useState(false);
  const headings = [useRef<HTMLHeadingElement>(null), useRef<HTMLHeadingElement>(null), useRef<HTMLHeadingElement>(null)] as const;
  const ackRef = useRef<HTMLInputElement>(null);
  const moved = useRef(false);

  // Move focus to the step that just opened so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (!moved.current) return;
    const h = headings[step - 1]?.current;
    h?.focus({ preventScroll: true });
    h?.closest("section")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const go = (next: Step) => {
    moved.current = true;
    setStep(next);
    setReached((r) => (next > r ? next : r));
  };

  if (!hydrated || placing) return <div className="mx-auto min-h-[60vh] max-w-[1400px]" aria-busy="true" />;

  if (lines.length === 0 && boxes.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h2 className="type-display text-4xl">{c.emptyTitle}</h2>
        <p className="mt-3 text-lg">{c.emptyText}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={href(locale, "shop")} className="btn btn-primary">
            {t.cart.emptyCta}
          </Link>
          <Link href={href(locale, "box")} className="btn btn-ghost">
            {t.nav.box}
          </Link>
        </div>
      </div>
    );
  }

  const totals = computeTotals(lines, method, boxes);
  const standardShipping = computeTotals(lines, "standard", boxes).shippingCents;
  const errorCount = Object.keys(errors).length;
  const country = c.countries[contact.country as keyof typeof c.countries] ?? contact.country;

  const submitContact = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateContact(contact);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`co-${first}`)?.focus();
      return;
    }
    go(2);
  };

  const update = (name: keyof ContactForm, value: string) => {
    const next = { ...contact, [name]: value };
    setContact(next);
    if (errors[name]) {
      setErrors((prev) => {
        const rest = { ...prev };
        delete rest[name];
        const still = validateContact(next)[name];
        return still ? { ...rest, [name]: still } : rest;
      });
    }
  };

  const place = () => {
    if (!ack) {
      setAckError(true);
      ackRef.current?.focus();
      return;
    }
    setPlacing(true);
    const order = createOrder(lines, boxes, method, Date.now());
    orders.place(order);
    cart.clear();
    setContact(EMPTY_CONTACT);
    router.push(`${href(locale, "tracking")}?commande=${order.id}&merci=1`);
  };

  const field = (name: FieldName, opts: { type?: string; wide?: boolean; inputMode?: "numeric" | "email" } = {}) => {
    const err = errors[name];
    return (
      <div className={opts.wide ? "sm:col-span-2" : undefined}>
        <label htmlFor={`co-${name}`} className="mb-1 block text-sm font-bold">
          {c.fields[name]}
        </label>
        <input
          id={`co-${name}`}
          name={name}
          type={opts.type ?? "text"}
          inputMode={opts.inputMode}
          autoComplete="off"
          value={contact[name]}
          onChange={(e) => update(name, e.target.value)}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `co-${name}-error` : undefined}
          className={`h-12 w-full rounded-xl border-[3px] bg-cream px-3 text-base outline-none transition-colors focus-visible:border-violet focus-visible:ring-4 focus-visible:ring-violet/25 ${err ? "border-red" : "border-violet-deep"}`}
        />
        {err && (
          <p id={`co-${name}-error`} className="mt-1 text-sm font-semibold text-red">
            {c.errors[err]}
          </p>
        )}
      </div>
    );
  };

  const summary = <OrderSummary locale={locale} lines={lines} boxes={boxes} totals={totals} method={method} />;

  return (
    <div className="mx-auto max-w-[1400px] px-4 md:px-8">
      <div className="mt-10 flex flex-col gap-1 rounded-3xl border-[3px] border-violet-deep bg-lime p-4 md:flex-row md:items-center md:gap-4 md:p-5">
        <Icon name="lock" className="size-7 shrink-0" />
        <p>
          <strong className="font-black">{c.demoTitle}.</strong> {c.demoText}
        </p>
      </div>

      <details className="group mt-6 rounded-3xl border-[3px] border-violet-deep bg-cream-deep lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-bold">
          {c.showSummary(formatPrice(totals.totalCents, locale))}
          <Icon name="plus" className="size-5 transition-transform group-open:rotate-45" />
        </summary>
        <div className="px-5 pb-5">{summary}</div>
      </details>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:mt-10 lg:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-col gap-5">
          <StepCard
            n={1}
            title={c.steps.contact}
            label={c.stepLabel(1)}
            active={step === 1}
            done={reached > 1}
            onEdit={() => go(1)}
            editLabel={c.edit}
            headingRef={headings[0]}
            summary={
              <p>
                {contact.firstName} {contact.lastName}, {contact.email}
                <br />
                {contact.address}, {contact.postcode} {contact.city}, {country}
              </p>
            }
          >
            <form noValidate onSubmit={submitContact} autoComplete="off">
              <div className="mb-5 flex flex-col items-start gap-3 rounded-2xl border-2 border-dashed border-violet-deep/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm">{c.fakeHint}</p>
                <button
                  type="button"
                  className="btn btn-lime min-h-11 shrink-0 px-4 text-sm"
                  onClick={() => {
                    setContact(DEMO_CONTACT);
                    setErrors({});
                  }}
                >
                  {c.fillDemo}
                </button>
              </div>
              {errorCount > 0 && (
                <p role="alert" className="mb-4 rounded-xl border-2 border-red bg-red/10 px-3 py-2 font-bold text-red">
                  {c.errorSummary(errorCount)}
                </p>
              )}
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                {field("firstName")}
                {field("lastName")}
                {field("email", { type: "email", wide: true, inputMode: "email" })}
                {field("address", { wide: true })}
                {field("postcode")}
                {field("city")}
                <div className="sm:col-span-2">
                  <label htmlFor="co-country" className="mb-1 block text-sm font-bold">
                    {c.fields.country}
                  </label>
                  <select
                    id="co-country"
                    value={contact.country}
                    onChange={(e) => update("country", e.target.value)}
                    className="h-12 w-full rounded-xl border-[3px] border-violet-deep bg-cream px-3 text-base outline-none focus-visible:ring-4 focus-visible:ring-violet/25"
                  >
                    {COUNTRIES.map((code) => (
                      <option key={code} value={code}>
                        {c.countries[code]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary mt-6 w-full sm:w-auto">
                {c.continueShipping}
              </button>
            </form>
          </StepCard>

          <StepCard
            n={2}
            title={c.steps.shipping}
            label={c.stepLabel(2)}
            active={step === 2}
            done={reached > 2}
            onEdit={() => go(2)}
            editLabel={c.edit}
            headingRef={headings[1]}
            summary={
              <p>
                {c.methods[method].name}, {c.methods[method].eta}, {totals.shippingCents === 0 ? t.cart.free : formatPrice(totals.shippingCents, locale)}
              </p>
            }
          >
            <fieldset>
              <legend className="sr-only">{c.steps.shipping}</legend>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                {(["standard", "express"] as const).map((m) => {
                  const price = m === "express" ? SHIPPING.expressCents : standardShipping;
                  return (
                    <label
                      key={m}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border-[3px] border-violet-deep p-4 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-violet/30 ${method === m ? "bg-lime" : "bg-cream hover:bg-cream-deep"}`}
                    >
                      <input type="radio" name="shipping" value={m} checked={method === m} onChange={() => setMethod(m)} className="mt-1.5 size-5 accent-[#35016D]" />
                      <span className="flex-1">
                        <span className="type-display flex items-center gap-2 text-2xl">
                          {m === "express" && <Icon name="truck" className="size-6" />}
                          {c.methods[m].name}
                        </span>
                        <span className="block text-sm">{c.methods[m].eta}</span>
                        {m === "standard" && <span className="mt-1 block text-sm font-semibold">{c.freeFrom(formatPrice(SHIPPING.freeStandardFromCents, locale))}</span>}
                      </span>
                      <span className="font-bold tabular-nums">{price === 0 ? t.cart.free : formatPrice(price, locale)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <button type="button" className="btn btn-primary mt-6 w-full sm:w-auto" onClick={() => go(3)}>
              {c.continueReview}
            </button>
          </StepCard>

          <StepCard n={3} title={c.steps.review} label={c.stepLabel(3)} active={step === 3} done={false} onEdit={() => go(3)} editLabel={c.edit} headingRef={headings[2]}>
            <div className="flex flex-col gap-5">
              <div className="flex gap-3 rounded-2xl border-2 border-dashed border-violet-deep/60 p-4">
                <Icon name="lock" className="mt-0.5 size-6 shrink-0" />
                <div>
                  <p className="font-black">{c.paymentTitle}</p>
                  <p className="text-sm">{c.paymentText}</p>
                </div>
              </div>
              <div>
                <label className="flex cursor-pointer items-start gap-3 font-semibold">
                  <input
                    ref={ackRef}
                    type="checkbox"
                    checked={ack}
                    onChange={(e) => {
                      setAck(e.target.checked);
                      if (e.target.checked) setAckError(false);
                    }}
                    aria-invalid={ackError ? true : undefined}
                    aria-describedby={ackError ? "co-ack-error" : undefined}
                    className="mt-1 size-5 shrink-0 accent-[#35016D]"
                  />
                  {c.acknowledge}
                </label>
                {ackError && (
                  <p id="co-ack-error" role="alert" className="mt-2 text-sm font-bold text-red">
                    {c.acknowledgeError}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="type-display text-3xl tabular-nums">{formatPrice(totals.totalCents, locale)}</p>
                <button type="button" className="btn btn-primary text-lg" onClick={place}>
                  {c.place}
                </button>
              </div>
            </div>
          </StepCard>
        </div>

        <aside aria-labelledby="co-summary" className="hidden rounded-[28px] border-[3px] border-violet-deep bg-cream-deep p-6 shadow-[6px_6px_0_#35016D] lg:sticky lg:top-28 lg:block">
          <h2 id="co-summary" className="type-display mb-5 text-3xl">
            {c.summary}
          </h2>
          {summary}
        </aside>
      </div>
    </div>
  );
}

function StepCard({
  n,
  title,
  label,
  active,
  done,
  onEdit,
  editLabel,
  headingRef,
  summary,
  children,
}: {
  n: number;
  title: string;
  label: string;
  active: boolean;
  done: boolean;
  onEdit: () => void;
  editLabel: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  summary?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`co-step-${n}`}
      className={`scroll-mt-28 rounded-[28px] border-[3px] border-violet-deep p-5 transition-shadow md:p-7 ${active ? "bg-cream-deep shadow-[6px_6px_0_#35016D]" : "bg-cream"} ${!active && !done ? "opacity-55" : ""}`}
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className={`type-display grid size-11 shrink-0 place-items-center rounded-full border-[3px] border-violet-deep text-xl ${done && !active ? "bg-lime" : active ? "bg-violet text-cream-deep" : ""}`}
        >
          {done && !active ? <Icon name="check" className="size-5" /> : n}
        </span>
        <h2 id={`co-step-${n}`} ref={headingRef} tabIndex={-1} className="type-display flex-1 text-2xl outline-none md:text-3xl">
          <span className="sr-only">{label} : </span>
          {title}
        </h2>
        {done && !active && (
          <button type="button" onClick={onEdit} className="min-h-11 px-2 text-sm font-bold underline underline-offset-4">
            {editLabel}
            <span className="sr-only"> : {title}</span>
          </button>
        )}
      </div>
      {done && !active && summary && <div className="mt-3 text-[0.95rem] md:pl-15">{summary}</div>}
      {active && <div className="step-open mt-6">{children}</div>}
    </section>
  );
}
