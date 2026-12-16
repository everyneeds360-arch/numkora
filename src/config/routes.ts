import { CALCULATORS, CATEGORIES } from "@/calculators/catalog";
import { locales, type L, type Locale } from "@/i18n/config";

export type StaticPageId = "all" | "about" | "contact" | "privacy" | "terms" | "disclaimer" | "cookies" | "sitemap";

export const STATIC_PAGES: Record<StaticPageId, L> = {
  all: { lt: "visos-skaiciuokles", en: "all-calculators", ru: "vse-kalkulyatory" },
  about: { lt: "apie", en: "about", ru: "o-nas" },
  contact: { lt: "kontaktai", en: "contact", ru: "kontakty" },
  privacy: { lt: "privatumo-politika", en: "privacy-policy", ru: "politika-konfidencialnosti" },
  terms: { lt: "naudojimo-salygos", en: "terms-of-use", ru: "usloviya-ispolzovaniya" },
  disclaimer: { lt: "atsakomybes-apribojimas", en: "disclaimer", ru: "otkaz-ot-otvetstvennosti" },
  cookies: { lt: "slapuku-politika", en: "cookie-policy", ru: "politika-cookie" },
  sitemap: { lt: "svetaines-medis", en: "sitemap", ru: "karta-sajta" },
};

/** Contact address shown on the contact page. Configure with NEXT_PUBLIC_CONTACT_EMAIL. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@numkora.com";

export const pageHref = (lang: Locale, id: StaticPageId) => `/${lang}/${STATIC_PAGES[id][lang]}`;

export type ResolvedRoute =
  | { kind: "calculator"; id: string }
  | { kind: "category"; id: string }
  | { kind: "page"; id: StaticPageId };

export function resolveSlug(lang: Locale, slug: string): ResolvedRoute | null {
  const calc = CALCULATORS.find((c) => c.slug[lang] === slug);
  if (calc) return { kind: "calculator", id: calc.id };
  const cat = CATEGORIES.find((c) => c.slug[lang] === slug);
  if (cat) return { kind: "category", id: cat.id };
  const page = (Object.keys(STATIC_PAGES) as StaticPageId[]).find((id) => STATIC_PAGES[id][lang] === slug);
  if (page) return { kind: "page", id: page };
  return null;
}

function slugFor(route: ResolvedRoute, lang: Locale): string {
  if (route.kind === "calculator") return CALCULATORS.find((c) => c.id === route.id)!.slug[lang];
  if (route.kind === "category") return CATEGORIES.find((c) => c.id === route.id)!.slug[lang];
  return STATIC_PAGES[route.id][lang];
}

/** Path of the same page in another language. */
export function alternatePath(pathname: string, target: Locale): string {
  const [, lang, slug] = pathname.split("/");
  if (!slug || !(locales as readonly string[]).includes(lang)) return `/${target}`;
  const route = resolveSlug(lang as Locale, decodeURIComponent(slug));
  return route ? `/${target}/${slugFor(route, target)}` : `/${target}`;
}

export function alternatesFor(route: ResolvedRoute | null): Record<Locale, string> {
  return Object.fromEntries(locales.map((l) => [l, route ? `/${l}/${slugFor(route, l)}` : `/${l}`])) as Record<Locale, string>;
}

export function allSlugs(): { lang: Locale; slug: string }[] {
  const out: { lang: Locale; slug: string }[] = [];
  for (const lang of locales) {
    for (const c of CALCULATORS) out.push({ lang, slug: c.slug[lang] });
    for (const c of CATEGORIES) out.push({ lang, slug: c.slug[lang] });
    for (const id of Object.keys(STATIC_PAGES) as StaticPageId[]) out.push({ lang, slug: STATIC_PAGES[id][lang] });
  }
  return out;
}
