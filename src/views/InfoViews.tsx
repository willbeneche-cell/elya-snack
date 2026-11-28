import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href, type RouteName } from "@/i18n/routes";
import { countTodos, getFaq, getInfoPage, type Block, type InfoPageKey } from "@/content/info";
import { BrushStripes, Crown, Sparkle } from "@/components/brand/BrandArt";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/info/RichText";
import { FaqList } from "@/components/info/FaqList";

const INFO_PAGES: { key: InfoPageKey | "faq"; route: RouteName }[] = [
  { key: "faq", route: "faq" },
  { key: "shipping", route: "shipping" },
  { key: "legal", route: "legal" },
  { key: "terms", route: "terms" },
  { key: "privacy", route: "privacy" },
  { key: "cookies", route: "cookies" },
];

function InfoBanner({ title, lead, todos, locale }: { title: string; lead: string; todos?: number; locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <section className="relative -mt-[14px] overflow-hidden bg-violet pb-20 pt-16 text-cream-deep">
      <BrushStripes color="rgba(194,65,252,0.5)" count={6} seed={37} />
      <Sparkle className="twinkle absolute left-[8%] top-[22%] size-8" color="#E5FC2B" />
      <Sparkle className="twinkle absolute bottom-[22%] right-[9%] size-5" color="#FDE9D3" style={{ ["--tw-delay" as string]: "1.6s" } as CSSProperties} />
      <div className="relative mx-auto max-w-[1400px] px-4 text-center md:px-8">
        <h1 className="type-display type-outline type-slant text-[clamp(2.75rem,9vw,7rem)]">{title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg md:text-xl">{lead}</p>
        {todos ? (
          <p className="mt-6 inline-flex -rotate-2 items-center gap-2 rounded-full border-[3px] border-violet-deep bg-lime px-4 py-1.5 text-sm font-black text-violet-deep shadow-[0_4px_0_#35016D]">
            <Icon name="lock" className="size-4" />
            {t.info.todoCount(todos)}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/** The six practical pages, linked from every one of them. */
function InfoNav({ locale, current, variant }: { locale: Locale; current: InfoPageKey | "faq"; variant: "rail" | "chips" }) {
  const t = getDictionary(locale);
  if (variant === "chips") {
    return (
      <nav aria-label={t.info.more} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:hidden">
        {INFO_PAGES.map((p) => (
          <Link
            key={p.key}
            href={href(locale, p.route)}
            aria-current={p.key === current ? "page" : undefined}
            className={`flex h-11 shrink-0 items-center rounded-full border-2 border-violet-deep px-4 text-sm font-bold ${p.key === current ? "bg-violet-deep text-cream-deep" : "bg-cream-deep"}`}
          >
            {t.info.pages[p.key]}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label={t.info.more}>
      <p className="type-display text-xl">{t.info.more}</p>
      <ul className="mt-3 flex flex-col gap-1">
        {INFO_PAGES.map((p) => (
          <li key={p.key}>
            <Link
              href={href(locale, p.route)}
              aria-current={p.key === current ? "page" : undefined}
              className={`flex min-h-10 items-center gap-2 rounded-full px-3 font-semibold transition-colors ${p.key === current ? "bg-violet text-cream-deep" : "hover:bg-cream-deep"}`}
            >
              {p.key === current && <Sparkle className="size-3.5" color="#E5FC2B" />}
              {t.info.pages[p.key]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function BlockView({ block, locale }: { block: Block; locale: Locale }) {
  if ("p" in block)
    return (
      <p className="max-w-[68ch] leading-relaxed">
        <RichText text={block.p} locale={locale} />
      </p>
    );
  if ("note" in block)
    return (
      <p className="flex max-w-[68ch] gap-3 rounded-2xl border-[3px] border-violet-deep bg-lime p-4 font-semibold leading-snug">
        <Sparkle className="mt-0.5 size-5 shrink-0" color="#9110DD" />
        <span>
          <RichText text={block.note} locale={locale} />
        </span>
      </p>
    );
  if ("list" in block)
    return (
      <ul className="flex max-w-[68ch] flex-col gap-2">
        {block.list.map((item, i) => (
          <li key={i} className="flex gap-3 leading-relaxed">
            <Sparkle className="mt-1.5 size-3.5 shrink-0" color="#FC1E9A" />
            <span>
              <RichText text={item} locale={locale} />
            </span>
          </li>
        ))}
      </ul>
    );
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border-2 border-violet-deep/20 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
      {block.fields.map(([label, value], i) => (
        <div key={label} className="contents">
          <dt className={`bg-cream px-4 pt-3 text-sm font-bold sm:py-3 ${i ? "border-t-2 border-dashed border-violet-deep/15" : ""}`}>{label}</dt>
          <dd className={`bg-cream px-4 pb-3 sm:py-3 ${i ? "sm:border-t-2 sm:border-dashed sm:border-violet-deep/15" : ""}`}>
            <RichText text={value} locale={locale} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function InfoPageView({ locale, page }: { locale: Locale; page: InfoPageKey }) {
  const t = getDictionary(locale);
  const content = getInfoPage(locale, page);
  return (
    <>
      <InfoBanner title={content.title} lead={content.lead} todos={countTodos(content)} locale={locale} />
      <div className="mx-auto mt-10 max-w-[1400px] px-4 md:px-8">
        <InfoNav locale={locale} current={page} variant="chips" />
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:mt-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 flex flex-col gap-8">
              <nav aria-label={t.info.toc}>
                <p className="type-display text-xl">{t.info.toc}</p>
                <ol className="mt-3 flex flex-col gap-1 border-l-[3px] border-violet-deep/15">
                  {content.sections.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="-ml-[3px] block border-l-[3px] border-transparent py-1 pl-4 text-[0.95rem] font-semibold hover:border-violet hover:text-violet">
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <InfoNav locale={locale} current={page} variant="rail" />
            </div>
          </aside>
          <div className="flex flex-col gap-6">
            {content.sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} data-reveal="up" className="scroll-mt-28 rounded-[28px] border-[3px] border-violet-deep bg-cream-deep p-6 md:p-8">
                <h2 id={`${s.id}-title`} className="type-display text-[clamp(1.6rem,3vw,2.2rem)]">
                  {s.title}
                </h2>
                <div className="mt-5 flex flex-col gap-4">
                  {s.blocks.map((b, i) => (
                    <BlockView key={i} block={b} locale={locale} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export function FaqView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const groups = getFaq(locale);
  return (
    <>
      <InfoBanner title={t.info.faqTitle} lead={t.info.faqLead} locale={locale} />
      <div className="mx-auto mt-10 max-w-[1400px] px-4 md:px-8">
        <InfoNav locale={locale} current="faq" variant="chips" />
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:mt-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <InfoNav locale={locale} current="faq" variant="rail" />
            </div>
          </aside>
          <div>
            <Suspense fallback={<div className="h-96" aria-busy="true" />}>
              <FaqList locale={locale} groups={groups} />
            </Suspense>
            <div data-reveal="pop" className="relative mt-12 rounded-[28px] border-[3px] border-violet-deep bg-violet p-6 text-cream-deep shadow-[8px_8px_0_#35016D] md:p-8">
              <span data-reveal="drop" className="absolute -top-8 right-8 block w-16">
                <Crown className="w-full rotate-12" fill="#E5FC2B" />
              </span>
              <p className="type-display text-3xl">{t.info.faqMore}</p>
              <p className="mt-2 max-w-xl">{t.info.faqMoreText}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={href(locale, "shipping")} className="btn btn-lime">
                  {t.info.pages.shipping}
                </Link>
                <Link href={href(locale, "terms")} className="btn btn-ghost">
                  {t.info.pages.terms}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
