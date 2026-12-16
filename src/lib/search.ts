import { CALCULATORS, CATEGORIES, type CalculatorMeta, type CategoryId } from "@/calculators/catalog";
import { locales, type Locale } from "@/i18n/config";
import { normalize } from "./utils";

interface Indexed {
  meta: CalculatorMeta;
  titles: string[];
  keywords: string[];
  descriptions: string[];
  category: string[];
}

const INDEX: Indexed[] = CALCULATORS.map((meta) => {
  const cat = CATEGORIES.find((c) => c.id === meta.category)!;
  return {
    meta,
    titles: locales.map((l) => normalize(meta.title[l])),
    keywords: meta.keywords.map(normalize),
    descriptions: locales.map((l) => normalize(meta.short[l])),
    category: locales.map((l) => normalize(cat.title[l])),
  };
});

/**
 * Accent-insensitive search across Lithuanian, English and Russian titles, keywords and
 * descriptions. Every query token must match somewhere; title matches rank highest.
 */
export function searchCalculators(query: string, lang: Locale, category?: CategoryId | null): CalculatorMeta[] {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  const pool = INDEX.filter((i) => !category || i.meta.category === category);
  if (!tokens.length) {
    return pool.map((i) => i.meta).sort((a, b) => (a.popular ?? 99) - (b.popular ?? 99));
  }
  const li = locales.indexOf(lang);
  const scored: { meta: CalculatorMeta; score: number }[] = [];
  for (const item of pool) {
    let score = 0;
    let all = true;
    for (const t of tokens) {
      let s = 0;
      if (item.titles[li].startsWith(t)) s = 100;
      else if (item.titles[li].split(/[\s(—-]+/).some((w) => w.startsWith(t))) s = 80;
      else if (item.titles.some((x) => x.includes(t))) s = 60;
      else if (item.keywords.some((k) => k.startsWith(t))) s = 50;
      else if (item.keywords.some((k) => k.includes(t))) s = 35;
      else if (item.category.some((c) => c.includes(t))) s = 20;
      else if (item.descriptions.some((d) => d.includes(t))) s = 10;
      if (!s) {
        all = false;
        break;
      }
      score += s;
    }
    if (all) scored.push({ meta: item.meta, score: score - (item.meta.popular ?? 50) / 100 });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.meta);
}
