import { z } from "zod";
import type { L } from "@/i18n/config";
import { parseLocaleNumber } from "@/lib/format";
import type { CalculatorDef, InputDef, Values } from "./types";

/** Raw form state: numbers are kept as typed strings, toggles as booleans. */
export type RawValues = Record<string, string | boolean>;

const MSG = {
  required: { lt: "Privalomas laukas", en: "Required field", ru: "Обязательное поле" },
  notNumber: { lt: "Įveskite skaičių", en: "Enter a number", ru: "Введите число" },
  integer: { lt: "Įveskite sveiką skaičių", en: "Enter a whole number", ru: "Введите целое число" },
  option: { lt: "Pasirinkite reikšmę", en: "Choose a value", ru: "Выберите значение" },
  date: { lt: "Įveskite datą", en: "Enter a date", ru: "Введите дату" },
} satisfies Record<string, L>;

const minMsg = (min: number): L => ({ lt: `Mažiausia reikšmė: ${min}`, en: `Minimum value: ${min}`, ru: `Минимум: ${min}` });
const maxMsg = (max: number): L => ({ lt: `Didžiausia reikšmė: ${max}`, en: `Maximum value: ${max}`, ru: `Максимум: ${max}` });

// Messages travel through zod as JSON-encoded L objects.
const m = (l: L) => JSON.stringify(l);

function fieldSchema(input: InputDef): z.ZodType {
  switch (input.type) {
    case "number": {
      let s = z
        .string({ error: m(MSG.required) })
        .trim()
        .min(1, { error: m(MSG.required) })
        .transform((raw, ctx) => {
          const n = parseLocaleNumber(raw);
          if (n === null) {
            ctx.addIssue({ code: "custom", message: m(MSG.notNumber) });
            return z.NEVER;
          }
          return n;
        })
        .pipe(z.number());
      if (input.integer) s = s.refine((n) => Number.isInteger(n), { error: m(MSG.integer) }) as typeof s;
      if (input.min !== undefined) s = s.refine((n) => n >= input.min!, { error: m(minMsg(input.min)) }) as typeof s;
      if (input.max !== undefined) s = s.refine((n) => n <= input.max!, { error: m(maxMsg(input.max)) }) as typeof s;
      return s;
    }
    case "select": {
      const allowed = input.options.filter((o) => !o.disabled).map((o) => o.value);
      return z.string().refine((v) => allowed.includes(v), { error: m(MSG.option) });
    }
    case "toggle":
      return z.boolean();
    case "date":
      return z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: m(MSG.date) });
  }
}

export const isVisible = (input: InputDef, values: Values | RawValues) =>
  !input.visibleIf || input.visibleIf(values as Values);

export interface ValidationOutcome {
  values: Values | null;
  errors: Record<string, L>;
}

/** Validate visible fields with zod, then run the calculator's cross-field checks. */
export function validateInputs(def: CalculatorDef, raw: RawValues): ValidationOutcome {
  const visible = def.inputs.filter((i) => isVisible(i, raw));
  const shape = Object.fromEntries(visible.map((i) => [i.key, fieldSchema(i)]));
  const parsed = z.object(shape).safeParse(raw);
  const errors: Record<string, L> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (errors[key]) continue;
      try {
        errors[key] = JSON.parse(issue.message) as L;
      } catch {
        errors[key] = MSG.notNumber;
      }
    }
    return { values: null, errors };
  }
  // Hidden fields keep their defaults so compute functions always see every key.
  const values: Values = {};
  for (const i of def.inputs) {
    if (i.key in parsed.data) values[i.key] = parsed.data[i.key] as Values[string];
    else if (i.type === "number") values[i.key] = parseLocaleNumber(String(raw[i.key] ?? "")) ?? i.default;
    else values[i.key] = raw[i.key] ?? (i.default as string | boolean);
  }
  for (const issue of def.validate?.(values) ?? []) {
    if (!errors[issue.key]) errors[issue.key] = issue.message;
  }
  return Object.keys(errors).length ? { values: null, errors } : { values, errors };
}

/** Resolve "today", "today+N" and "today-N" date defaults. */
export function resolveDateDefault(def: string, now: Date): string {
  const m = /^today([+-]\d+)?$/.exec(def);
  if (!m) return def;
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  if (m[1]) d.setUTCDate(d.getUTCDate() + Number(m[1]));
  return d.toISOString().slice(0, 10);
}

export function defaultRawValues(def: CalculatorDef, now: Date | null, decimalComma = true): RawValues {
  const out: RawValues = {};
  for (const i of def.inputs) {
    if (i.type === "number") out[i.key] = decimalComma ? String(i.default).replace(".", ",") : String(i.default);
    else if (i.type === "date") out[i.key] = now ? resolveDateDefault(i.default, now) : "";
    else out[i.key] = i.default;
  }
  return out;
}
