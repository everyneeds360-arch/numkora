/**
 * Expected values are hand-calculated from the official 2026 parameters
 * (Sodra / VMI documents referenced in src/config/tax/2026.ts), not taken from the code.
 */
import { describe, expect, it } from "vitest";
import { getTaxYear } from "@/config/tax";
import { annualEmploymentGpm, annualNpd } from "@/lib/calculations/income-tax";
import { individualActivity, ivCredit } from "@/lib/calculations/individual-activity";
import { grossToNet, monthlyNpd, netToGross } from "@/lib/calculations/salary";
import { progressive } from "@/lib/money";

const cfg26 = getTaxYear(2026);
const cfg25 = getTaxYear(2025);

describe("tax config", () => {
  it("2026 employee rates sum to 19.5 % and VSD = 12.52 %", () => {
    const e = cfg26.employee;
    expect(e.pension + e.sickness + e.maternity).toBeCloseTo(e.vsd, 10);
    expect(e.vsd + e.psd).toBeCloseTo(0.195, 10);
  });
  it("2026 GPM thresholds equal 36 and 60 VDU", () => {
    expect(cfg26.gpm.employmentBrackets[0].upTo).toBeCloseTo(36 * cfg26.vdu, 2);
    expect(cfg26.gpm.employmentBrackets[1].upTo).toBeCloseTo(60 * cfg26.vdu, 2);
  });
  it("monthly minimum PSD equals 6.98 % of MMA", () => {
    expect(Math.round(cfg26.mma * cfg26.employee.psd * 100) / 100).toBe(cfg26.selfEmployed.monthlyMinPsd);
  });
  it("rejects unknown and unpublished years", () => {
    expect(() => getTaxYear(2027)).toThrow();
    expect(() => getTaxYear(1999)).toThrow();
  });
});

describe("monthly NPD", () => {
  it("full NPD up to MMA", () => {
    expect(monthlyNpd(0, cfg26)).toBe(0);
    expect(monthlyNpd(500, cfg26)).toBe(500);
    expect(monthlyNpd(1153, cfg26)).toBe(747);
  });
  it("tapers above MMA", () => {
    expect(monthlyNpd(2000, cfg26)).toBe(331.97);
    expect(monthlyNpd(2677.49, cfg26)).toBe(0); // 747 − 0.49 × 1524.49 = −0.0001 → clamped to 0
    expect(monthlyNpd(2677.4, cfg26)).toBe(0.04); // 747 − 0.49 × 1524.40 = 0.044 → 0.04
  });
  it("is zero for high pay and never negative", () => {
    expect(monthlyNpd(3000, cfg26)).toBe(0);
    expect(monthlyNpd(100000, cfg26)).toBe(0);
  });
  it("uses year-specific MMA (2025: 1 038 €)", () => {
    expect(monthlyNpd(2000, cfg25)).toBe(275.62);
  });
  it("fixed disability NPD", () => {
    expect(monthlyNpd(2000, cfg26, "disability0to25")).toBe(1127);
    expect(monthlyNpd(2000, cfg26, "disability30to55")).toBe(1057);
    expect(monthlyNpd(2000, cfg26, "none")).toBe(0);
  });
});

describe("salary gross → net (2026)", () => {
  it("2 000 € gross", () => {
    const r = grossToNet(2000);
    expect(r.npd).toBe(331.97);
    expect(r.gpm).toBe(333.61);
    expect(r.vsd).toBe(250.4);
    expect(r.psd).toBe(139.6);
    expect(r.net).toBe(1276.39);
    expect(r.employer.total).toBe(35.4);
    expect(r.totalCost).toBe(2035.4);
  });
  it("minimum wage 1 153 €", () => {
    const r = grossToNet(1153);
    expect(r.gpm).toBe(81.2);
    expect(r.vsd).toBe(144.36);
    expect(r.psd).toBe(80.48);
    expect(r.net).toBe(846.96);
  });
  it("3 000 € (no NPD)", () => {
    const r = grossToNet(3000);
    expect(r.npd).toBe(0);
    expect(r.gpm).toBe(600);
    expect(r.net).toBe(1815);
  });
  it("zero and negative input", () => {
    expect(grossToNet(0).net).toBe(0);
    expect(grossToNet(-500).gross).toBe(0);
  });
  it("pension accumulation adds 3 % of gross to employee deductions only", () => {
    const r = grossToNet(2000, { pensionAccumulation: true });
    expect(r.pension).toBe(60);
    expect(r.net).toBe(1216.39);
    expect(r.employer.total).toBe(35.4);
  });
  it("employer variants", () => {
    expect(grossToNet(2000, { contract: "fixedTerm" }).employer.total).toBe(49.8);
    expect(grossToNet(2000, { budgetary: true }).employer.total).toBe(29);
    expect(grossToNet(2000, { accidentGroup: "IV" }).employer.accident).toBe(28);
  });
  it("disability NPD", () => {
    expect(grossToNet(2000, { npdMode: "disability0to25" }).net).toBe(1435.4);
  });
  it("2025 parameters", () => {
    const r = grossToNet(2000, { year: 2025 });
    expect(r.gpm).toBe(344.88);
    expect(r.net).toBe(1265.12);
  });
  it("decimal input is rounded to cents", () => {
    expect(grossToNet(1999.999).gross).toBe(2000);
  });
  it("flags the annual VSD ceiling", () => {
    expect(grossToNet(11000).vsdCapReached).toBe(false);
    expect(grossToNet(12000).vsdCapReached).toBe(true);
  });
});

describe("salary net → gross", () => {
  it.each([500, 846.96, 1276.39, 1500, 5000, 25000])("round-trips net %s", (net) => {
    const r = netToGross(net);
    expect(r.net).toBeGreaterThanOrEqual(net);
    // the next cent down must not reach the requested net (smallest gross)
    expect(grossToNet(r.gross - 0.01).net).toBeLessThan(net);
  });
  it("1 276,39 € net ≈ 2 000 € gross", () => {
    const r = netToGross(1276.39);
    expect(r.gross).toBeGreaterThanOrEqual(1999.98);
    expect(r.gross).toBeLessThanOrEqual(2000);
  });
  it("zero", () => expect(netToGross(0).gross).toBe(0));
});

describe("progressive brackets", () => {
  it("exactly on the 36 VDU boundary", () => {
    expect(progressive(83237.4, cfg26.gpm.employmentBrackets).total).toBe(16647.48);
  });
  it("spans all three brackets", () => {
    // 83 237.40 × 20 % + 55 491.60 × 25 % + 11 271 × 32 %
    expect(progressive(150000, cfg26.gpm.employmentBrackets).total).toBe(34127.1);
  });
  it("zero", () => expect(progressive(0, cfg26.gpm.employmentBrackets).total).toBe(0));
});

describe("annual GPM", () => {
  it("annual NPD formula", () => {
    expect(annualNpd(13836, cfg26)).toBe(8964);
    expect(annualNpd(30000, cfg26)).toBe(1043.64);
    expect(annualNpd(40000, cfg26)).toBe(0);
  });
  it("30 000 € with estimated withholding", () => {
    const r = annualEmploymentGpm({ year: 2026, income: 30000, npdMode: "standard", withheld: null });
    expect(r.gpm).toBe(5791.27);
    expect(r.withheld).toBe(5791.32);
    expect(r.difference).toBe(0.05);
  });
  it("high income uses 25 % and 32 %", () => {
    const r = annualEmploymentGpm({ year: 2026, income: 150000, npdMode: "standard", withheld: 30000 });
    expect(r.gpm).toBe(34127.1);
    expect(r.difference).toBe(-4127.1);
  });
  it("low income", () => {
    expect(annualEmploymentGpm({ year: 2026, income: 10000, npdMode: "standard", withheld: 0 }).gpm).toBe(207.2);
  });
});

describe("individual activity", () => {
  const base = { year: 2026, expenseMode: "actual" as const, expenses: 0, pensionAccumulation: false, otherIncome: 0, minPsd: false };
  it("credit: 5 % effective up to 20 000 €", () => {
    expect(ivCredit(10000, cfg26)).toBe(1500);
    expect(individualActivity({ ...base, income: 10000 }).gpm).toBe(500);
    expect(individualActivity({ ...base, income: 20000 }).gpm).toBe(1000);
  });
  it("credit phases out to zero at 42 500 €", () => {
    expect(ivCredit(42500, cfg26)).toBe(0);
    expect(individualActivity({ ...base, income: 42500 }).gpm).toBe(8500);
  });
  it("30 000 € income with flat 30 % expenses", () => {
    const r = individualActivity({ ...base, expenseMode: "flat", income: 30000 });
    expect(r.expenses).toBe(9000);
    expect(r.profit).toBe(21000);
    expect(r.credit).toBe(3010);
    expect(r.gpm).toBe(1190);
    expect(r.sodraBase).toBe(18900);
    expect(r.vsd).toBe(2366.28);
    expect(r.psd).toBe(1319.22);
    expect(r.net).toBe(16124.5);
  });
  it("above 42 500 € the progressive scale applies", () => {
    const r = individualActivity({ ...base, income: 50000 });
    expect(r.progressiveApplied).toBe(true);
    expect(r.gpm).toBe(10000);
  });
  it("Sodra base is capped at 43 VDU", () => {
    const r = individualActivity({ ...base, income: 200000 });
    expect(r.sodraBase).toBe(99422.45);
    expect(r.vsd).toBe(12447.69);
    expect(r.sodraBaseCapped).toBe(true);
  });
  it("expenses never exceed income; zero income", () => {
    expect(individualActivity({ ...base, income: 1000, expenses: 5000 }).profit).toBe(0);
    expect(individualActivity({ ...base, income: 0 }).totalTaxes).toBe(0);
  });
  it("minimum PSD option", () => {
    expect(individualActivity({ ...base, income: 1000, minPsd: true }).psd).toBe(965.76);
  });
  it("2025: 15 % with credit up to 35 000 €", () => {
    expect(individualActivity({ ...base, year: 2025, income: 20000 }).gpm).toBe(1000);
    expect(individualActivity({ ...base, year: 2025, income: 35000 }).gpm).toBe(5250);
    expect(individualActivity({ ...base, year: 2025, income: 50000 }).gpm).toBe(7500);
  });
});
