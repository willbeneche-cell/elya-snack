import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Product } from "@/content/products";

const fmt = (n: number, locale: Locale) => n.toLocaleString(locale === "fr" ? "fr-FR" : "en-GB", { maximumFractionDigits: 2 });

export function AcidityMeter({ level, label }: { level: number; label: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="text-sm font-bold uppercase tracking-wide">{label}</span>
      <span className="flex gap-1" role="img" aria-label={`${label} : ${level}/5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`h-3 w-6 rounded-full border-2 border-violet-deep ${i <= level ? (level >= 5 ? "bg-red" : "bg-lime") : "bg-transparent"}`} />
        ))}
      </span>
    </div>
  );
}

/** Ingredients, allergens and nutrition, from the Brand Kit pack backs. Fictional data. */
export function ProductDetails({ product: p, locale }: { product: Product; locale: Locale }) {
  const t = getDictionary(locale).product;
  const n = p.nutrition;
  const rows: [string, string, boolean][] = [
    [t.nutritionRows.energy, `${fmt(n.energyKj, locale)} kJ / ${fmt(n.energyKcal, locale)} kcal`, false],
    [t.nutritionRows.fat, `${fmt(n.fat, locale)} g`, false],
    [t.nutritionRows.saturates, `${fmt(n.saturates, locale)} g`, true],
    [t.nutritionRows.carbs, `${fmt(n.carbs, locale)} g`, false],
    [t.nutritionRows.sugars, `${fmt(n.sugars, locale)} g`, true],
    [t.nutritionRows.protein, `${fmt(n.protein, locale)} g`, false],
    [t.nutritionRows.salt, `${fmt(n.salt, locale)} g`, false],
  ];
  return (
    <div className="divide-y-2 divide-violet-deep/15 rounded-3xl border-2 border-violet-deep bg-cream-deep">
      <details className="group px-5 py-4" open>
        <summary className="flex cursor-pointer list-none items-center justify-between font-bold">
          {t.ingredients}
          <span className="text-xl transition-transform group-open:rotate-45" aria-hidden="true">+</span>
        </summary>
        <p className="mt-3 text-[0.95rem] leading-relaxed">{p.ingredients[locale]}</p>
        <p className="mt-2 text-[0.95rem] font-semibold">{p.allergens[locale]}</p>
      </details>
      <details className="group px-5 py-4">
        <summary className="flex cursor-pointer list-none items-center justify-between font-bold">
          {t.nutrition}
          <span className="text-xl transition-transform group-open:rotate-45" aria-hidden="true">+</span>
        </summary>
        <table className="mt-3 w-full text-[0.95rem]">
          <tbody>
            {rows.map(([label, value, sub]) => (
              <tr key={label} className="border-b border-violet-deep/10 last:border-0">
                <th scope="row" className={`py-1.5 text-left font-normal ${sub ? "pl-4 opacity-80" : ""}`}>{label}</th>
                <td className="py-1.5 text-right tabular-nums">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <p className="px-5 py-3 text-xs font-semibold uppercase tracking-wide opacity-70">{t.demoData}</p>
    </div>
  );
}
