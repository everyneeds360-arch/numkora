export const locales = ["lt", "en", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "lt";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Localized string. Lithuanian is the source of truth. */
export type L = { lt: string; en: string; ru: string };

export const tr = (value: L | string, lang: Locale): string =>
  typeof value === "string" ? value : value[lang] || value.lt;

export const intlLocale: Record<Locale, string> = {
  lt: "lt-LT",
  en: "en-GB",
  ru: "ru-RU",
};

export const localeNames: Record<Locale, string> = {
  lt: "Lietuvių",
  en: "English",
  ru: "Русский",
};

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://numkora.com").replace(/\/$/, "");
export const SITE_NAME = "Numkora";
/** Official English tagline (used where a single language is needed, e.g. the OG image and manifest). */
export const SITE_TAGLINE_EN = "Smart Calculations. Better Decisions.";
/** Main brand blue (taken from the logo), used as the PWA theme colour. */
export const BRAND_BLUE = "#0a5ce6";
