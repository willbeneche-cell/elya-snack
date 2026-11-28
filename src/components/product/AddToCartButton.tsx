"use client";

import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { productsBySlug, type ProductSlug } from "@/content/products";
import { cart } from "@/stores/cart-store";
import { ui } from "@/stores/ui-store";
import { Icon } from "@/components/ui/Icon";
import { burst } from "@/lib/fx";

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The pouch flies from the product to the cart button, then the cart pops. */
function flyToCart(source: Element | null) {
  const target = document.querySelector<HTMLElement>("[data-cart-button]:not([hidden])");
  if (!target) return;
  const bump = () => {
    target.classList.remove("animate-pop");
    void target.offsetWidth;
    target.classList.add("animate-pop");
    burst(target, { count: 8, spread: 38, size: 10 });
  };
  if (!source || reducedMotion()) return bump();
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (from.width === 0) return bump();
  const ghost = (source as HTMLElement).cloneNode(true) as HTMLElement;
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: "0",
    zIndex: "80",
    pointerEvents: "none",
  });
  ghost.removeAttribute("data-pack");
  document.body.appendChild(ghost);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const scale = Math.max(0.08, 28 / from.width);
  const anim = ghost.animate(
    [
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 120}px) scale(${0.55}) rotate(-14deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(-28deg)`, opacity: 0.2 },
    ],
    { duration: 720, easing: "cubic-bezier(.5,0,.3,1)" },
  );
  anim.onfinish = () => {
    ghost.remove();
    bump();
  };
}

export function AddToCartButton({
  slug,
  locale,
  qty = 1,
  variant = "full",
  className = "",
  children,
}: {
  slug: ProductSlug;
  locale: Locale;
  qty?: number;
  variant?: "full" | "compact";
  className?: string;
  children?: ReactNode;
}) {
  const t = getDictionary(locale);
  const product = productsBySlug[slug];
  return (
    <button
      type="button"
      className={`btn btn-primary ${variant === "compact" ? "min-h-10 px-4 text-sm" : "w-full text-lg"} ${className}`}
      onClick={(e) => {
        const scope = e.currentTarget.closest("[data-product-scope]") ?? document;
        flyToCart(scope.querySelector(`[data-pack="${slug}"]`));
        cart.add(slug, qty);
        ui.toast(t.toast.added(product.name));
      }}
      aria-label={variant === "compact" ? `${t.shop.quickAdd} : ${product.name}` : undefined}
    >
      <Icon name="bag" className="size-5" />
      {children ?? (variant === "compact" ? t.shop.quickAdd : t.product.addToCart)}
    </button>
  );
}
