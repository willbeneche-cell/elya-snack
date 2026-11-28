import type { Locale } from "@/i18n/config";
import { formatPrice } from "@/domain/money";

export function Price({ cents, locale, className = "" }: { cents: number; locale: Locale; className?: string }) {
  return <span className={`tabular-nums ${className}`}>{formatPrice(cents, locale)}</span>;
}
