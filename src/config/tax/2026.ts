import { SOURCES } from "./sources";
import type { TaxYearConfig } from "./types";

const VDU = 2312.15;

/**
 * 2026 tax parameters. Figures verified against the Sodra and VMI documents listed in
 * `sources` on 2026-12-16. Anything not quoted literally is marked in `status`.
 */
export const tax2026: TaxYearConfig = {
  year: 2026,
  dataStatus: "verified",
  effectiveFrom: "2026-01-01",
  effectiveTo: "2026-12-31",
  lastVerified: "2026-12-16",

  mma: 1153,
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
      { upTo: 83237.4, rate: 0.2 }, // 36 VDU
      { upTo: 138729, rate: 0.25 }, // 60 VDU
      { upTo: null, rate: 0.32 },
    ],
    bracketsVdu: [36, 60],
    dividends: 0.15,
    benefits: 0.15,
  },

  npd: {
    monthlyMax: 747,
    monthlyFullUpTo: 1153,
    coefficient: 0.49,
    annualMax: 8964,
    annualFullUpTo: 13836,
    disability0to25: 1127,
    disability30to55: 1057,
  },

  selfEmployed: {
    vsd: 0.1252,
    psd: 0.0698,
    pensionAccumulation: 0.03,
    baseShare: 0.9,
    capVdu: 43,
    monthlyMinPsd: 80.48,
  },

  individualActivity: {
    baseRate: 0.2,
    creditRate: 0.15,
    creditFullUpTo: 20000,
    creditEndsAt: 42500,
    progressiveAboveCredit: true,
    flatExpenseShare: 0.3,
  },

  profitTax: {
    standard: 0.17,
    small: 0.07,
    smallRevenueLimit: 300000,
    smallMaxEmployees: 10,
  },

  vat: {
    standard: 0.21,
    reduced: [0.12, 0.05, 0],
    registrationThreshold: 45000,
  },

  realEstateIndividuals: [
    { upTo: 50000, rate: 0 },
    { upTo: 200000, rate: 0.002 },
    { upTo: 400000, rate: 0.004 },
    { upTo: 600000, rate: 0.006 },
    { upTo: 1000000, rate: 0.008 },
    { upTo: null, rate: 0.01 },
  ],
  realEstateMainHomeExemption: 450000,

  status: {
    "individualActivity.creditFormula": "derived",
    "selfEmployed.baseShare": "derived",
    "profitTax.smallMaxEmployees": "needs-verification",
    realEstateMainHomeExemption: "derived",
  },
  notes: [
    "IV mokesčio kreditas: kreditas = I × 0,15, kai I ≤ 20 000 €; kreditas = I × (0,15 − 2/300 000 × (I − 20 000)), kai 20 000 < I ≤ 42 500 €. Koeficientas išvestas iš VMI nurodytų efektyvių tarifų (5–20 %) ir atitinka VMI žemės ūkio pavyzdžio struktūrą.",
    "IV VSD/PSD bazė (90 % apmokestinamojo pelno) — „Sodra“ nurodo, kad 2026 m. tarifai tokie pat kaip 2025 m.; 90 % bazė tiesiogiai dokumente necituojama.",
    "Pagrindinio būsto neapmokestinamoji suma (ne mažiau kaip 450 000 €) nustatoma savivaldybės; skaičiuoklė ją modeliuoja kaip atimamą iš vertės.",
  ],
  sources: [SOURCES.sodraEmployers2026, SOURCES.sodraSelfEmployed2026, SOURCES.vmiChanges2026, SOURCES.finminVat, SOURCES.vmiIvExpenses],
};
