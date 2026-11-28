import { toLocale } from "@/i18n/config";
import { HomeView } from "@/views/HomeView";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <HomeView locale={toLocale(locale)} />;
}
