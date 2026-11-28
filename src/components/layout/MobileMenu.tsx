"use client";

import Link from "next/link";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href, switchLocalePath } from "@/i18n/routes";
import { useDialog } from "@/lib/use-dialog";
import { ui, useUi } from "@/stores/ui-store";
import { BrushStripes, Crown, Sparkle } from "@/components/brand/BrandArt";
import { Icon } from "@/components/ui/Icon";

export function MobileMenu({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const { menuOpen } = useUi();
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname() ?? `/${locale}`;
  useDialog(menuOpen, ui.closeMenu, panel);
  const links = [
    { label: t.nav.shop, to: href(locale, "shop") },
    { label: t.nav.box, to: href(locale, "box") },
    { label: t.nav.favorites, to: href(locale, "favorites") },
  ];
  return (
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      hidden={!menuOpen}
      className="animate-menu-in fixed inset-0 z-[60] overflow-hidden bg-violet text-cream-deep md:hidden"
    >
      <BrushStripes color="rgba(194,65,252,0.55)" count={6} seed={3} />
      <div className="relative flex h-full flex-col px-6 pb-10 pt-4">
        <div className="flex items-center justify-between">
          <Crown className="w-12" fill="#E5FC2B" />
          <button type="button" onClick={ui.closeMenu} className="grid size-12 place-items-center rounded-full border-2 border-cream-deep" aria-label={t.nav.closeMenu}>
            <Icon name="close" />
          </button>
        </div>
        <nav className="mt-10 flex flex-col gap-3" aria-label="Menu">
          {links.map((l, i) => (
            <Link
              key={l.to}
              href={l.to}
              onClick={ui.closeMenu}
              className="type-display type-outline text-[clamp(2.75rem,12.5vw,4.5rem)] transition-transform active:scale-95"
              style={{ transform: `rotate(${i % 2 ? 2 : -3}deg)`, transformOrigin: "left" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex items-center justify-between">
          <p className="font-script text-3xl">Too good to be ordinary.</p>
          <Sparkle className="size-8" color="#E5FC2B" />
        </div>
        <div className="mt-6 flex gap-2">
          {(["fr", "en"] as const).map((l) => (
            <Link
              key={l}
              href={switchLocalePath(pathname, l)}
              onClick={ui.closeMenu}
              hrefLang={l}
              aria-current={l === locale ? "true" : undefined}
              className={`grid h-12 min-w-16 place-items-center rounded-full border-2 border-cream-deep px-4 font-bold uppercase ${l === locale ? "bg-cream-deep text-violet-deep" : ""}`}
            >
              {l}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
