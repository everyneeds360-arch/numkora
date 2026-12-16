import { SOURCES } from "./sources";
import type { TaxYearConfig } from "./types";

const VDU = 2108.88;

/**
 * 2025 tax parameters. NOT fully re-verified in the 2026-12-16 review: only the
 * figures that the 2026 VMI/Sodra documents describe as "unchanged" or as the
 * pre-2026 state are treated as verified. Everything else is flagged.
 */
export const tax2025: TaxYearConfig = {
  year: 2025,
  dataStatus: "partial",
  effectiveFrom: "2025-01-01",
  effectiveTo: "2025-12-31",
  lastVerified: "2026-12-16",

  mma: 1038,
  vdu: VDU,

  employee: {
    pension: 0.0872,
    sickness: 0.0199,
    maternity: 0.0181,
    vsd: 0.1252,
    psd: 0.0698,
    pensionAccumulation: 0.03,
    vsdCapVdu: 60,
  },

  employer: {
    unemployment: 0.0131,
    unemploymentFixedTerm: 0.0203,
    accident: { I: 0.0014, II: 0.0049, III: 0.007, IV: 0.014 },
    guaranteeFund: 0.0016,
    longTermFund: 0.0016,
  },

  gpm: {
    employmentBrackets: [
      { upTo: 126532.8, rate: 0.2 }, // 60 VDU
      { upTo: null, rate: 0.32 },
    ],
    bracketsVdu: [60],
    dividends: 0.15,
    benefits: 0.15,
  },

  npd: {
    monthlyMax: 747,
    monthlyFullUpTo: 1038,
    coefficient: 0.49,
    annualMax: 8964,
    annualFullUpTo: 12456,
    disability0to25: 1127,
    disability30to55: 1057,
  },

  selfEmployed: {
    vsd: 0.1252,
    psd: 0.0698,
    pensionAccumulation: 0.03,
    baseShare: 0.9,
    capVdu: 43,
    monthlyMinPsd: 72.45,
  },

  individualActivity: {
    baseRate: 0.15,
    creditRate: 0.1,
    creditFullUpTo: 20000,
    creditEndsAt: 35000,
    progressiveAboveCredit: false,
    flatExpenseShare: 0.3,
  },

  profitTax: {
    standard: 0.16,
    small: 0.06,
    smallRevenueLimit: 300000,
    smallMaxEmployees: 10,
  },

  vat: {
    standard: 0.21,
    reduced: [0.09, 0.05, 0],
    registrationThreshold: 45000,
  },

  realEstateIndividuals: null,
  realEstateMainHomeExemption: null,

  status: {
    mma: "needs-verification",
    vdu: "needs-verification",
    "gpm.employmentBrackets": "needs-verification",
    "npd.monthlyFullUpTo": "needs-verification",
    "individualActivity.creditFormula": "needs-verification",
    "profitTax.standard": "needs-verification",
    "profitTax.small": "needs-verification",
    "profitTax.smallMaxEmployees": "needs-verification",
    "selfEmployed.monthlyMinPsd": "derived",
  },
  notes: [
    "2025 m. duomenys šios peržiūros metu nebuvo pakartotinai patikrinti oficialiuose šaltiniuose. Naudokite tik orientaciniams palyginimams.",
    "PVM 9 % lengvatinis tarifas galiojo iki 2025-12-31 (VMI 2026 m. pakeitimų apžvalga).",
  ],
  sources: [SOURCES.vmiChanges2026, SOURCES.finminVat],
};
