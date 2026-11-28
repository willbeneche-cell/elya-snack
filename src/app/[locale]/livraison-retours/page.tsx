import type { Metadata } from "next";
import { toLocale } from "@/i18n/config";
import { getInfoPage } from "@/content/info";
import { InfoPageView } from "@/views/InfoViews";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getInfoPage(toLocale(locale), "shipping").title };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <InfoPageView locale={toLocale(locale)} page="shipping" />;
}
