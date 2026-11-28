import type { Locale } from "@/i18n/config";
import { products, type Category, type Product } from "@/content/products";

/** Lower case, no accents, single spaces: "Épicé  Sour" -> "epice sour". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9& ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function haystack(p: Product, locale: Locale, categoryLabel: string): { name: string; rest: string } {
  return {
    name: normalize(`${p.shortName} ${p.name}`),
    rest: normalize([categoryLabel, p.sticker, p.tagline[locale], p.description[locale], ...p.tags].join(" ")),
  };
}

/**
 * Scores a product against a query. Every word of the query must match
 * somewhere; matches at the start of the name weigh most.
 */
export function scoreProduct(p: Product, query: string, locale: Locale, categoryLabel = ""): number {
  const q = normalize(query);
  if (!q) return 1;
  const { name, rest } = haystack(p, locale, categoryLabel);
  let score = 0;
  for (const word of q.split(" ")) {
    if (name.startsWith(word)) score += 6;
    else if (name.split(" ").some((w) => w.startsWith(word))) score += 4;
    else if (name.includes(word)) score += 3;
    else if (rest.split(" ").some((w) => w.startsWith(word))) score += 2;
    else if (rest.includes(word)) score += 1;
    else return 0;
  }
  return score;
}

export type SortKey = "featured" | "price-asc" | "price-desc" | "name";
export const sortKeys: SortKey[] = ["featured", "price-asc", "price-desc", "name"];

export type ShopQuery = {
  q?: string;
  category?: Category | "all";
  maxPriceCents?: number;
  sort?: SortKey;
};

export function queryProducts(
  query: ShopQuery,
  locale: Locale,
  categoryLabels: Record<Category, string>,
  list: Product[] = products,
): Product[] {
  const { q = "", category = "all", maxPriceCents, sort = "featured" } = query;
  const scored = list
    .filter((p) => category === "all" || p.category === category)
    .filter((p) => maxPriceCents === undefined || p.priceCents <= maxPriceCents)
    .map((p) => ({ p, s: scoreProduct(p, q, locale, categoryLabels[p.category]) }))
    .filter((x) => x.s > 0);

  const byFeatured = (a: Product, b: Product) => a.featuredRank - b.featuredRank;
  scored.sort((a, b) => {
    if (q.trim() && sort === "featured" && b.s !== a.s) return b.s - a.s;
    switch (sort) {
      case "price-asc":
        return a.p.priceCents - b.p.priceCents || byFeatured(a.p, b.p);
      case "price-desc":
        return b.p.priceCents - a.p.priceCents || byFeatured(a.p, b.p);
      case "name":
        return a.p.shortName.localeCompare(b.p.shortName);
      default:
        return byFeatured(a.p, b.p);
    }
  });
  return scored.map((x) => x.p);
}

/** Up to `limit` product suggestions for the search box. */
export function suggest(q: string, locale: Locale, categoryLabels: Record<Category, string>, limit = 5): Product[] {
  if (!normalize(q)) return [];
  return queryProducts({ q }, locale, categoryLabels).slice(0, limit);
}

/** Products of the same category first, then the closest prices. */
export function relatedProducts(product: Product, limit = 3, list: Product[] = products): Product[] {
  return list
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => {
      const ca = a.category === product.category ? 0 : 1;
      const cb = b.category === product.category ? 0 : 1;
      return ca - cb || Math.abs(a.priceCents - product.priceCents) - Math.abs(b.priceCents - product.priceCents) || a.featuredRank - b.featuredRank;
    })
    .slice(0, limit);
}
