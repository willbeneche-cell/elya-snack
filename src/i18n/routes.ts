import type { Locale } from "./config";

/**
 * Localized URLs. French paths are the real folders under app/[locale];
 * English paths are mapped to them by rewrites in next.config.ts.
 */
const segments = {
  shop: { fr: "boutique", en: "shop" },
  product: { fr: "produits", en: "products" },
  favorites: { fr: "favoris", en: "favorites" },
  box: { fr: "box", en: "box" },
  checkout: { fr: "commande", en: "checkout" },
  tracking: { fr: "suivi", en: "tracking" },
  faq: { fr: "faq", en: "faq" },
  shipping: { fr: "livraison-retours", en: "shipping-returns" },
  legal: { fr: "mentions-legales", en: "legal-notice" },
  terms: { fr: "cgv", en: "terms" },
  privacy: { fr: "confidentialite", en: "privacy" },
  cookies: { fr: "cookies", en: "cookies" },
} as const;

export type RouteName = "home" | keyof typeof segments;

export function href(locale: Locale, route: RouteName, param?: string): string {
  if (route === "home") return `/${locale}`;
  const base = `/${locale}/${segments[route][locale]}`;
  return param ? `${base}/${param}` : base;
}

/** Same page in the other language, used by the language switch. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return `/${to}`;
  parts[0] = to;
  if (parts[1]) {
    for (const seg of Object.values(segments)) {
      if (parts[1] === seg.fr || parts[1] === seg.en) {
        parts[1] = seg[to];
        break;
      }
    }
  }
  return `/${parts.join("/")}`;
}

/** Inverse of href(): which route a pathname points to (used by the preview router and tests). */
export function matchRoute(pathname: string): { locale: string; route: RouteName | "unknown"; param?: string } {
  const [locale = "", seg, param] = pathname.split("/").filter(Boolean);
  if (!seg) return { locale, route: "home" };
  for (const [name, s] of Object.entries(segments)) {
    if (seg === s.fr || seg === s.en) return { locale, route: name as RouteName, param };
  }
  return { locale, route: "unknown" };
}
