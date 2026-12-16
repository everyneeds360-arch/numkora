"use client";

import { MotionConfig } from "motion/react";
import { createContext, use, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

const I18nContext = createContext<{ lang: Locale; dict: Dictionary } | null>(null);

export function Providers({ lang, dict, children }: { lang: Locale; dict: Dictionary; children: ReactNode }) {
  return (
    <I18nContext value={{ lang, dict }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </I18nContext>
  );
}

export function useI18n() {
  const ctx = use(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <Providers>");
  return ctx;
}
