import Decimal from "decimal.js";
import type { Bracket } from "@/config/tax";

const Dec = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export type Num = number | string | Decimal;

export const D = (v: Num) => new Dec(v);

/** Round to cents, half away from zero (standard accounting rounding). */
/** `+ 0` turns a rounded -0 into 0 so it never renders as "-0,00". */
export const round2 = (v: Num): number => D(v).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber() + 0;

export const roundTo = (v: Num, places: number): number =>
  D(v).toDecimalPlaces(places, Decimal.ROUND_HALF_UP).toNumber() + 0;

/** Multiply and round to cents. */
export const pct = (base: Num, rate: Num): number => round2(D(base).mul(rate));

export const sum = (...values: Num[]): number => values.reduce<Decimal>((acc, v) => acc.add(v), D(0)).toNumber();

export const sub = (a: Num, b: Num): number => D(a).sub(b).toNumber();

export const clampMin0 = (v: number) => (v <= 0 ? 0 : v);

export interface BracketPart {
  from: number;
  to: number | null;
  rate: number;
  base: number;
  tax: number;
}

/**
 * Apply marginal brackets to `amount`. Each part's tax is rounded to cents and the total is
 * the sum of rounded parts.
 */
export function progressive(amount: number, brackets: Bracket[]): { total: number; parts: BracketPart[] } {
  const parts: BracketPart[] = [];
  let lower = 0;
  let total = D(0);
  for (const b of brackets) {
    if (amount <= lower) break;
    const upper = b.upTo === null ? amount : Math.min(amount, b.upTo);
    const base = D(upper).sub(lower);
    if (base.gt(0)) {
      const tax = round2(base.mul(b.rate));
      parts.push({ from: lower, to: b.upTo, rate: b.rate, base: base.toNumber(), tax });
      total = total.add(tax);
    }
    if (b.upTo === null) break;
    lower = b.upTo;
  }
  return { total: total.toNumber(), parts };
}
