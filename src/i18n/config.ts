export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "fr" || value === "en";
}

export function toLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : defaultLocale;
}

/** Text available in both languages. */
export type Localized<T = string> = Record<Locale, T>;

export const intlLocale: Record<Locale, string> = { fr: "fr-FR", en: "en-GB" };
