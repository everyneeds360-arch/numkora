/**
 * Verification status of a single parameter.
 * - verified: read directly from an official source listed in `sources`.
 * - derived: computed from verified figures (e.g. a formula coefficient), documented in `notes`.
 * - needs-verification: not confirmed against an official source in the last review.
 */
export type VerificationStatus = "verified" | "derived" | "needs-verification";

export interface TaxSource {
  id: string;
  title: string;
  publisher: "VMI" | "Sodra" | "Finansų ministerija" | "e-TAR" | "Seimas";
  url: string;
}

export interface Bracket {
  /** Upper bound (inclusive) of the bracket in EUR, `null` = no upper bound. */
  upTo: number | null;
  rate: number;
}

export interface TaxYearConfig {
  year: number;
  /** Overall data quality for the year. `pending` years must not be used for calculations. */
  dataStatus: "verified" | "partial" | "pending";
  effectiveFrom: string;
  effectiveTo: string;
  lastVerified: string;

  /** Minimum monthly wage (MMA), EUR. */
  mma: number;
  /** Average wage (VDU) used for insurance and GPM thresholds, EUR. */
  vdu: number;

  employee: {
    pension: number;
    sickness: number;
    maternity: number;
    /** Employee VSD total = pension + sickness + maternity. */
    vsd: number;
    /** Compulsory health insurance (PSD). */
    psd: number;
    /** Additional contribution for pension accumulation participants. */
    pensionAccumulation: number;
    /** Annual cap of the VSD base in VDU multiples. PSD is not capped for employees. */
    vsdCapVdu: number;
  };

  employer: {
    unemployment: number;
    unemploymentFixedTerm: number;
    accident: { I: number; II: number; III: number; IV: number };
    guaranteeFund: number;
    longTermFund: number;
  };

  gpm: {
    /** Progressive annual brackets for employment (and aggregated) income, upper bounds in EUR. */
    employmentBrackets: Bracket[];
    /** Thresholds expressed in VDU multiples (documentation). */
    bracketsVdu: number[];
    dividends: number;
    benefits: number;
  };

  npd: {
    monthlyMax: number;
    /** Income level up to which the full monthly NPD applies (= MMA). */
    monthlyFullUpTo: number;
    coefficient: number;
    annualMax: number;
    annualFullUpTo: number;
    /** Fixed NPD for reduced working capacity 0–25 %. */
    disability0to25: number;
    /** Fixed NPD for reduced working capacity 30–55 %. */
    disability30to55: number;
  };

  selfEmployed: {
    vsd: number;
    psd: number;
    pensionAccumulation: number;
    /** Share of taxable profit used as the Sodra contribution base. */
    baseShare: number;
    /** Annual cap of the contribution base in VDU multiples. */
    capVdu: number;
    /** Monthly PSD for persons who must pay it themselves (6,98 % of MMA). */
    monthlyMinPsd: number;
  };

  individualActivity: {
    /** Nominal GPM rate before the tax credit. */
    baseRate: number;
    /** Credit rate applied up to `creditFullUpTo` (gives the minimum effective rate). */
    creditRate: number;
    creditFullUpTo: number;
    /** Taxable income at which the credit reaches zero. */
    creditEndsAt: number;
    /** Above `creditEndsAt` income is taxed on the progressive scale (true) or at `baseRate` (false). */
    progressiveAboveCredit: boolean;
    flatExpenseShare: number;
  };

  profitTax: {
    standard: number;
    small: number;
    smallRevenueLimit: number;
    smallMaxEmployees: number;
  };

  vat: {
    standard: number;
    reduced: number[];
    registrationThreshold: number;
  };

  /** Real estate tax brackets for natural persons (marginal), `null` if not modelled for the year. */
  realEstateIndividuals: Bracket[] | null;
  realEstateMainHomeExemption: number | null;

  /** Status per parameter path, e.g. "gpm.employmentBrackets". Missing key = verified. */
  status: Partial<Record<string, VerificationStatus>>;
  notes: string[];
  sources: TaxSource[];
}
