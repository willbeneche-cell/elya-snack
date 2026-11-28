import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { usePathname } from "next/navigation";
import { toLocale } from "@/i18n/config";
import { matchRoute } from "@/i18n/routes";
import { getProduct } from "@/content/products";
import { SiteShell } from "@/components/layout/SiteShell";
import { HomeView } from "@/views/HomeView";
import { ShopView } from "@/views/ShopView";
import { ProductView } from "@/views/ProductView";
import { BoxView, FavoritesView, NotFoundView } from "@/views/OtherViews";
import { CheckoutView, TrackingView } from "@/views/CheckoutViews";
import { FaqView, InfoPageView } from "@/views/InfoViews";

function App() {
  const pathname = usePathname();
  const m = matchRoute(pathname);
  const locale = toLocale(m.locale);
  document.documentElement.lang = locale;
  let view;
  if (m.route === "home") view = <HomeView locale={locale} />;
  else if (m.route === "shop") view = <ShopView locale={locale} />;
  else if (m.route === "favorites") view = <FavoritesView locale={locale} />;
  else if (m.route === "box") view = <BoxView locale={locale} />;
  else if (m.route === "checkout") view = <CheckoutView locale={locale} />;
  else if (m.route === "tracking") view = <TrackingView locale={locale} />;
  else if (m.route === "faq") view = <FaqView locale={locale} />;
  else if (m.route === "shipping" || m.route === "legal" || m.route === "terms" || m.route === "privacy" || m.route === "cookies") view = <InfoPageView locale={locale} page={m.route} />;
  else if (m.route === "product" && m.param && getProduct(m.param)) view = <ProductView key={m.param} product={getProduct(m.param)!} locale={locale} />;
  else view = <NotFoundView locale={locale} />;
  // Same as app/[locale]/template.tsx: the page content remounts on each navigation.
  return (
    <SiteShell locale={locale}>
      <div key={pathname} className="page-enter">
        {view}
      </div>
    </SiteShell>
  );
}
if (location.pathname === "/") history.replaceState(null, "", "/fr");
// StrictMode like `next dev`: effects mount, clean up, then mount again.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
