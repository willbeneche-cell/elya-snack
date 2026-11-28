import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { OrderTracking } from "@/components/checkout/OrderTracking";

function PageTitle({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-10 md:px-8 md:pt-14">
      <h1 className="type-display type-outline type-slant text-[clamp(3rem,9vw,6.5rem)]">{title}</h1>
    </div>
  );
}

export function CheckoutView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <>
      <PageTitle title={t.checkout.title} />
      <CheckoutFlow locale={locale} />
    </>
  );
}

export function TrackingView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <>
      <PageTitle title={t.tracking.title} />
      <Suspense fallback={<div className="min-h-[50vh]" aria-busy="true" />}>
        <OrderTracking locale={locale} />
      </Suspense>
    </>
  );
}
