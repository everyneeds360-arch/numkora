"use client";

import Link from "next/link";
import { popularCalculators, calcHref } from "@/calculators/catalog";
import { useI18n } from "@/components/providers";
import { tr } from "@/i18n/config";

export default function NotFound() {
  const { lang, dict } = useI18n();
  return (
    <div className="container-page py-24 text-center">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{dict.notFound.title}</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">{dict.notFound.text}</p>
      <ul className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-2">
        {popularCalculators()
          .slice(0, 6)
          .map((m) => (
            <li key={m.id}>
              <Link href={calcHref(lang, m)} className="inline-block rounded-full border bg-card px-3 py-1.5 text-sm hover:border-primary hover:text-primary">
                {tr(m.title, lang)}
              </Link>
            </li>
          ))}
      </ul>
      <Link href={`/${lang}`} className="mt-10 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
        {dict.notFound.back}
      </Link>
    </div>
  );
}
