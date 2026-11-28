import Image from "next/image";

/** Official ELYA logo from the Brand Kit (raster cut-out until the vector version is validated). */
export function Logo({ className = "", priority = false, alt = "ELYA" }: { className?: string; priority?: boolean; alt?: string }) {
  return (
    <Image
      src="/brand/logo-elya.webp"
      alt={alt}
      width={1624}
      height={640}
      priority={priority}
      sizes="(max-width: 768px) 80vw, 760px"
      className={`h-auto select-none ${className}`}
      draggable={false}
    />
  );
}
