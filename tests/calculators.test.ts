/** Expected values are worked out by hand (shown in comments), not copied from the implementation. */
import { describe, expect, it } from "vitest";
import { CALCULATORS, CATEGORIES } from "@/calculators/catalog";
import { convertTemperature, convertUnit } from "@/calculators/defs/health-units";
import { REGISTRY } from "@/calculators/registry";
import { defaultRawValues, resolveDateDefault, validateInputs } from "@/calculators/validation";
import { allSlugs, alternatePath, resolveSlug } from "@/config/routes";
import { CONTENT } from "@/content";
import { locales } from "@/i18n/config";
import { ageBetween, easterSunday, parseISODate, workingDays } from "@/lib/calculations/dates";
import { compoundGrowth, loanSchedule, requiredMonthlySaving } from "@/lib/calculations/finance";
import { parseLocaleNumber } from "@/lib/format";
import { round2 } from "@/lib/money";
import { searchCalculators } from "@/lib/search";

const d = (s: string) => parseISODate(s)!;
const run = (id: string, raw: Record<string, string | boolean>) => {
  const def = REGISTRY[id];
  const out = validateInputs(def, { ...defaultRawValues(def, new Date(Date.UTC(2026, 11, 16))), ...raw });
  return { ...out, result: out.values ? def.compute(out.values) : null };
};

describe("rounding", () => {
  it("half away from zero, no -0", () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(2.675)).toBe(2.68);
    expect(round2(-1.005)).toBe(-1.01);
    expect(Object.is(round2(-0.001), 0)).toBe(true);
  });
});

describe("VAT", () => {
  it("adds 21 % to 100 €", () => {
    const r = run("vat", { mode: "add", amount: "100", rate: "21" }).result!;
    expect(r.primary.value).toBe(121);
  });
  it("removes 21 % from 121 €", () => {
    expect(run("vat", { mode: "remove", amount: "121", rate: "21" }).result!.primary.value).toBe(100);
  });
  it("rounds to cents: 9,99 € + 21 % = 12,09 €", () => {
    // 9.99 × 0.21 = 2.0979 → 2.10; 9.99 + 2.10 = 12.09
    expect(run("vat", { mode: "add", amount: "9,99", rate: "21" }).result!.primary.value).toBe(12.09);
  });
  it("removing 12 % from 100 €", () => {
    // 100 / 1.12 = 89.2857 → 89.29
    expect(run("vat", { mode: "remove", amount: "100", rate: "12" }).result!.primary.value).toBe(89.29);
  });
  it("0 % and zero amount", () => {
    expect(run("vat", { amount: "100", rate: "0" }).result!.primary.value).toBe(100);
    expect(run("vat", { amount: "0" }).result!.primary.value).toBe(0);
  });
  it("custom rate is only validated when selected", () => {
    expect(run("vat", { rate: "21", customRate: "abc" }).values).not.toBeNull();
    expect(run("vat", { rate: "custom", customRate: "abc" }).errors.customRate).toBeDefined();
  });
  it("rejects negative and non-numeric amounts", () => {
    expect(run("vat", { amount: "-5" }).errors.amount).toBeDefined();
    expect(run("vat", { amount: "12a" }).errors.amount).toBeDefined();
    expect(run("vat", { amount: "" }).errors.amount).toBeDefined();
  });
  it("rejects an unknown rate option", () => {
    expect(run("vat", { rate: "7" }).errors.rate).toBeDefined();
  });
});

describe("input parsing", () => {
  it("accepts comma decimals and space thousands", () => {
    expect(parseLocaleNumber("1 234,56")).toBe(1234.56);
    expect(parseLocaleNumber("1234.5")).toBe(1234.5);
    expect(parseLocaleNumber("−12")).toBe(-12);
  });
  it("rejects garbage", () => {
    expect(parseLocaleNumber("")).toBeNull();
    expect(parseLocaleNumber("1,2,3")).toBeNull();
    expect(parseLocaleNumber("abc")).toBeNull();
  });
});

describe("loans", () => {
  it("annuity 10 000 € at 6 % for 12 months", () => {
    // r = 0.005; A = 10000 × 0.005 / (1 − 1.005^−12) = 860.664 → 860.66
    const r = loanSchedule(10000, 6, 12);
    expect(r.firstPayment).toBe(860.66);
    expect(r.schedule[0].interest).toBe(50);
    expect(r.schedule.at(-1)!.balance).toBe(0);
    expect(round2(r.totalPaid - r.totalInterest)).toBe(10000);
    expect(Math.abs(r.lastPayment - 860.66)).toBeLessThan(0.1);
  });
  it("linear 12 000 € at 12 % for 12 months", () => {
    // principal 1 000/month; interest 120, 110, …, 10 → total 780
    const r = loanSchedule(12000, 12, 12, "linear");
    expect(r.firstPayment).toBe(1120);
    expect(r.lastPayment).toBe(1010);
    expect(r.totalInterest).toBe(780);
  });
  it("zero interest", () => {
    const r = loanSchedule(10000, 0, 10);
    expect(r.firstPayment).toBe(1000);
    expect(r.totalInterest).toBe(0);
  });
  it("leasing balloon stays until the last payment", () => {
    // 0 %: (10 000 − 4 000) / 12 = 500 per month, last = 500 + 4 000
    const r = loanSchedule(10000, 0, 12, "annuity", 4000);
    expect(r.firstPayment).toBe(500);
    expect(r.lastPayment).toBe(4500);
  });
  it("loan calculator rejects a zero term", () => {
    expect(run("loan", { years: "0" }).values).toBeNull();
    expect(run("loan", { amount: "-1" }).values).toBeNull();
  });
});

describe("savings", () => {
  it("compound interest", () => {
    expect(compoundGrowth(1000, 0, 12, 1, 1).final).toBe(1120);
    // 1000 × 1.01^12 = 1126.825
    expect(compoundGrowth(1000, 0, 12, 1, 12).final).toBe(1126.83);
    expect(compoundGrowth(0, 100, 0, 1).final).toBe(1200);
    expect(compoundGrowth(1000, 0, 0, 10).interest).toBe(0);
  });
  it("required monthly saving", () => {
    expect(requiredMonthlySaving(1200, 0, 0, 12)).toBe(100);
    expect(requiredMonthlySaving(1000, 2000, 5, 12)).toBe(0);
  });
});

describe("dates", () => {
  it("Easter Sunday", () => {
    expect(easterSunday(2024).toISOString().slice(0, 10)).toBe("2024-03-31");
    expect(easterSunday(2025).toISOString().slice(0, 10)).toBe("2025-04-20");
    expect(easterSunday(2026).toISOString().slice(0, 10)).toBe("2026-04-05");
  });
  it("working days with Lithuanian holidays", () => {
    // January 2026: 22 weekdays − 1 Jan (Thu) = 21
    expect(workingDays(d("2026-01-01"), d("2026-01-31"))).toBe(21);
    // April 2026: 22 weekdays − Easter Monday 6 Apr = 21
    expect(workingDays(d("2026-04-01"), d("2026-04-30"))).toBe(21);
    // December 2026: 23 weekdays − 24 (Thu) and 25 (Fri) Dec = 21
    expect(workingDays(d("2026-12-01"), d("2026-12-31"))).toBe(21);
  });
  it("order-independent and weekend-only ranges", () => {
    expect(workingDays(d("2026-01-31"), d("2026-01-01"))).toBe(21);
    expect(workingDays(d("2026-12-19"), d("2026-12-20"))).toBe(0);
  });
  it("rejects impossible dates", () => {
    expect(parseISODate("2026-02-30")).toBeNull();
    expect(parseISODate("16-12-2026")).toBeNull();
  });
  it("age", () => {
    expect(ageBetween(d("1990-01-15"), d("2026-12-16"))).toMatchObject({ years: 36, months: 11, days: 1 });
    // month-end clamping: 31 Mar → 28 Feb 2026 anniversary, then 1 day
    expect(ageBetween(d("2000-03-31"), d("2026-03-01"))).toMatchObject({ years: 25, months: 11, days: 1 });
    expect(ageBetween(d("2000-02-29"), d("2027-02-28"))).toMatchObject({ years: 27, months: 0, days: 0 });
    expect(ageBetween(d("2026-12-16"), d("2026-12-16"))).toMatchObject({ years: 0, months: 0, days: 0, totalDays: 0 });
  });
  it("date defaults", () => {
    const now = new Date(2026, 11, 16);
    expect(resolveDateDefault("today", now)).toBe("2026-12-16");
    expect(resolveDateDefault("today+30", now)).toBe("2027-01-15");
    expect(resolveDateDefault("today-60", now)).toBe("2026-10-17");
  });
  it("age calculator rejects a future birth date", () => {
    expect(run("age", { birth: "2030-01-01", ref: "2026-12-16" }).errors.birth).toBeDefined();
  });
});

describe("unit conversion", () => {
  it("length, mass, volume", () => {
    expect(convertUnit("length", 1, "in", "cm")).toBeCloseTo(2.54, 10);
    expect(convertUnit("length", 1, "mi", "km")).toBeCloseTo(1.609344, 10);
    expect(convertUnit("mass", 1, "kg", "lb")).toBeCloseTo(2.20462262, 6);
    expect(convertUnit("volume", 1, "galUS", "l")).toBeCloseTo(3.785411784, 9);
    expect(convertUnit("area", 1, "ha", "a")).toBeCloseTo(100, 10);
    expect(convertUnit("speed", 36, "kmh", "ms")).toBeCloseTo(10, 10);
  });
  it("temperature", () => {
    expect(convertTemperature(100, "c", "f")).toBeCloseTo(212, 10);
    expect(convertTemperature(-40, "f", "c")).toBeCloseTo(-40, 10);
    expect(convertTemperature(0, "k", "c")).toBeCloseTo(-273.15, 10);
  });
});

describe("health", () => {
  it("BMI 75 kg / 1,78 m = 23,7", () => {
    // 75 / 1.78² = 75 / 3.1684 = 23.671 → shown to one decimal
    const r = run("bmi", { weight: "75", height: "178" }).result!;
    expect(r.primary.value).toBe(23.7);
  });
  it("BMI rejects zero height", () => {
    expect(run("bmi", { height: "0" }).values).toBeNull();
  });
});

describe("every calculator", () => {
  it("has a registry entry, content, and valid default inputs", () => {
    for (const meta of CALCULATORS) {
      const def = REGISTRY[meta.id];
      expect(def, meta.id).toBeDefined();
      expect(CONTENT[meta.id], meta.id).toBeDefined();
      const out = validateInputs(def, defaultRawValues(def, new Date(Date.UTC(2026, 11, 16))));
      expect(out.errors, meta.id).toEqual({});
      const res = def.compute(out.values!);
      expect(res.primary, meta.id).toBeDefined();
      if (typeof res.primary.value === "number") expect(Number.isFinite(res.primary.value), meta.id).toBe(true);
    }
  });
  it("related links point to existing calculators", () => {
    for (const [id, c] of Object.entries(CONTENT)) for (const r of c.related ?? []) expect(REGISTRY[r], `${id} → ${r}`).toBeDefined();
  });
});

describe("routing", () => {
  it("slugs are unique per locale and resolve back", () => {
    const params = allSlugs();
    for (const lang of locales) {
      const slugs = params.filter((p) => p.lang === lang).map((p) => p.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const s of slugs) expect(resolveSlug(lang, s), `${lang}/${s}`).not.toBeNull();
    }
    expect(params.length).toBe(locales.length * (CALCULATORS.length + CATEGORIES.length + 8));
  });
  it("switches language while keeping the page", () => {
    expect(alternatePath("/lt/pvm-skaiciuokle", "en")).toBe("/en/vat-calculator");
    expect(alternatePath("/lt", "ru")).toBe("/ru");
  });
});

describe("search", () => {
  it("finds by Lithuanian name without diacritics", () => {
    expect(searchCalculators("pvm", "lt")[0].id).toBe("vat");
    expect(searchCalculators("atlyginimas", "lt")[0].id).toBe("salary");
    expect(searchCalculators("skaiciuokle paskolos", "lt").some((c) => c.id === "loan")).toBe(true);
  });
  it("finds by English keyword in another locale", () => {
    expect(searchCalculators("mortgage", "lt").some((c) => c.id === "mortgage")).toBe(true);
  });
  it("category filter and empty results", () => {
    expect(searchCalculators("", "lt", "health").every((c) => c.category === "health")).toBe(true);
    expect(searchCalculators("zzqqxx", "lt")).toEqual([]);
  });
});
