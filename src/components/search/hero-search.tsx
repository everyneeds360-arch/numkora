"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import { calcHref } from "@/calculators/catalog";
import { tr } from "@/i18n/config";
import { searchCalculators } from "@/lib/search";
import { cn } from "@/lib/utils";
import { IconTile } from "../icon-tile";
import { useI18n } from "../providers";

export function HeroSearch() {
  const { lang, dict } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const blurTimer = useRef<number | undefined>(undefined);
  const results = useMemo(() => (query.trim() ? searchCalculators(query, lang).slice(0, 7) : []), [query, lang]);
  const show = open && query.trim().length > 0;
  const idx = Math.min(active, Math.max(0, results.length - 1));

  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results[idx]) router.push(calcHref(lang, results[idx]));
        }}
        className="group relative"
      >
        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle" aria-hidden />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            blurTimer.current = window.setTimeout(() => setOpen(false), 150);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(results.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Escape") setOpen(false);
          }}
          placeholder={dict.hero.searchPlaceholder}
          aria-label={dict.nav.search}
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show && results[idx] ? `${listId}-${idx}` : undefined}
          className="h-16 w-full rounded-2xl border bg-card pl-14 pr-28 text-base shadow-[var(--shadow-lift)] outline-none transition placeholder:text-subtle focus:border-primary focus:ring-4 focus:ring-primary/15"
        />
        <kbd className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 rounded-md border bg-surface px-2 py-1 text-xs text-muted sm:block">
          Ctrl K
        </kbd>
      </form>
      {show && (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl border bg-card p-2 text-left shadow-[var(--shadow-lift)]">
          {results.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">{dict.search.empty}</li>}
          {results.map((r, i) => (
            <li key={r.id} id={`${listId}-${i}`} role="option" aria-selected={i === idx}>
              <Link
                href={calcHref(lang, r)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => window.clearTimeout(blurTimer.current)}
                className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5", i === idx && "bg-surface-2")}
              >
                <IconTile name={r.icon} category={r.category} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{tr(r.title, lang)}</span>
                  <span className="block truncate text-xs text-muted">{tr(r.short, lang)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
