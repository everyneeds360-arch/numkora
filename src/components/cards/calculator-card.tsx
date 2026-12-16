import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { calcHref, getCategory, type CalculatorMeta } from "@/calculators/catalog";
import { tr, type Locale } from "@/i18n/config";
import { FavoriteButton } from "../calculator/favorite-button";
import { CATEGORY_TONE, IconTile, TONES, toneWash } from "../icon-tile";

export function CalculatorCard({ meta, lang, showCategory = true }: { meta: CalculatorMeta; lang: Locale; showCategory?: boolean }) {
  const cat = getCategory(meta.category);
  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)] transition duration-300 hover:-translate-y-1 hover:border-border-strong hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0"
      style={{ backgroundImage: toneWash(CATEGORY_TONE[meta.category], 10) }}
    >
      <div className="mb-4 flex items-start justify-between">
        <IconTile name={meta.icon} category={meta.category} size="md" className="transition duration-300 group-hover:scale-105 group-hover:-rotate-3 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0" />
        <FavoriteButton id={meta.id} className="relative z-10 -mr-1.5 -mt-1.5" />
      </div>
      <h3 className="text-[15px] font-semibold leading-snug">
        <Link href={calcHref(lang, meta)} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
          {tr(meta.title, lang)}
        </Link>
      </h3>
      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">{tr(meta.short, lang)}</p>
      <div className="mt-4 flex items-center justify-between text-xs">
        {showCategory ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundImage: `linear-gradient(135deg, ${TONES[CATEGORY_TONE[cat.id]][0]}, ${TONES[CATEGORY_TONE[cat.id]][1]})` }} />
            {tr(cat.title, lang)}
          </span>
        ) : (
          <span />
        )}
        <ArrowUpRight className="h-4 w-4 text-subtle transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" aria-hidden />
      </div>
    </article>
  );
}
