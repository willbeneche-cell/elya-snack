"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import { categories, type Category } from "@/content/products";
import { queryProducts, sortKeys, suggest, type SortKey } from "@/domain/search";
import { formatPrice } from "@/domain/money";
import { ProductTile } from "@/components/product/ProductTile";
import { PackImage } from "@/components/product/PackImage";
import { Icon } from "@/components/ui/Icon";

const PRICE_MIN = 290;
const PRICE_MAX = 390;

export function ShopExplorer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const router = useRouter();
  const pathname = usePathname() ?? href(locale, "shop");
  const params = useSearchParams();
  const listId = useId();

  const q = params?.get("q") ?? "";
  const catParam = params?.get("cat");
  const category: Category | "all" = categories.includes(catParam as Category) ? (catParam as Category) : "all";
  const sortParam = params?.get("sort") as SortKey | null;
  const sort: SortKey = sortParam && sortKeys.includes(sortParam) ? sortParam : "featured";
  const maxParam = Number(params?.get("max"));
  const maxPriceCents = Number.isFinite(maxParam) && maxParam >= PRICE_MIN && maxParam <= PRICE_MAX ? maxParam : PRICE_MAX;

  const [draft, setDraft] = useState(q);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params?.toString() ?? "");
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const results = useMemo(() => queryProducts({ q, category, maxPriceCents, sort }, locale, t.categories), [q, category, maxPriceCents, sort, locale, t.categories]);
  const suggestions = useMemo(() => suggest(draft, locale, t.categories), [draft, locale, t.categories]);
  const filtersActive = q !== "" || category !== "all" || maxPriceCents !== PRICE_MAX || sort !== "featured";

  return (
    <div>
      <div className="relative z-20 mx-auto max-w-2xl">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            update({ q: draft.trim() || null });
          }}
        >
          <label htmlFor={`${listId}-input`} className="sr-only">{t.shop.searchLabel}</label>
          <div className="flex items-center gap-2 rounded-full border-[3px] border-violet-deep bg-cream-deep py-1.5 pl-5 pr-1.5 shadow-[0_5px_0_#35016D]">
            <Icon name="search" className="size-6 shrink-0" />
            <input
              id={`${listId}-input`}
              type="search"
              value={draft}
              autoComplete="off"
              placeholder={t.shop.search}
              role="combobox"
              aria-expanded={open && draft.trim() !== ""}
              aria-controls={`${listId}-list`}
              aria-autocomplete="list"
              aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
              onChange={(e) => {
                setDraft(e.target.value);
                setOpen(true);
                setActive(-1);
                if (e.target.value === "") update({ q: null });
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => window.setTimeout(() => setOpen(false), 150)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((i) => Math.min(suggestions.length - 1, i + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((i) => Math.max(-1, i - 1));
                } else if (e.key === "Enter" && active >= 0) {
                  const picked = suggestions[active];
                  if (!picked) return;
                  e.preventDefault();
                  router.push(href(locale, "product", picked.slug));
                } else if (e.key === "Escape") {
                  setOpen(false);
                }
              }}
              className="h-12 min-w-0 flex-1 bg-transparent text-lg placeholder:text-violet-deep/55 focus:outline-none"
            />
            <button type="submit" className="btn btn-primary min-h-11 shrink-0 px-5 shadow-none">
              {t.shop.searchLabel}
            </button>
          </div>
        </form>
        {open && draft.trim() !== "" && (
          <div className="absolute inset-x-3 top-full mt-3 overflow-hidden rounded-3xl border-[3px] border-violet-deep bg-cream-deep shadow-[0_8px_0_#35016D]">
            <p className="px-5 pt-3 text-xs font-bold uppercase tracking-wide opacity-70">{t.shop.suggestions}</p>
            {suggestions.length === 0 ? (
              <p className="px-5 pb-4 pt-2">{t.shop.noSuggestion}</p>
            ) : (
              <ul id={`${listId}-list`} role="listbox" className="py-2">
                {suggestions.map((p, i) => (
                  <li key={p.slug} id={`${listId}-opt-${i}`} role="option" aria-selected={i === active}>
                    <Link
                      href={href(locale, "product", p.slug)}
                      className={`flex items-center gap-4 px-5 py-2 ${i === active ? "bg-lime" : "hover:bg-cream"}`}
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      <span className="grid w-10 place-items-center rounded-lg p-1" style={{ background: p.theme.bg }}>
                        <PackImage slug={p.slug} name={p.name} sizes="40px" decorative className="drop-shadow-none" />
                      </span>
                      <span className="type-display text-xl">{p.shortName}</span>
                      <span className="ml-auto text-sm tabular-nums">{formatPrice(p.priceCents, locale)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="mt-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0" role="group" aria-label="Catégories">
          {(["all", ...categories] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => update({ cat: c === "all" ? null : c })}
              className={`chip h-11 shrink-0 rounded-full border-2 border-violet-deep px-5 font-display text-lg uppercase transition-colors ${
                category === c ? "bg-violet-deep text-cream-deep" : "bg-cream-deep hover:bg-lime"
              }`}
            >
              {c === "all" ? t.shop.all : t.categories[c]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-3 text-sm font-semibold">
            {t.shop.maxPrice}
            <input
              type="range"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={10}
              value={maxPriceCents}
              onChange={(e) => update({ max: Number(e.target.value) === PRICE_MAX ? null : e.target.value })}
              className="w-32 accent-violet"
            />
            <span className="w-16 tabular-nums">{formatPrice(maxPriceCents, locale)}</span>
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            {t.shop.sort}
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
              className="h-11 rounded-full border-2 border-violet-deep bg-cream-deep px-4 font-semibold"
            >
              {sortKeys.map((k) => (
                <option key={k} value={k}>
                  {t.shop.sortOptions[k]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="font-semibold" aria-live="polite">
          {t.shop.results(results.length)}
        </p>
        {filtersActive && (
          <button
            type="button"
            className="text-sm font-bold underline underline-offset-4"
            onClick={() => {
              setDraft("");
              router.replace(pathname, { scroll: false });
            }}
          >
            {t.shop.reset}
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-[28px] border-[3px] border-dashed border-violet-deep p-12 text-center">
          <p className="type-display text-3xl">{t.shop.empty}</p>
          <button
            type="button"
            className="btn btn-lime mt-6"
            onClick={() => {
              setDraft("");
              router.replace(pathname, { scroll: false });
            }}
          >
            {t.shop.reset}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((p, i) => (
            <ProductTile key={p.slug} product={p} locale={locale} priority={i < 4} />
          ))}
        </div>
      )}
    </div>
  );
}
