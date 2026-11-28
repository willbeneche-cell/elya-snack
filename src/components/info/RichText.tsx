import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

/** Renders text where {{label}} marks a detail the brand owner still has to provide. */
export function RichText({ text, locale }: { text: string; locale: Locale }) {
  const t = getDictionary(locale);
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\{\{([^}]+)\}\}$/);
        if (!m) return part;
        return (
          <mark key={i} data-todo className="todo">
            <span className="font-black">{t.info.todo}</span> : {m[1]}
          </mark>
        );
      })}
    </>
  );
}
