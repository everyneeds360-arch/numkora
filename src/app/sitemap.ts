import type { MetadataRoute } from "next";
import { CALCULATORS, CATEGORIES } from "@/calculators/catalog";
import { STATIC_PAGES, alternatesFor, type StaticPageId } from "@/config/routes";
import { SITE_URL, locales } from "@/i18n/config";

const LAST_MODIFIED = new Date("2026-12-16");

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (p: string) => `${SITE_URL}${p}`;
  const entries: MetadataRoute.Sitemap = [];
  const add = (paths: Record<string, string>, priority: number, changeFrequency: "weekly" | "monthly" | "yearly") => {
    const languages = Object.fromEntries(Object.entries(paths).map(([l, p]) => [l, abs(p)]));
    for (const l of locales) entries.push({ url: abs(paths[l]), lastModified: LAST_MODIFIED, changeFrequency, priority, alternates: { languages } });
  };
  add(Object.fromEntries(locales.map((l) => [l, `/${l}`])), 1, "weekly");
  for (const c of CALCULATORS) add(alternatesFor({ kind: "calculator", id: c.id }), c.popular !== undefined ? 0.9 : 0.8, "monthly");
  for (const c of CATEGORIES) add(alternatesFor({ kind: "category", id: c.id }), 0.7, "monthly");
  for (const id of Object.keys(STATIC_PAGES) as StaticPageId[]) add(alternatesFor({ kind: "page", id }), id === "all" ? 0.7 : 0.3, "yearly");
  return entries;
}
