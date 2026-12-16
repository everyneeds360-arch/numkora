"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CATEGORIES, calcHref, type CategoryId } from "@/calculators/catalog";
import { tr } from "@/i18n/config";
import { searchCalculators } from "@/lib/search";
import { cn } from "@/lib/utils";
import { IconTile } from "../icon-tile";
import { useI18n } from "../providers";

export function AllCalculators() {
  const { lang, dict } = useI18n();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | null>(null);
  const results = useMemo(() => searchCalculators(query, lang, category), [query, lang, category]);
  const grouped = CATEGORIES.map((c) => ({ cat: c, items: results.filter((r) => r.category === c.id) })).filter((g) => g.items.length);

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-4 border-b bg-background/85 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.all.filter}
            aria-label={dict.all.filter}
            className="h-11 w-full rounded-xl border bg-card pl-10 pr-3 text-base outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 sm:text-sm"
          />
        </div>
        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1" role="toolbar" aria-label={dict.calc.category}>
          {[{ id: null, title: dict.search.all }, ...CATEGORIES.map((c) => ({ id: c.id, title: tr(c.title, lang) }))].map((c) => (
            <button
              key={c.id ?? "all"}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                category === c.id ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted hover:text-foreground",
              )}
            >
              {c.title}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {results.length} {dict.search.results}
      </p>
      {results.length === 0 && <p className="mt-10 text-center text-muted">{dict.search.empty}</p>}
      <div className="mt-4 space-y-10">
        {grouped.map(({ cat, items }) => (
          <section key={cat.id} aria-labelledby={`g-${cat.id}`}>
            <h2 id={`g-${cat.id}`} className="mb-3 flex items-center gap-3 text-lg font-semibold">
              <IconTile name={cat.icon} category={cat.id} size="sm" />
              {tr(cat.title, lang)}
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((m) => (
                <li key={m.id}>
                  <Link href={calcHref(lang, m)} className="group flex h-full items-start gap-3 rounded-xl border bg-card p-3.5 transition hover:-translate-y-px hover:border-border-strong hover:shadow-[var(--shadow-soft)] motion-reduce:hover:translate-y-0">
                    <IconTile name={m.icon} category={m.category} size="sm" className="transition group-hover:scale-105 motion-reduce:group-hover:scale-100" />
                    <span>
                      <span className="block text-sm font-medium">{tr(m.title, lang)}</span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{tr(m.short, lang)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
