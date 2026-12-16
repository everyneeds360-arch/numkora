import { tax2025 } from "./2025";
import { tax2026 } from "./2026";
import type { TaxYearConfig } from "./types";

export type { TaxYearConfig, Bracket, VerificationStatus, TaxSource } from "./types";

/** Years with usable parameters. Newest first. */
export const TAX_YEARS: Record<number, TaxYearConfig> = {
  2026: tax2026,
  2025: tax2025,
};

/**
 * Years shown in selectors but not yet calculable because official figures are not
 * published (as of the last verification). They render as disabled options.
 */
export const PENDING_TAX_YEARS = [2027];

export const DEFAULT_TAX_YEAR = 2026;

export function getTaxYear(year: number | string): TaxYearConfig {
  const cfg = TAX_YEARS[Number(year)];
  if (!cfg) throw new Error(`Tax year ${year} is not configured or not yet verified`);
  return cfg;
}

export const availableTaxYears = (): number[] =>
  Object.keys(TAX_YEARS)
    .map(Number)
    .sort((a, b) => b - a);
