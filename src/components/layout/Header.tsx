"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href, switchLocalePath } from "@/i18n/routes";
import { useCart } from "@/stores/cart-store";
import { useFavorites } from "@/stores/favorites-store";
import { ui } from "@/stores/ui-store";
import { Logo } from "@/components/brand/Logo";
import { Icon } from "@/components/ui/Icon";
import { bump } from "@/lib/fx";

export function Header({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const pathname = usePathname() ?? `/${locale}`;
  const { lines, boxes, hydrated } = useCart();
  const favorites = useFavorites();
  const count = lines.reduce((n, l) => n + l.qty, 0) + boxes.reduce((n, b) => n + b.qty, 0);
  const nav = [
    { label: t.nav.shop, to: href(locale, "shop") },
    { label: t.nav.box, to: href(locale, "box") },
  ];
  const other: Locale = locale === "fr" ? "en" : "fr";

  // The badge jumps whenever the bag changes (not when the saved bag loads).
  const badge = useRef<HTMLSpanElement>(null);
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (!hydrated) return;
    if (last.current !== null && last.current !== count) bump(badge.current);
    last.current = count;
  }, [count, hydrated]);

  return (
    <header className="site-header sticky top-0 z-50 bg-cream transition-shadow duration-300">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-4 px-4 md:h-20 md:px-8">
        <Link href={href(locale, "home")} className="shrink-0 transition-transform duration-300 ease-[var(--ease-pop)] hover:-rotate-3 hover:scale-105" aria-label={t.nav.home}>
          <Logo className="w-[104px] md:w-[136px]" priority alt="ELYA" />
        </Link>

        <nav aria-label="Navigation principale" className="ml-6 hidden items-center gap-1 md:flex">
          {nav.map((item) => {
            const active = pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                href={item.to}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 font-display text-lg uppercase tracking-wide transition-colors ${
                  active ? "bg-violet text-cream-deep" : "hover:bg-cream-deep"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href={switchLocalePath(pathname, other)}
            hrefLang={other}
            className="hidden h-11 items-center rounded-full border-2 border-violet-deep px-3 text-sm font-bold uppercase md:inline-flex"
            aria-label={`${t.nav.language} : ${other === "fr" ? "Français" : "English"}`}
          >
            {other}
          </Link>
          <Link
            href={href(locale, "favorites")}
            className="relative hidden size-11 place-items-center rounded-full border-2 border-violet-deep md:grid"
            aria-label={`${t.nav.favorites} (${favorites.length})`}
          >
            <Icon name="heart" className="size-5" />
            {favorites.length > 0 && (
              <span key={favorites.length} className="fx-bump absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-pink text-[11px] font-bold text-cream-deep">
                {favorites.length}
              </span>
            )}
          </Link>
          <button
            type="button"
            data-cart-button
            onClick={ui.openCart}
            className="relative flex h-11 items-center gap-2 rounded-full border-2 border-violet-deep bg-violet px-4 font-bold text-cream-deep shadow-[0_3px_0_#35016D]"
            aria-label={`${t.nav.cart} (${count})`}
          >
            <Icon name="bag" className="size-5" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span
              ref={badge}
              className={`grid h-6 min-w-6 place-items-center rounded-full bg-lime px-1.5 text-xs font-black text-violet-deep tabular-nums ${hydrated ? "" : "opacity-0"}`}
            >
              {count}
            </span>
          </button>
          <button
            type="button"
            onClick={ui.openMenu}
            className="grid size-11 place-items-center rounded-full border-2 border-violet-deep md:hidden"
            aria-label={t.nav.openMenu}
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>
      <div aria-hidden="true" className="seal-edge rotate-180" style={{ ["--seal-color" as string]: "var(--color-cream)", marginBottom: "-14px" }} />
    </header>
  );
}
