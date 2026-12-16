import { getTaxYear, type TaxYearConfig } from "@/config/tax";
import { D, clampMin0, pct, progressive, round2, sum } from "@/lib/money";

export interface IvInput {
  year: number;
  income: number;
  expenseMode: "actual" | "flat";
  expenses: number;
  pensionAccumulation: boolean;
  /** Other annual income on the progressive scale (only relevant above the credit limit). */
  otherIncome: number;
  /** Person must pay the minimum monthly PSD (not insured as an employee etc.). */
  minPsd: boolean;
}

export interface IvResult {
  income: number;
  expenses: number;
  profit: number;
  gpmBeforeCredit: number;
  credit: number;
  gpm: number;
  gpmEffectiveRate: number;
  sodraBase: number;
  sodraBaseCapped: boolean;
  vsd: number;
  pension: number;
  psd: number;
  psdMinApplied: boolean;
  totalTaxes: number;
  net: number;
  totalEffectiveRate: number;
  progressiveApplied: boolean;
}

/**
 * IV tax credit (mokesčio kreditas) for non-agricultural individual activity under a
 * certificate. The linear phase-out coefficient = creditRate / (creditEndsAt − creditFullUpTo),
 * which equals 2/300 000 for both 2025 and 2026 parameters.
 */
export function ivCredit(profit: number, cfg: TaxYearConfig): number {
  const { creditRate, creditFullUpTo, creditEndsAt } = cfg.individualActivity;
  if (profit <= 0) return 0;
  if (profit <= creditFullUpTo) return round2(D(profit).mul(creditRate));
  if (profit <= creditEndsAt) {
    const slope = D(creditRate).div(creditEndsAt - creditFullUpTo);
    const rate = D(creditRate).sub(slope.mul(profit - creditFullUpTo));
    return clampMin0(round2(D(profit).mul(rate)));
  }
  return 0;
}

export function individualActivity(input: IvInput): IvResult {
  const cfg = getTaxYear(input.year);
  const iv = cfg.individualActivity;
  const income = round2(Math.max(0, input.income));
  const expenses =
    input.expenseMode === "flat" ? pct(income, iv.flatExpenseShare) : round2(Math.min(Math.max(0, input.expenses), income));
  const profit = round2(clampMin0(income - expenses));

  let gpmBeforeCredit: number;
  let credit = 0;
  let progressiveApplied = false;
  if (profit > iv.creditEndsAt && iv.progressiveAboveCredit) {
    // Above the credit limit the whole profit is added to other income on the progressive scale.
    const other = Math.max(0, input.otherIncome);
    const withIv = progressive(other + profit, cfg.gpm.employmentBrackets).total;
    const without = progressive(other, cfg.gpm.employmentBrackets).total;
    gpmBeforeCredit = round2(withIv - without);
    progressiveApplied = true;
  } else {
    gpmBeforeCredit = pct(profit, iv.baseRate);
    credit = ivCredit(profit, cfg);
  }
  const gpm = round2(clampMin0(gpmBeforeCredit - credit));

  const cap = round2(D(cfg.selfEmployed.capVdu).mul(cfg.vdu));
  const rawBase = pct(profit, cfg.selfEmployed.baseShare);
  const sodraBase = Math.min(rawBase, cap);
  const vsd = pct(sodraBase, cfg.selfEmployed.vsd);
  const pension = input.pensionAccumulation ? pct(sodraBase, cfg.selfEmployed.pensionAccumulation) : 0;
  let psd = pct(sodraBase, cfg.selfEmployed.psd);
  const minPsdYear = round2(cfg.selfEmployed.monthlyMinPsd * 12);
  const psdMinApplied = input.minPsd && psd < minPsdYear;
  if (psdMinApplied) psd = minPsdYear;

  const totalTaxes = round2(sum(gpm, vsd, pension, psd));
  const net = round2(D(profit).sub(totalTaxes));

  return {
    income,
    expenses,
    profit,
    gpmBeforeCredit,
    credit,
    gpm,
    gpmEffectiveRate: profit > 0 ? gpm / profit : 0,
    sodraBase,
    sodraBaseCapped: rawBase > cap,
    vsd,
    pension,
    psd,
    psdMinApplied,
    totalTaxes,
    net,
    totalEffectiveRate: profit > 0 ? totalTaxes / profit : 0,
    progressiveApplied,
  };
}
