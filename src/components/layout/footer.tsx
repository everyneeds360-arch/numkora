import Link from "next/link";
import { CATEGORIES, categoryHref } from "@/calculators/catalog";
import { pageHref } from "@/config/routes";
import { tr, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Logo } from "./logo";

export function Footer({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const f = dict.footer;
  const col = "space-y-2.5 text-sm";
  const link = "text-muted transition hover:text-foreground";
  return (
    <footer className="no-print mt-24 border-t bg-surface">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 text-sm font-semibold text-foreground">{dict.brand.tagline}</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{f.tagline}</p>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold">{f.product}</h2>
          <ul className={col}>
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <Link href={categoryHref(lang, c)} className={link}>
                  {tr(c.title, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold">{f.company}</h2>
          <ul className={col}>
            <li>
              <Link href={pageHref(lang, "about")} className={link}>
                {f.about}
              </Link>
            </li>
            <li>
              <Link href={pageHref(lang, "contact")} className={link}>
                {f.contact}
              </Link>
            </li>
            <li>
              <Link href={pageHref(lang, "all")} className={link}>
                {dict.nav.all}
              </Link>
            </li>
            <li>
              <Link href={pageHref(lang, "sitemap")} className={link}>
                {f.sitemap}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold">{f.legal}</h2>
          <ul className={col}>
            <li>
              <Link href={pageHref(lang, "privacy")} className={link}>
                {f.privacy}
              </Link>
            </li>
            <li>
              <Link href={pageHref(lang, "terms")} className={link}>
                {f.terms}
              </Link>
            </li>
            <li>
              <Link href={pageHref(lang, "disclaimer")} className={link}>
                {f.disclaimer}
              </Link>
            </li>
            <li>
              <Link href={pageHref(lang, "cookies")} className={link}>
                {f.cookies}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Numkora. {f.rights}
          </p>
          <p className="max-w-2xl sm:text-right">{dict.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
