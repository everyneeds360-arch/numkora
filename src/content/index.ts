import "server-only";
import { BUSINESS_FINANCE_CONTENT } from "./business-finance";
import { EVERYDAY_CONTENT } from "./everyday";
import { TAX_SALARY_CONTENT } from "./tax-salary";
import type { CalcContent } from "./types";

export const CONTENT: Record<string, CalcContent> = {
  ...TAX_SALARY_CONTENT,
  ...BUSINESS_FINANCE_CONTENT,
  ...EVERYDAY_CONTENT,
};

export const getContent = (id: string): CalcContent | undefined => CONTENT[id];
