import { getTaxYear, type TaxYearConfig } from "@/config/tax";
import { D, clampMin0, progressive, round2, type BracketPart } from "@/lib/money";
import { grossToNet, type NpdMode } from "./salary";

/** Annual NPD (metinis NPD) for employment-related income. */
export function annualNpd(income: number, cfg: TaxYearConfig, mode: NpdMode = "standard"): number {
  switch (mode) {
    case "none":
      return 0;
    case "disability0to25":
      return Math.min(cfg.npd.disability0to25 * 12, income);
    case "disability30to55":
      return Math.min(cfg.npd.disability30to55 * 12, income);
    default: {
      const { annualMax, annualFullUpTo, coefficient } = cfg.npd;
      if (income <= annualFullUpTo) return Math.min(annualMax, income);
      return clampMin0(round2(D(annualMax).sub(D(coefficient).mul(D(income).sub(annualFullUpTo)))));
    }
  }
}

export interface AnnualGpmInput {
  year: number;
  income: number;
  npdMode: NpdMode;
  /** GPM already withheld by employers. `null` = estimate from 12 equal monthly payments. */
  withheld: number | null;
}

export interface AnnualGpmResult {
  income: number;
  npd: number;
  taxable: number;
  gpm: number;
  parts: BracketPart[];
  effectiveRate: number;
  withheld: number;
  withheldEstimated: boolean;
  /** Positive = to be refunded, negative = additional payment. */
  difference: number;
}

export function annualEmploymentGpm(input: AnnualGpmInput): AnnualGpmResult {
  const cfg = getTaxYear(input.year);
  const income = round2(Math.max(0, input.income));
  const npd = annualNpd(income, cfg, input.npdMode);
  const taxable = round2(clampMin0(income - npd));
  const { total: gpm, parts } = progressive(taxable, cfg.gpm.employmentBrackets);

  let withheld = input.withheld;
  const withheldEstimated = withheld === null;
  if (withheld === null) {
    const monthly = grossToNet(income / 12, { year: input.year, npdMode: input.npdMode });
    withheld = round2(monthly.gpm * 12);
  }

  return {
    income,
    npd,
    taxable,
    gpm,
    parts,
    effectiveRate: income > 0 ? gpm / income : 0,
    withheld,
    withheldEstimated,
    difference: round2(D(withheld).sub(gpm)),
  };
}
