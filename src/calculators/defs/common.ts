import { DEFAULT_TAX_YEAR, PENDING_TAX_YEARS, availableTaxYears, getTaxYear } from "@/config/tax";
import type { L } from "@/i18n/config";
import type { SelectInput } from "../types";

export const l = (lt: string, en: string, ru: string): L => ({ lt, en, ru });

export const yearInput = (key = "year"): SelectInput => ({
  key,
  type: "select",
  label: l("Mokestiniai metai", "Tax year", "Налоговый год"),
  default: String(DEFAULT_TAX_YEAR),
  options: [
    ...PENDING_TAX_YEARS.map((y) => ({
      value: String(y),
      label: l(`${y} (laukiama oficialių duomenų)`, `${y} (awaiting official data)`, `${y} (ожидаются данные)`),
      disabled: true,
    })),
    ...availableTaxYears().map((y) => {
      const s = getTaxYear(y).dataStatus;
      const suffix = s === "verified" ? "" : s === "partial" ? " *" : "";
      return { value: String(y), label: l(`${y}${suffix}`, `${y}${suffix}`, `${y}${suffix}`) };
    }),
  ],
});

export function yearWarnings(year: number): L[] {
  const cfg = getTaxYear(year);
  if (cfg.dataStatus === "verified") return [];
  return [
    l(
      `${year} m. parametrai šios peržiūros metu nebuvo pilnai patikrinti oficialiuose šaltiniuose (pažymėta *). Rezultatą laikykite orientaciniu.`,
      `${year} parameters were not fully re-verified against official sources in the latest review (marked *). Treat the result as indicative.`,
      `Параметры ${year} г. не были полностью перепроверены по официальным источникам (отмечено *). Результат ориентировочный.`,
    ),
  ];
}

export const T = {
  gross: l("Atlyginimas „ant popieriaus“", "Gross salary", "Зарплата брутто"),
  net: l("Atlyginimas „į rankas“", "Net salary", "Зарплата нетто"),
  npd: l("Neapmokestinamasis pajamų dydis (NPD)", "Tax-free amount (NPD)", "Необлагаемый минимум (НПД)"),
  taxable: l("Apmokestinamosios pajamos", "Taxable income", "Облагаемый доход"),
  gpm: l("Gyventojų pajamų mokestis (GPM)", "Personal income tax (GPM)", "Подоходный налог (GPM)"),
  vsd: l("Valstybinis socialinis draudimas (VSD)", "Social insurance (VSD)", "Соц. страхование (VSD)"),
  psd: l("Privalomasis sveikatos draudimas (PSD)", "Health insurance (PSD)", "Мед. страхование (PSD)"),
  pension: l("Pensijų kaupimas (papildomai)", "Pension accumulation (extra)", "Пенсионные накопления (доп.)"),
  amount: l("Suma", "Amount", "Сумма"),
  total: l("Iš viso", "Total", "Итого"),
  perMonth: l("per mėn.", "per month", "в мес."),
  perYear: l("per metus", "per year", "в год"),
  method: l("Būdas", "Method", "Способ"),
};

export const npdInput = (key = "npdMode"): SelectInput => ({
  key,
  type: "select",
  label: T.npd,
  default: "standard",
  wide: true,
  options: [
    { value: "standard", label: l("Taikyti pagal formulę", "Apply by formula", "Применять по формуле") },
    { value: "none", label: l("Netaikyti (pvz., taikomas kitur)", "Do not apply (e.g. used elsewhere)", "Не применять (напр., применяется в другом месте)") },
    { value: "disability0to25", label: l("Darbingumas 0–25 %", "Working capacity 0–25%", "Трудоспособность 0–25 %") },
    { value: "disability30to55", label: l("Darbingumas 30–55 %", "Working capacity 30–55%", "Трудоспособность 30–55 %") },
  ],
  help: l(
    "NPD mažina tik GPM. Jei dirbate keliose darbovietėse, NPD paprastai taikomas tik vienoje.",
    "NPD reduces only income tax. If you have several employers, NPD is usually applied by one of them.",
    "НПД уменьшает только подоходный налог. При нескольких работодателях НПД обычно применяет один.",
  ),
});
