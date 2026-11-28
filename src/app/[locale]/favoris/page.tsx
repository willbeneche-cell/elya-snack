import { toLocale } from "@/i18n/config";
import { FavoritesView } from "@/views/OtherViews";

export default async function FavoritesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <FavoritesView locale={toLocale(locale)} />;
}
