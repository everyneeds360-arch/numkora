import { ArrowRight, BadgeCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CALCULATORS, CATEGORIES, calcHref, calculatorsIn, categoryHref, getCalculator, popularCalculators } from "@/calculators/catalog";
import { CalculatorCard } from "@/components/cards/calculator-card";
import { PersonalSection } from "@/components/cards/personal-section";
import { FadeIn } from "@/components/fade-in";
import { CATEGORY_TONE, IconTile, TONES, toneWash, type Tone } from "@/components/icon-tile";
import { HeroSearch } from "@/components/search/hero-search";
import { pageHref } from "@/config/routes";
import { SITE_NAME, SITE_URL, hasLocale, locales, tr, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatEUR } from "@/lib/format";
import { grossToNet } from "@/lib/calculations/salary";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: { absolute: dict.brand.homeTitle },
    description: dict.brand.homeDescription,
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}`])), "x-default": "/lt" },
    },
    openGraph: {
      title: dict.brand.homeTitle,
      description: dict.brand.homeDescription,
      url: `/${lang}`,
      siteName: SITE_NAME,
      images: [{ url: `/${lang}/opengraph-image`, width: 1200, height: 630, alt: dict.brand.homeTitle }],
    },
    twitter: { card: "summary_large_image", title: dict.brand.homeTitle, description: dict.brand.homeDescription, images: [`/${lang}/opengraph-image`] },
  };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const popular = popularCalculators();
  const shortcuts = [
    { id: "vat", label: { lt: "PVM", en: "VAT", ru: "НДС" } },
    { id: "salary", label: { lt: "Atlyginimas", en: "Salary", ru: "Зарплата" } },
    { id: "individual-activity", label: { lt: "Individuali veikla", en: "Self-employed", ru: "ИД" } },
    { id: "loan", label: { lt: "Paskola", en: "Loan", ru: "Кредит" } },
    { id: "income-tax", label: { lt: "GPM permoka", en: "Tax refund", ru: "Возврат налога" } },
  ].map((s) => ({ ...getCalculator(s.id)!, shortLabel: s.label[lang] }));
  const newest = CALCULATORS.filter((c) => c.popular === undefined).slice(0, 6);

  const orgId = `${SITE_URL}/#organization`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: SITE_NAME,
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/numkora-512.png`, width: 512, height: 512 },
        slogan: dict.brand.tagline,
        areaServed: ["LT", "EU"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/${lang}#website`,
        name: SITE_NAME,
        alternateName: "Numkora.com",
        url: `${SITE_URL}/${lang}`,
        inLanguage: lang,
        description: dict.brand.homeDescription,
        publisher: { "@id": orgId },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden">
        <div className="hero-glow absolute inset-0" aria-hidden />
        <div className="grid-pattern absolute inset-0" aria-hidden />
        <div className="container-page relative pb-16 pt-14 text-center sm:pb-20 sm:pt-20">
          <FloatingIcons />
          <FadeIn>
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-card/80 px-3 py-1 text-xs font-medium text-muted shadow-[var(--shadow-soft)] backdrop-blur">
              <BadgeCheck className="h-3.5 w-3.5 text-success" aria-hidden />
              {dict.hero.badge}
            </span>
          </FadeIn>
          <FadeIn delay={0.05}>
            <h1 className="text-gradient mx-auto mt-6 max-w-3xl pb-1 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              {dict.hero.title}
            </h1>
          </FadeIn>
          <FadeIn delay={0.1}>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted text-balance">{dict.hero.subtitle}</p>
          </FadeIn>
          <FadeIn delay={0.15} className="mt-9">
            <HeroSearch />
          </FadeIn>
          <FadeIn delay={0.2}>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
              <span className="text-muted">{dict.hero.popular}</span>
              {shortcuts.map((c) => (
                <Link
                  key={c.id}
                  href={calcHref(lang, c)}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-card/80 py-1 pl-1 pr-3 font-medium text-foreground shadow-[var(--shadow-soft)] backdrop-blur transition hover:-translate-y-px hover:border-primary hover:text-primary motion-reduce:hover:translate-y-0"
                >
                  <IconTile name={c.icon} category={c.category} size="xs" className="!h-6 !w-6 !rounded-full" />
                  {c.shortLabel}
                </Link>
              ))}
            </div>
          </FadeIn>
          <FadeIn delay={0.22}>
            <StatsStrip lang={lang} />
          </FadeIn>
          <FadeIn delay={0.28}>
            <HeroPreview lang={lang} />
          </FadeIn>
        </div>
      </section>

      <PersonalSection />

      <section className="container-page mt-16" aria-labelledby="cats">
        <SectionHead id="cats" icon="LayoutGrid" tone="indigo" title={dict.home.categories} sub={dict.home.categoriesSub} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {CATEGORIES.map((c) => {
            const tone = CATEGORY_TONE[c.id];
            return (
              <Link
                key={c.id}
                href={categoryHref(lang, c)}
                className="group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)] transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0"
                style={{ backgroundImage: toneWash(tone) }}
              >
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 opacity-80"
                  style={{ backgroundImage: `linear-gradient(90deg, ${TONES[tone][0]}, ${TONES[tone][1]})` }}
                  aria-hidden
                />
                <IconTile name={c.icon} tone={tone} size="lg" className="transition duration-300 group-hover:scale-105 group-hover:-rotate-3 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0" />
                <h3 className="mt-4 font-semibold">{tr(c.title, lang)}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{tr(c.description, lang)}</p>
                <p className="mt-4 flex items-center justify-between text-xs font-medium">
                  <span className="rounded-full px-2 py-0.5" style={{ background: `color-mix(in oklab, ${TONES[tone][1]} 12%, transparent)`, color: `color-mix(in oklab, ${TONES[tone][1]} 85%, var(--foreground))` }}>
                    {calculatorsIn(c.id).length} {dict.home.calculatorsCount}
                  </span>
                  <ArrowRight className="h-4 w-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden />
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-page mt-20" aria-labelledby="popular">
        <SectionHead id="popular" icon="Flame" tone="orange" title={dict.home.popular} sub={dict.home.popularSub} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.slice(0, 9).map((m) => (
            <CalculatorCard key={m.id} meta={m} lang={lang} />
          ))}
        </div>
      </section>

      <section className="container-page mt-20" aria-labelledby="newest">
        <SectionHead id="newest" icon="Sparkles" tone="pink" title={dict.home.newest} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {newest.map((m) => (
            <CalculatorCard key={m.id} meta={m} lang={lang} />
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href={pageHref(lang, "all")}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-[#2453ff] via-[#5b4bff] to-[#8b5cf6] px-6 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgb(76_70_255/0.7)] transition hover:brightness-110"
          >
            {dict.home.browseAll} ({CALCULATORS.length})
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      <section className="container-page mt-24" aria-labelledby="why">
        <div className="section-wash relative overflow-hidden rounded-3xl border bg-surface p-8 sm:p-12">
          <h2 id="why" className="text-2xl font-semibold tracking-tight">
            {dict.home.whyTitle}
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {(
              [
                { icon: "BadgeCheck", tone: "emerald", t: dict.home.why1t, d: dict.home.why1d },
                { icon: "Lock", tone: "blue", t: dict.home.why2t, d: dict.home.why2d },
                { icon: "Sparkles", tone: "violet", t: dict.home.why3t, d: dict.home.why3d },
              ] as const
            ).map(({ icon, tone, t, d }) => (
              <div key={t} className="rounded-2xl border bg-card/70 p-6 shadow-[var(--shadow-soft)] backdrop-blur">
                <IconTile name={icon} tone={tone} size="lg" />
                <h3 className="mt-5 font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({ id, title, sub, icon, tone }: { id: string; title: string; sub?: string; icon: string; tone: Tone }) {
  return (
    <div className="mb-6 flex items-center gap-3.5">
      <IconTile name={icon} tone={tone} size="md" />
      <div>
        <h2 id={id} className="text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        {sub && <p className="mt-0.5 text-muted">{sub}</p>}
      </div>
    </div>
  );
}

/** Decorative icon tiles floating around the hero on wide screens. */
function FloatingIcons() {
  const items: { name: string; tone: Tone; pos: string; r: string; slow?: boolean; size: "md" | "lg" | "xl" }[] = [
    { name: "Percent", tone: "violet", pos: "left-[4%] top-[14%]", r: "-12deg", size: "xl" },
    { name: "Wallet", tone: "emerald", pos: "left-[13%] top-[44%]", r: "8deg", slow: true, size: "lg" },
    { name: "PiggyBank", tone: "pink", pos: "left-[3%] top-[70%]", r: "-6deg", size: "md" },
    { name: "Landmark", tone: "blue", pos: "right-[5%] top-[12%]", r: "10deg", slow: true, size: "xl" },
    { name: "ChartLine", tone: "cyan", pos: "right-[14%] top-[42%]", r: "-8deg", size: "lg" },
    { name: "HardHat", tone: "amber", pos: "right-[3%] top-[68%]", r: "6deg", slow: true, size: "md" },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden>
      {items.map((it) => (
        <div key={it.name} className={`absolute ${it.pos} ${it.slow ? "float-slower" : "float-slow"}`} style={{ ["--r" as string]: it.r, transform: `rotate(${it.r})` }}>
          <div className="rounded-[22px] border border-white/60 bg-white/40 p-1.5 shadow-[var(--shadow-lift)] backdrop-blur dark:border-white/10 dark:bg-white/5">
            <IconTile name={it.name} tone={it.tone} size={it.size} />
          </div>
        </div>
      ))}
    </div>
  );
}

function StatsStrip({ lang }: { lang: Locale }) {
  const stats: { icon: string; tone: Tone; value: string; label: string }[] = [
    { icon: "Calculator", tone: "blue", value: String(CALCULATORS.length), label: { lt: "skaičiuoklės", en: "calculators", ru: "калькуляторов" }[lang] },
    { icon: "LayoutGrid", tone: "violet", value: String(CATEGORIES.length), label: { lt: "kategorijos", en: "categories", ru: "категорий" }[lang] },
    { icon: "BadgeCheck", tone: "emerald", value: "2026", label: { lt: "m. tarifai", en: "tax rates", ru: "ставки" }[lang] },
    { icon: "Lock", tone: "orange", value: "0", label: { lt: "registracijų", en: "sign-ups", ru: "регистраций" }[lang] },
  ];
  return (
    <ul className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((s) => (
        <li key={s.icon} className="flex items-center gap-3 rounded-2xl border bg-card/80 p-3 text-left shadow-[var(--shadow-soft)] backdrop-blur">
          <IconTile name={s.icon} tone={s.tone} size="sm" />
          <span className="leading-tight">
            <span className="block text-lg font-semibold tabular-nums">{s.value}</span>
            <span className="block text-xs text-muted">{s.label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Decorative preview built from a real calculation (2 000 € gross, 2026), not static artwork. */
function HeroPreview({ lang }: { lang: Locale }) {
  const r = grossToNet(2000, { year: 2026 });
  const salary = getCalculator("salary")!;
  const rows: [string, number][] = [
    [{ lt: "GPM", en: "Income tax", ru: "Налог" }[lang], r.gpm],
    ["VSD", r.vsd],
    ["PSD", r.psd],
  ];
  const label = { lt: "„Į rankas“ iš 2 000 €", en: "Net from €2,000 gross", ru: "На руки из 2 000 €" }[lang];
  return (
    <Link
      href={calcHref(lang, salary)}
      className="mx-auto mt-14 block max-w-md rounded-2xl border bg-card/90 p-5 text-left shadow-[var(--shadow-lift)] backdrop-blur transition hover:border-border-strong"
      aria-label={tr(salary.title, lang)}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-medium">
          <IconTile name="Wallet" category="salary" size="sm" />
          {tr(salary.title, lang)}
        </span>
        <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">2026</span>
      </div>
      <p className="mt-4 text-xs text-muted">{label}</p>
      <p className="text-3xl font-semibold tracking-tight tabular-nums">{formatEUR(r.net, lang)}</p>
      <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <span className="bg-[#257de0]" style={{ width: `${(r.net / r.gross) * 100}%` }} />
        <span className="bg-[#f47230]" style={{ width: `${(r.gpm / r.gross) * 100}%` }} />
        <span className="bg-[#00b894]" style={{ width: `${(r.vsd / r.gross) * 100}%` }} />
        <span className="bg-[#f2a600]" style={{ width: `${(r.psd / r.gross) * 100}%` }} />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-muted">{k}</dt>
            <dd className="font-medium tabular-nums">{formatEUR(v, lang)}</dd>
          </div>
        ))}
      </dl>
    </Link>
  );
}
