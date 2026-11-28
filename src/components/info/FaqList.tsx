"use client";

import { useId, useMemo, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { FaqGroup } from "@/content/info";
import { normalize } from "@/domain/search";
import { Icon } from "@/components/ui/Icon";

/** Searchable FAQ: category chips plus a live text filter, answers in native accordions. */
export function FaqList({ locale, groups }: { locale: Locale; groups: FaqGroup[] }) {
  const t = getDictionary(locale);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string>("all");
  const searchId = useId();

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    return groups
      .filter((g) => group === "all" || g.id === group)
      .map((g) => ({ ...g, items: q ? g.items.filter((it) => normalize(`${it.q} ${it.a}`).includes(q)) : g.items }))
      .filter((g) => g.items.length > 0);
  }, [groups, group, query]);
  const total = visible.reduce((n, g) => n + g.items.length, 0);

  return (
    <div>
      <label htmlFor={searchId} className="sr-only">
        {t.info.faqSearch}
      </label>
      <div className="relative">
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2" />
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.info.faqSearch}
          className="h-14 w-full rounded-full border-[3px] border-violet-deep bg-cream-deep pl-12 pr-5 text-lg outline-none transition-shadow focus-visible:shadow-[0_5px_0_#35016D]"
        />
      </div>
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label={t.info.faqTitle}>
        {[{ id: "all", title: t.info.faqAll }, ...groups].map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={group === g.id}
            onClick={() => setGroup(g.id)}
            className={`chip h-11 shrink-0 rounded-full border-2 border-violet-deep px-4 font-display text-base uppercase transition-colors ${group === g.id ? "bg-violet-deep text-cream-deep" : "bg-cream-deep hover:bg-lime"}`}
          >
            {g.title}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm font-semibold" aria-live="polite">
        {t.info.faqResults(total)}
      </p>
      <div className="mt-4 flex flex-col gap-10">
        {visible.map((g) => (
          <section key={g.id} aria-labelledby={`faq-${g.id}`}>
            <h2 id={`faq-${g.id}`} data-reveal="stamp" className="type-display type-outline type-slant text-[clamp(2rem,5vw,3.25rem)]">
              {g.title}
            </h2>
            <div className="mt-5 flex flex-col gap-3">
              {g.items.map((it) => (
                <details key={it.q} data-reveal="up" className="faq group rounded-3xl border-[3px] border-violet-deep bg-cream-deep transition-shadow open:shadow-[6px_6px_0_#35016D]">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-lg font-bold">
                    {it.q}
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-violet-deep bg-cream transition-[rotate,background-color] duration-300 ease-[var(--ease-pop)] group-open:rotate-45 group-open:bg-lime">
                      <Icon name="plus" className="size-4" />
                    </span>
                  </summary>
                  <p className="faq-answer max-w-[68ch] px-5 pb-5 leading-relaxed">{it.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
