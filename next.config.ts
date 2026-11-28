import type { NextConfig } from "next";

// English URLs are served by the same pages as the French ones.
// /en/shop -> /en/boutique, /en/products/x -> /en/produits/x
const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/en/shop", destination: "/en/boutique" },
      { source: "/en/products/:slug", destination: "/en/produits/:slug" },
      { source: "/en/favorites", destination: "/en/favoris" },
      { source: "/en/checkout", destination: "/en/commande" },
      { source: "/en/tracking", destination: "/en/suivi" },
      { source: "/en/shipping-returns", destination: "/en/livraison-retours" },
      { source: "/en/legal-notice", destination: "/en/mentions-legales" },
      { source: "/en/terms", destination: "/en/cgv" },
      { source: "/en/privacy", destination: "/en/confidentialite" },
    ];
  },
  async redirects() {
    return [
      { source: "/", destination: "/fr", permanent: false },
      { source: "/en/boutique", destination: "/en/shop", permanent: true },
      { source: "/en/produits/:slug", destination: "/en/products/:slug", permanent: true },
      { source: "/en/favoris", destination: "/en/favorites", permanent: true },
      { source: "/en/commande", destination: "/en/checkout", permanent: true },
      { source: "/en/suivi", destination: "/en/tracking", permanent: true },
      { source: "/en/livraison-retours", destination: "/en/shipping-returns", permanent: true },
      { source: "/en/mentions-legales", destination: "/en/legal-notice", permanent: true },
      { source: "/en/cgv", destination: "/en/terms", permanent: true },
      { source: "/en/confidentialite", destination: "/en/privacy", permanent: true },
    ];
  },
};

export default nextConfig;
