import { intlLocale, tr, type Locale } from "@/i18n/config";
import type { OutputItem } from "@/calculators/types";

const cache = new Map<string, Intl.NumberFormat>();
const nf = (lang: Locale, opts: Intl.NumberFormatOptions) => {
  const key = lang + JSON.stringify(opts);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(intlLocale[lang], opts);
    cache.set(key, f);
  }
  return f;
};

export const formatEUR = (value: number, lang: Locale) =>
  nf(lang, { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    Object.is(value, -0) ? 0 : value,
  );

export const formatNumber = (value: number, lang: Locale, decimals = 2) =>
  nf(lang, { maximumFractionDigits: decimals, minimumFractionDigits: 0 }).format(value);

export const formatPercent = (value: number, lang: Locale, decimals = 2) =>
  nf(lang, { style: "percent", maximumFractionDigits: decimals, minimumFractionDigits: 0 }).format(value);

export function formatDateLong(iso: string, lang: Locale) {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat(intlLocale[lang], { weekday: "long", timeZone: "UTC" }).format(d);
}

/** DD-MM-YYYY */
export function formatDMYString(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
}

export function formatOutput(item: OutputItem, lang: Locale): string {
  const v = item.value;
  const unit = item.unit ? ` ${tr(item.unit, lang)}` : "";
  if (typeof v === "object") return tr(v, lang) + unit;
  if (typeof v === "string") {
    if (item.format === "date") return formatDateLong(v, lang);
    return v + unit;
  }
  switch (item.format) {
    case "eur":
      return formatEUR(v, lang);
    case "percent":
      return formatPercent(v, lang, item.decimals ?? 2);
    case "int":
      return nf(lang, { maximumFractionDigits: 0 }).format(v) + unit;
    default:
      return formatNumber(v, lang, item.decimals ?? 2) + unit;
  }
}

/** Parse user input that may use comma decimals and spaces as thousand separators. */
export function parseLocaleNumber(raw: string): number | null {
  const cleaned = raw.replace(/[\s  ]/g, "").replace(",", ".").replace(/[−–]/g, "-");
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return null;
  if (!/^-?\d*\.?\d*(e[-+]?\d+)?$/i.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}
