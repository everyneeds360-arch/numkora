import type { L } from "@/i18n/config";

export interface Source {
  title: string;
  url: string;
}

export interface CalcContent {
  intro: L;
  /** Paragraphs separated by blank lines. */
  how: L;
  /** One formula per line. */
  formula: L;
  /** Scenario text; the numbers are computed from the calculator defaults at build time. */
  example: L;
  faq: { q: L; a: L }[];
  sources?: Source[];
  /** ISO date when figures were last checked against the sources. */
  lastVerified?: string;
  related?: string[];
}
