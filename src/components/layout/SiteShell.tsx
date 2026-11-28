import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileMenu } from "./MobileMenu";
import { ClientBoot } from "./ClientBoot";
import { MotionBoot } from "./MotionBoot";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Toaster } from "@/components/ui/Toaster";

export function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = getDictionary(locale);
  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:font-bold">
        {t.nav.skip}
      </a>
      <p className="bg-violet-deep px-4 py-1.5 text-center text-xs font-semibold tracking-wide text-cream-deep">{t.demo}</p>
      <Header locale={locale} />
      <main id="contenu" className="min-h-[60vh]">
        {children}
      </main>
      <Footer locale={locale} />
      <MobileMenu locale={locale} />
      <CartDrawer locale={locale} />
      <Toaster />
      <ClientBoot locale={locale} />
      <MotionBoot />
    </>
  );
}
