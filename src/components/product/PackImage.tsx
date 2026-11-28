import Image from "next/image";
import { productImage, type ProductSlug } from "@/content/products";

/** A pouch cut out from the Brand Kit mockups (front or back). */
export function PackImage({
  slug,
  name,
  side = "front",
  className = "",
  sizes = "(max-width: 768px) 45vw, 22vw",
  priority = false,
  decorative = false,
}: {
  slug: ProductSlug;
  name: string;
  side?: "front" | "back";
  className?: string;
  sizes?: string;
  priority?: boolean;
  decorative?: boolean;
}) {
  return (
    <Image
      src={productImage(slug, side)}
      alt={decorative ? "" : `${name}, ${side === "front" ? "recto" : "verso"}`}
      width={720}
      height={960}
      sizes={sizes}
      priority={priority}
      draggable={false}
      data-pack={slug}
      className={`h-auto w-full select-none drop-shadow-[0_18px_22px_rgba(53,1,109,0.28)] ${className}`}
    />
  );
}
