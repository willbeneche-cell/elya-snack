"use client";

import { usePathname } from "next/navigation";
import { toLocale } from "@/i18n/config";
import { NotFoundView } from "@/views/OtherViews";

export default function LocaleNotFound() {
  const locale = toLocale(usePathname()?.split("/")[1]);
  return <NotFoundView locale={locale} />;
}
