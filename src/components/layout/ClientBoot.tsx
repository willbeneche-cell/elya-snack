"use client";

import { useEffect } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { hydrateCart } from "@/stores/cart-store";
import { hydrateFavorites } from "@/stores/favorites-store";
import { hydrateOrders } from "@/stores/orders-store";
import { ui } from "@/stores/ui-store";

/** Loads the saved cart and favourites after the first render (no server/client mismatch). */
export function ClientBoot({ locale }: { locale: Locale }) {
  useEffect(() => {
    const ok = hydrateCart();
    hydrateFavorites();
    hydrateOrders();
    if (!ok) ui.toast(getDictionary(locale).toast.restoreFailed);
  }, [locale]);
  return null;
}
