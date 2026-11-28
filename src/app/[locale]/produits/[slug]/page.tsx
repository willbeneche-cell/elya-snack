import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locales, toLocale } from "@/i18n/config";
import { getProduct, productSlugs } from "@/content/products";
import { ProductView } from "@/views/ProductView";

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => productSlugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.description[toLocale(locale)],
    openGraph: { images: [`/products/${p.slug}/front.webp`] },
  };
}

export default async function ProductPage({ params }: Params) {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  return <ProductView product={product} locale={toLocale(locale)} />;
}
