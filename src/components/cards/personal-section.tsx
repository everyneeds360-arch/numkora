"use client";

import { Clock, Star } from "lucide-react";
import Link from "next/link";
import { CALCULATORS, calcHref } from "@/calculators/catalog";
import { tr } from "@/i18n/config";
import { favoritesStore, recentStore } from "@/lib/store";
import { IconTile } from "../icon-tile";
import { useI18n } from "../providers";

/** Favourites and recently used calculators, read from this device only. Renders nothing when empty. */
export function PersonalSection() {
  const { lang, dict } = useI18n();
  const favorites = favoritesStore.useValue();
  const recent = recentStore.useValue();
  const fav = favorites.map((id) => CALCULATORS.find((c) => c.id === id)).filter((c) => !!c);
  const rec = recent.map((id) => CALCULATORS.find((c) => c.id === id)).filter((c) => !!c).slice(0, 6);
  if (!fav.length && !rec.length) return null;

  const list = (items: typeof fav, title: string, I: typeof Star) =>
    items.length ? (
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted">
          <I className="h-4 w-4" aria-hidden />
          {title}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {items.map((c) => (
            <li key={c.id}>
              <Link href={calcHref(lang, c)} className="inline-flex items-center gap-2 rounded-xl border bg-card py-1.5 pl-1.5 pr-3 text-sm font-medium shadow-[var(--shadow-soft)] transition hover:-translate-y-px hover:border-border-strong motion-reduce:hover:translate-y-0">
                <IconTile name={c.icon} category={c.category} size="xs" />
                {tr(c.title, lang)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <section className="container-page mt-12 grid gap-6 md:grid-cols-2">
      {list(fav, dict.home.favorites, Star)}
      {list(rec, dict.home.recent, Clock)}
    </section>
  );
}
