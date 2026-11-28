import { intlLocale, type Locale } from "@/i18n/config";

const formatters = new Map<string, Intl.NumberFormat>();

/** Formats euro cents: 290 -> "2,90 €" in French, "€2.90" in English. */
export function formatPrice(cents: number, locale: Locale): string {
  const key = intlLocale[locale];
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(key, { style: "currency", currency: "EUR" });
    formatters.set(key, f);
  }
  return f.format(cents / 100);
}

/** Price per kilogram in cents, rounded to the nearest cent. */
export function pricePerKgCents(priceCents: number, weightGrams: number): number {
  return Math.round((priceCents * 1000) / weightGrams);
}
