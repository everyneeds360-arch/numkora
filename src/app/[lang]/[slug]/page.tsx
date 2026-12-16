import { Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CALCULATORS, CATEGORIES, calcHref, calculatorsIn, categoryHref, getCalculator, getCategory } from "@/calculators/catalog";
import { CalculatorCard } from "@/components/cards/calculator-card";
import { CATEGORY_TONE, IconTile, toneWash } from "@/components/icon-tile";
import { AllCalculators } from "@/components/pages/all-calculators";
import { Breadcrumbs } from "@/components/pages/breadcrumbs";
import { CalculatorPage } from "@/components/pages/calculator-page";
import { CONTACT_EMAIL, STATIC_PAGES, alternatesFor, allSlugs, pageHref, resolveSlug, type StaticPageId } from "@/config/routes";
import { PAGES } from "@/content/pages";
import { hasLocale, tr, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";

// Known slugs are prerendered; unknown ones reach the page and call notFound(), which renders
// the localized [lang]/not-found inside the site layout (dynamicParams=false would serve the bare default 404).
export const dynamicParams = true;

export function generateStaticParams() {
  return allSlugs();
}

function pageTitle(id: StaticPageId, lang: Locale, dict: Dictionary) {
  if (id === "all") return { title: dict.all.title, description: dict.all.subtitle };
  if (id === "sitemap") return { title: dict.footer.sitemap, description: dict.all.subtitle };
  return { title: tr(PAGES[id].title, lang), description: tr(PAGES[id].description, lang) };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const route = resolveSlug(lang, slug);
  if (!route) return {};
  const dict = getDictionary(lang);
  let title: string;
  let description: string;
  if (route.kind === "calculator") {
    const m = getCalculator(route.id)!;
    title = `${tr(m.title, lang)} ${route.id === "vat" || route.id === "salary" || route.id === "income-tax" || route.id === "individual-activity" ? "2026" : ""}`.trim();
    description = tr(m.short, lang);
  } else if (route.kind === "category") {
    const c = getCategory(route.id as never);
    title = `${tr(c.title, lang)} — ${dict.nav.all.toLowerCase()}`;
    description = tr(c.description, lang);
  } else {
    ({ title, description } = pageTitle(route.id, lang, dict));
  }
  const alternates = alternatesFor(route);
  return {
    title,
    description,
    alternates: { canonical: alternates[lang], languages: { ...alternates, "x-default": alternates.lt } },
    // Child openGraph replaces the parent's, so the segment's OG image is referenced explicitly.
    openGraph: { title, description, url: alternates[lang], type: "website", images: [{ url: `/${lang}/opengraph-image`, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [`/${lang}/opengraph-image`] },
    robots: route.kind === "page" && route.id === "sitemap" ? { index: true, follow: true } : undefined,
  };
}

export default async function SlugPage({ params }: PageProps<"/[lang]/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const route = resolveSlug(lang, slug);
  if (!route) notFound();
  const dict = getDictionary(lang);

  if (route.kind === "calculator") return <CalculatorPage meta={getCalculator(route.id)!} lang={lang} dict={dict} />;

  if (route.kind === "category") {
    const cat = getCategory(route.id as never);
    const items = calculatorsIn(cat.id);
    return (
      <div className="container-page pt-8">
        <Breadcrumbs
          items={[
            { name: dict.breadcrumbHome, href: `/${lang}` },
            { name: tr(cat.title, lang), href: categoryHref(lang, cat) },
          ]}
        />
        <header
          className="mb-10 mt-6 flex items-center gap-5 rounded-3xl border bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8"
          style={{ backgroundImage: toneWash(CATEGORY_TONE[cat.id], 22) }}
        >
          <IconTile name={cat.icon} category={cat.id} size="xl" />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tr(cat.title, lang)}</h1>
            <p className="mt-2 max-w-2xl text-lg text-muted">{tr(cat.description, lang)}</p>
          </div>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => (
            <CalculatorCard key={m.id} meta={m} lang={lang} showCategory={false} />
          ))}
        </div>
        <nav aria-label={dict.home.categories} className="mt-16">
          <h2 className="mb-4 text-lg font-semibold">{dict.home.categories}</h2>
          <ul className="flex flex-wrap gap-2">
            {CATEGORIES.filter((c) => c.id !== cat.id).map((c) => (
              <li key={c.id}>
                <Link href={categoryHref(lang, c)} className="inline-flex items-center gap-2 rounded-full border bg-card py-1.5 pl-1.5 pr-3.5 text-sm font-medium shadow-[var(--shadow-soft)] transition hover:-translate-y-px hover:border-border-strong motion-reduce:hover:translate-y-0">
                  <IconTile name={c.icon} category={c.id} size="xs" className="!rounded-full" />
                  {tr(c.title, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    );
  }

  const { title, description } = pageTitle(route.id, lang, dict);
  return (
    <div className="container-page pt-8">
      <Breadcrumbs
        items={[
          { name: dict.breadcrumbHome, href: `/${lang}` },
          { name: title, href: `/${lang}/${STATIC_PAGES[route.id][lang]}` },
        ]}
      />
      <header className="mb-8 mt-6 max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-lg text-muted">{description}</p>
      </header>
      {route.id === "all" ? (
        <AllCalculators />
      ) : route.id === "sitemap" ? (
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <section key={c.id}>
              <h2 className="mb-3 font-semibold">
                <Link href={categoryHref(lang, c)} className="hover:text-primary">
                  {tr(c.title, lang)}
                </Link>
              </h2>
              <ul className="space-y-1.5 text-sm">
                {CALCULATORS.filter((m) => m.category === c.id).map((m) => (
                  <li key={m.id}>
                    <Link href={calcHref(lang, m)} className="text-muted hover:text-foreground">
                      {tr(m.title, lang)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section>
            <h2 className="mb-3 font-semibold">{dict.footer.company}</h2>
            <ul className="space-y-1.5 text-sm">
              {(["all", "about", "contact", "privacy", "terms", "disclaimer", "cookies"] as StaticPageId[]).map((id) => (
                <li key={id}>
                  <Link href={pageHref(lang, id)} className="text-muted hover:text-foreground">
                    {pageTitle(id, lang, dict).title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <article className="max-w-3xl space-y-8">
          {PAGES[route.id].sections.map((s, i) => (
            <section key={i}>
              <h2 className="text-xl font-semibold tracking-tight">{tr(s.h, lang)}</h2>
              <p className="mt-2 leading-relaxed text-muted">{tr(s.p, lang)}</p>
            </section>
          ))}
          {route.id === "contact" && (
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
              <Mail className="h-4 w-4" aria-hidden />
              {CONTACT_EMAIL}
            </a>
          )}
          <p className="rounded-2xl border bg-surface p-5 text-sm text-muted">{dict.disclaimer}</p>
        </article>
      )}
    </div>
  );
}
