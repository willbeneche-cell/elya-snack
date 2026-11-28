import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Bricolage_Grotesque, Caveat_Brush, Lilita_One } from "next/font/google";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SiteShell } from "@/components/layout/SiteShell";
import "../globals.css";

const display = Lilita_One({ subsets: ["latin"], weight: "400", variable: "--font-lilita", display: "swap" });
const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const script = Caveat_Brush({ subsets: ["latin"], weight: "400", variable: "--font-caveat", display: "swap" });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return {
    title: { default: t.meta.title, template: "%s | ELYA" },
    description: t.meta.description,
    // Fictional products and demo reviews must not show up in search engines.
    robots: { index: false, follow: false },
    alternates: { languages: { fr: "/fr", en: "/en" } },
  };
}

export const viewport: Viewport = { themeColor: "#9110DD" };

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} className={`${display.variable} ${sans.variable} ${script.variable}`}>
      <body>
        <SiteShell locale={locale}>{children}</SiteShell>
      </body>
    </html>
  );
}
