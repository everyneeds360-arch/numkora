import type { L } from "@/i18n/config";

export type FieldValue = number | string | boolean;
export type Values = Record<string, FieldValue>;

interface BaseInput {
  key: string;
  label: L;
  help?: L;
  /** Hide the field (and skip its validation) unless this returns true. */
  visibleIf?: (v: Values) => boolean;
  /** Span both grid columns on wide forms. */
  wide?: boolean;
}

export interface NumberInput extends BaseInput {
  type: "number";
  default: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string | L;
  integer?: boolean;
}

export interface SelectInput extends BaseInput {
  type: "select";
  default: string;
  options: { value: string; label: L; disabled?: boolean }[];
  /** Render as a segmented control (for 2–4 short options). */
  segmented?: boolean;
}

export interface ToggleInput extends BaseInput {
  type: "toggle";
  default: boolean;
}

export interface DateInput extends BaseInput {
  type: "date";
  /** ISO date or "today" (resolved on the client). */
  default: string;
}

export type InputDef = NumberInput | SelectInput | ToggleInput | DateInput;

export type Format = "eur" | "number" | "percent" | "int" | "text" | "date";

export interface OutputItem {
  label: L;
  /** Localized text values are allowed for format "text". */
  value: number | string | L;
  format: Format;
  unit?: string | L;
  decimals?: number;
  tone?: "default" | "positive" | "negative" | "muted" | "strong";
  hint?: L;
  /** Indent as a sub-item of the previous row. */
  sub?: boolean;
}

export type ChartSpec =
  | { type: "donut"; data: { label: L; value: number }[] }
  | {
      type: "area" | "bar";
      xKey: string;
      xLabel: L;
      series: { key: string; label: L }[];
      data: Record<string, number>[];
      stacked?: boolean;
    };

export interface TableSpec {
  title: L;
  columns: { key: string; label: L; format: Format }[];
  rows: Record<string, number | string>[];
}

export interface CalcResult {
  primary: OutputItem;
  secondary?: OutputItem[];
  breakdown?: OutputItem[];
  table?: TableSpec;
  chart?: ChartSpec;
  notes?: L[];
  warnings?: L[];
}

export interface ValidationIssue {
  key: string;
  message: L;
}

export interface CalculatorDef {
  id: string;
  inputs: InputDef[];
  /** Cross-field validation run after per-field checks pass. */
  validate?: (v: Values) => ValidationIssue[];
  compute: (v: Values) => CalcResult;
}

/* Helpers for strongly typed access in compute functions */
export const num = (v: Values, k: string) => Number(v[k] ?? 0);
export const str = (v: Values, k: string) => String(v[k] ?? "");
export const bool = (v: Values, k: string) => Boolean(v[k]);
