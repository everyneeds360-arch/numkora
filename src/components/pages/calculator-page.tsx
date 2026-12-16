import { BadgeCheck, ExternalLink, Sigma, TriangleExclamationPoint } from "lucide-react";
import { calcHref, categoryHref, getCalculator, getCategory, type CalculatorMeta } from "@/calculators/catalog";
import { REGISTRY } from "@/calculators/registry";
import { defaultRawValues, isVisible, validateInputs } from "@/calculators/validation";
import { CalculatorCard } from "@/components/cards/calculator-card";
import { CalculatorRunner } from "@/components/calculator/calculator-runner";
import { IconTile, type Tone } from "@/components/icon-tile";
import { getContent } from "@/content";
import { SITE_NAME, SITE_URL, tr, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatDMYString, formatOutput } from "@/lib/format";
import { Breadcrumbs } from "./breadcrumbs";

export function CalculatorPage({ meta, lang, dict }: { meta: CalculatorMeta; lang: Locale; dict: Dictionary }) {
  const content = getContent(meta.id);
  const def = REGISTRY[meta.id];
  const cat = getCategory(meta.category);
  const related = (content?.related ?? []).map((id) => getCalculator(id)).filter((m): m is CalculatorMeta => !!m);

  // Worked example computed from the calculator's own default inputs at build time.
  const exampleRaw = defaultRawValues(def, new Date(), lang !== "en");
  const exampleOutcome = validateInputs(def, exampleRaw);
  const example = exampleOutcome.values ? def.compute(exampleOutcome.values) : null;
  const exampleInputs = def.inputs.filter((i) => isVisible(i, exampleRaw));

  const status = {
    verified: { text: dict.calc.statusVerified, cls: "bg-success-soft text-success", icon: BadgeCheck },
    partial: { text: dict.calc.statusPartial, cls: "bg-warning-soft text-warning", icon: TriangleExclamationPoint },
    unverified: { text: dict.calc.statusUnverified, cls: "bg-warning-soft text-warning", icon: TriangleExclamationPoint },
    na: { text: dict.calc.statusNA, cls: "bg-surface-2 text-muted", icon: Sigma },
  }[meta.verification];

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: tr(meta.title, lang),
      description: tr(meta.short, lang),
      url: `${SITE_URL}${calcHref(lang, meta)}`,
      applicationCategory: meta.category === "taxes" || meta.category === "salary" || meta.category === "finance" ? "FinanceApplication" : "UtilitiesApplication",
      operatingSystem: "Any",
      inLanguage: lang,
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    },
  ];
  if (content?.faq.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: content.faq.map((f) => ({ "@type": "Question", name: tr(f.q, lang), acceptedAnswer: { "@type": "Answer", text: tr(f.a, lang) } })),
    });
  }

  return (
    <div className="container-page pt-6 sm:pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs
        items={[
          { name: dict.breadcrumbHome, href: `/${lang}` },
          { name: tr(cat.title, lang), href: categoryHref(lang, cat) },
          { name: tr(meta.title, lang), href: calcHref(lang, meta) },
        ]}
      />
      <header className="mt-5 mb-8 max-w-3xl">
        <div className="flex items-center gap-3">
          <IconTile name={meta.icon} category={meta.category} size="lg" />
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tr(meta.title, lang)}</h1>
        </div>
        {content && <p className="mt-4 text-lg leading-relaxed text-muted">{tr(content.intro, lang)}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ${status.cls}`}>
            <status.icon className="h-3.5 w-3.5" aria-hidden />
            {status.text}
          </span>
          {content?.lastVerified && (
            <span className="rounded-full bg-surface-2 px-2.5 py-1 text-muted">
              {dict.calc.lastVerified}: {formatDMYString(content.lastVerified)}
            </span>
          )}
        </div>
      </header>

      <CalculatorRunner id={meta.id} />

      {content && (
        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <article className="space-y-12 lg:col-span-8">
            <Section icon="BookOpen" tone="blue" title={dict.calc.howItWorks}>
              <div className="prose-calc text-[15px] text-foreground/90">
                {tr(content.how, lang)
                  .split("\n\n")
                  .map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
              </div>
            </Section>

            <Section icon="Sigma" tone="violet" title={dict.calc.formula}>
              <pre className="overflow-x-auto rounded-2xl border bg-surface p-5 font-mono text-[13px] leading-7 whitespace-pre-wrap">{tr(content.formula, lang)}</pre>
            </Section>

            <Section icon="FlaskConical" tone="emerald" title={dict.calc.example}>
              <p className="text-[15px] leading-relaxed">{tr(content.example, lang)}</p>
              {example && (
                <div className="mt-4 grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2">
                  <dl className="space-y-1.5 text-sm">
                    {exampleInputs.map((i) => {
                      const v = exampleRaw[i.key];
                      const shown =
                        i.type === "select"
                          ? tr(i.options.find((o) => o.value === v)?.label ?? String(v), lang)
                          : i.type === "toggle"
                            ? v
                              ? "✓"
                              : "—"
                            : i.type === "date"
                              ? formatDMYString(String(v))
                              : `${v}${i.unit ? ` ${tr(i.unit, lang)}` : ""}`;
                      return (
                        <div key={i.key} className="flex justify-between gap-3">
                          <dt className="text-muted">{tr(i.label, lang)}</dt>
                          <dd className="text-right font-medium">{shown}</dd>
                        </div>
                      );
                    })}
                  </dl>
                  <dl className="space-y-1.5 border-t pt-4 text-sm sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                    {[example.primary, ...(example.secondary ?? [])].map((o, i) => (
                      <div key={i} className="flex justify-between gap-3">
                        <dt className="text-muted">{tr(o.label, lang)}</dt>
                        <dd className={i === 0 ? "text-right font-semibold text-primary" : "text-right font-medium"}>{formatOutput(o, lang)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </Section>

            {content.faq.length > 0 && (
              <Section icon="CircleQuestionMark" tone="orange" title={dict.calc.faq}>
                <div className="divide-y rounded-2xl border bg-card">
                  {content.faq.map((f, i) => (
                    <details key={i} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                        {tr(f.q, lang)}
                        <span className="text-xl leading-none text-subtle transition group-open:rotate-45" aria-hidden>
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-[15px] leading-relaxed text-muted">{tr(f.a, lang)}</p>
                    </details>
                  ))}
                </div>
              </Section>
            )}
          </article>

          <aside className="space-y-6 lg:col-span-4">
            <div className="section-wash rounded-2xl border bg-surface p-5 lg:sticky lg:top-24">
              <h2 className="flex items-center gap-2.5 text-sm font-semibold">
                <IconTile name="ShieldCheck" tone="teal" size="xs" />
                {dict.calc.sources}
              </h2>
              {content.sources?.length ? (
                <ul className="mt-3 space-y-2.5 text-sm">
                  {content.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-1.5 text-primary hover:underline">
                        <span>{s.title}</span>
                        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted">{status.text}</p>
              )}
              {content.lastVerified && (
                <p className="mt-4 text-xs text-muted">
                  {dict.calc.lastVerified}: {formatDMYString(content.lastVerified)}
                </p>
              )}
              <p className="mt-4 border-t pt-4 text-xs leading-relaxed text-muted">{dict.disclaimer}</p>
            </div>
          </aside>
        </div>
      )}

      {related.length > 0 && (
        <section className="no-print mt-16" aria-labelledby="related">
          <h2 id="related" className="mb-5 flex items-center gap-3 text-xl font-semibold tracking-tight">
            <IconTile name="LayoutGrid" tone="indigo" size="sm" />
            {dict.calc.related}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((m) => (
              <CalculatorCard key={m.id} meta={m} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Section({ icon, tone, title, children }: { icon: string; tone: Tone; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold tracking-tight">
        <IconTile name={icon} tone={tone} size="sm" />
        {title}
      </h2>
      {children}
    </section>
  );
}
