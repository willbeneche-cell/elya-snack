import { toLocale } from "@/i18n/config";
import { BoxView } from "@/views/OtherViews";

export default async function BoxPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <BoxView locale={toLocale(locale)} />;
}
