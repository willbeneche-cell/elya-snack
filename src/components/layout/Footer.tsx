import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { href } from "@/i18n/routes";
import { Logo } from "@/components/brand/Logo";
import { BrushStripes, Crown, SealEdge } from "@/components/brand/BrandArt";

export function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <footer className="mt-24 bg-violet-deep text-cream-deep">
      <SealEdge color="var(--color-cream)" />
      <div className="relative overflow-hidden">
      <BrushStripes color="rgba(145,16,221,0.35)" count={5} seed={11} />
      <div className="relative mx-auto grid max-w-[1400px] grid-cols-2 gap-x-6 gap-y-12 px-4 py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:px-8">
        <div className="col-span-2 md:col-span-1">
          <div className="relative inline-block">
            <Crown className="absolute -top-8 right-6 w-14 -rotate-12" fill="#E5FC2B" />
            <Logo className="w-[240px] md:w-[320px]" alt="ELYA" />
          </div>
          <p className="mt-4 font-script text-3xl">Too good to be ordinary.</p>
          <p className="mt-2 max-w-sm opacity-80">{t.footer.tagline}</p>
        </div>
        <nav aria-label="ELYA" className="flex flex-col gap-3 font-semibold">
          <p className="type-display text-xl text-lime">ELYA</p>
          <Link href={href(locale, "shop")} className="footer-link">{t.nav.shop}</Link>
          <Link href={href(locale, "box")} className="footer-link">{t.nav.box}</Link>
          <Link href={href(locale, "favorites")} className="footer-link">{t.nav.favorites}</Link>
        </nav>
        <nav aria-label={t.info.help} className="flex flex-col gap-3 font-semibold">
          <p className="type-display text-xl text-lime">{t.info.help}</p>
          <Link href={href(locale, "faq")} className="footer-link">{t.info.pages.faq}</Link>
          <Link href={href(locale, "shipping")} className="footer-link">{t.info.pages.shipping}</Link>
          <Link href={href(locale, "tracking")} className="footer-link">{t.tracking.footerLink}</Link>
        </nav>
        <nav aria-label={t.footer.legal} className="col-span-2 flex flex-col gap-3 font-semibold md:col-span-1">
          <p className="type-display text-xl text-lime">{t.info.legalTitle}</p>
          <Link href={href(locale, "legal")} className="footer-link">{t.info.pages.legal}</Link>
          <Link href={href(locale, "terms")} className="footer-link">{t.info.pages.terms}</Link>
          <Link href={href(locale, "privacy")} className="footer-link">{t.info.pages.privacy}</Link>
          <Link href={href(locale, "cookies")} className="footer-link">{t.info.pages.cookies}</Link>
        </nav>
        <p className="col-span-2 max-w-3xl border-t-2 border-cream-deep/15 pt-6 text-sm leading-relaxed opacity-80 md:col-span-4">{t.footer.concept}</p>
      </div>
      </div>
    </footer>
  );
}
