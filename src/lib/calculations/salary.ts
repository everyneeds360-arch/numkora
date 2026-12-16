import { getTaxYear, type TaxYearConfig } from "@/config/tax";
import { D, clampMin0, pct, progressive, round2, sum } from "@/lib/money";

export type NpdMode = "standard" | "none" | "disability0to25" | "disability30to55";
export type ContractType = "indefinite" | "fixedTerm";
export type AccidentGroup = "I" | "II" | "III" | "IV";

export interface SalaryOptions {
  year: number;
  npdMode: NpdMode;
  pensionAccumulation: boolean;
  contract: ContractType;
  accidentGroup: AccidentGroup;
  /** Budgetary institutions do not pay guarantee and long-term work benefit fund contributions. */
  budgetary: boolean;
}

export const defaultSalaryOptions: SalaryOptions = {
  year: 2026,
  npdMode: "standard",
  pensionAccumulation: false,
  contract: "indefinite",
  accidentGroup: "I",
  budgetary: false,
};

export interface SalaryResult {
  gross: number;
  npd: number;
  taxable: number;
  gpm: number;
  vsd: number;
  psd: number;
  pension: number;
  employeeTotal: number;
  net: number;
  employer: {
    unemployment: number;
    accident: number;
    guaranteeFund: number;
    longTermFund: number;
    total: number;
    rate: number;
  };
  totalCost: number;
  /** True if 12 × gross exceeds the annual VSD cap (cap applies cumulatively during the year). */
  vsdCapReached: boolean;
}

/** Monthly NPD for employment income (VMI formula: max − coefficient × (income − MMA)). */
export function monthlyNpd(gross: number, cfg: TaxYearConfig, mode: NpdMode = "standard"): number {
  switch (mode) {
    case "none":
      return 0;
    case "disability0to25":
      return Math.min(cfg.npd.disability0to25, gross);
    case "disability30to55":
      return Math.min(cfg.npd.disability30to55, gross);
    default: {
      const { monthlyMax, monthlyFullUpTo, coefficient } = cfg.npd;
      if (gross <= monthlyFullUpTo) return Math.min(monthlyMax, gross);
      return clampMin0(round2(D(monthlyMax).sub(D(coefficient).mul(D(gross).sub(monthlyFullUpTo)))));
    }
  }
}

export function employerRate(cfg: TaxYearConfig, opts: Pick<SalaryOptions, "contract" | "accidentGroup" | "budgetary">) {
  const e = cfg.employer;
  const unemployment = opts.contract === "fixedTerm" ? e.unemploymentFixedTerm : e.unemployment;
  const accident = e.accident[opts.accidentGroup];
  const guaranteeFund = opts.budgetary ? 0 : e.guaranteeFund;
  const longTermFund = opts.budgetary ? 0 : e.longTermFund;
  return { unemployment, accident, guaranteeFund, longTermFund, total: sum(unemployment, accident, guaranteeFund, longTermFund) };
}

export function grossToNet(gross: number, options: Partial<SalaryOptions> = {}): SalaryResult {
  const opts = { ...defaultSalaryOptions, ...options };
  const cfg = getTaxYear(opts.year);
  const g = round2(Math.max(0, gross));

  const npd = monthlyNpd(g, cfg, opts.npdMode);
  const taxable = round2(clampMin0(g - npd));
  // The payer applies the GPM rate according to the size of the individual payment.
  const gpm = progressive(taxable, cfg.gpm.employmentBrackets).total;
  const vsd = pct(g, cfg.employee.vsd);
  const psd = pct(g, cfg.employee.psd);
  const pension = opts.pensionAccumulation ? pct(g, cfg.employee.pensionAccumulation) : 0;
  const employeeTotal = round2(sum(gpm, vsd, psd, pension));
  const net = round2(D(g).sub(employeeTotal));

  const r = employerRate(cfg, opts);
  const employer = {
    unemployment: pct(g, r.unemployment),
    accident: pct(g, r.accident),
    guaranteeFund: pct(g, r.guaranteeFund),
    longTermFund: pct(g, r.longTermFund),
    total: 0,
    rate: r.total,
  };
  employer.total = round2(sum(employer.unemployment, employer.accident, employer.guaranteeFund, employer.longTermFund));

  return {
    gross: g,
    npd,
    taxable,
    gpm,
    vsd,
    psd,
    pension,
    employeeTotal,
    net,
    employer,
    totalCost: round2(sum(g, employer.total)),
    vsdCapReached: g * 12 > cfg.employee.vsdCapVdu * cfg.vdu,
  };
}

/**
 * Inverse of grossToNet. Net is strictly increasing in gross (the NPD taper never
 * outweighs the marginal rates), so a binary search over cents finds the smallest
 * gross whose net is at least the requested net.
 */
export function netToGross(net: number, options: Partial<SalaryOptions> = {}): SalaryResult {
  const target = round2(Math.max(0, net));
  if (target === 0) return grossToNet(0, options);
  let lo = 0;
  let hi = Math.round(target * 100 * 3) + 100; // net is always > 1/3 of gross here
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (grossToNet(mid / 100, options).net >= target) hi = mid;
    else lo = mid + 1;
  }
  return grossToNet(lo / 100, options);
}
