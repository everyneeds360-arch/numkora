import type { CalculatorDef } from "./types";
import { breakEvenDef, marginDef, roiDef, vatDef } from "./defs/business";
import { bricksDef, concreteDef, paintDef, roofDef, tilesDef, wallpaperDef } from "./defs/construction";
import { ageDef, datesDef, discountDef, electricityDef, fuelDef, percentageDef, splitBillDef } from "./defs/daily";
import { compoundDef, inflationDef, leasingDef, loanDef, mortgageDef, savingsGoalDef } from "./defs/finance";
import { bmiDef, caloriesDef, pregnancyDef, unitsDef } from "./defs/health-units";
import { employerCostDef, hourlyDef, overtimeDef, salaryDef, sickLeaveDef, vacationDef } from "./defs/salary";
import { dividendsDef, incomeTaxDef, individualActivityDef, profitTaxDef, propertyTaxDef, sodraDef } from "./defs/taxes";

const all: CalculatorDef[] = [
  salaryDef,
  employerCostDef,
  hourlyDef,
  overtimeDef,
  vacationDef,
  sickLeaveDef,
  incomeTaxDef,
  individualActivityDef,
  sodraDef,
  profitTaxDef,
  dividendsDef,
  propertyTaxDef,
  vatDef,
  marginDef,
  breakEvenDef,
  roiDef,
  loanDef,
  mortgageDef,
  leasingDef,
  compoundDef,
  savingsGoalDef,
  inflationDef,
  percentageDef,
  discountDef,
  fuelDef,
  electricityDef,
  datesDef,
  ageDef,
  splitBillDef,
  concreteDef,
  tilesDef,
  paintDef,
  wallpaperDef,
  bricksDef,
  roofDef,
  bmiDef,
  caloriesDef,
  pregnancyDef,
  unitsDef,
];

export const REGISTRY: Record<string, CalculatorDef> = Object.fromEntries(all.map((d) => [d.id, d]));
