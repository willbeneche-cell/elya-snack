"use client";

import { useUi } from "@/stores/ui-store";
import { Sparkle } from "@/components/brand/BrandArt";

export function Toaster() {
  const { toasts, cartOpen } = useUi();
  // The open cart already shows every change; no toast on top of it.
  if (cartOpen) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-[70] md:bottom-6 md:top-auto flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      {toasts.map((t) => (
        <p key={t.id} className="animate-toast-in flex items-center gap-2 rounded-full border-2 border-violet-deep bg-violet-deep px-5 py-3 text-sm font-semibold text-cream-deep shadow-[0_6px_0_rgba(53,1,109,0.35)]">
          <Sparkle className="size-4 shrink-0" color="#E5FC2B" />
          {t.text}
        </p>
      ))}
    </div>
  );
}
