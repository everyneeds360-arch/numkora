# Numkora

**Smart Calculations. Better Decisions.** — [numkora.com](https://numkora.com)

An all-in-one online calculator platform. Primary market: Lithuania (EUR); the European Union is the
planned next market. 39 calculators in 8 categories, in Lithuanian (default), English and Russian.
All calculations run in the browser. There is no registration, no analytics and no cookies.

> Formerly **Skaiciuok.lt**. `next.config.ts` 301-redirects `skaiciuok.lt` and `www.skaiciuok.lt`
> (and `www.numkora.com`) to the same path on `NEXT_PUBLIC_SITE_URL`, so every existing URL keeps working.
> Point the old domain's DNS at this deployment to activate it.

## Brand assets

| File | Use |
|---|---|
| `public/brand/numkora-logo.png` | Master logo (blue "N" with calculator keys and orbit), 512 px, transparent. Trimmed from the supplied artwork. |
| `src/components/layout/logo.tsx` | `NumkoraMark` (the logo image) and `Logo` (mark + "Numkora" wordmark) for header/footer. |
| `src/app/icon.png` | Favicon, 256 px, transparent. |
| `src/app/apple-icon.png` | 180 px Apple touch icon on white (iOS does not allow transparency). |
| `public/brand/numkora-{192,512,maskable-512}.png` | PWA icons and the Organization schema logo (maskable version on white with safe-zone padding). |
| `src/app/manifest.ts` | PWA manifest (`/manifest.webmanifest`). |
| `src/app/[lang]/opengraph-image.tsx` | 1200×630 share image, also used for Twitter cards. |

Brand name, domain and tagline live in `src/i18n/config.ts` (`SITE_NAME`, `SITE_URL`, `SITE_TAGLINE_EN`);
localized tagline and homepage title/description are in `src/i18n/dictionaries.ts` under `brand`.
The `sk:` prefix on localStorage keys is kept on purpose so returning visitors keep their favourites, recent list and theme.

## Commands

```bash
npm install
npm run dev        # development server
npm test           # unit tests (Vitest)
npm run lint       # ESLint
npm run build      # production build (176 prerendered pages)
npm run start      # serve the production build
```

Environment variables (optional):

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://numkora.com` | canonical URLs, sitemap, Open Graph, redirect target |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `info@numkora.com` | contact page (**placeholder: replace before launch**) |

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Radix Dialog, Lucide, Motion,
React Hook Form + Zod, Recharts, decimal.js, Vitest.

## Architecture

| Path | What it holds |
|---|---|
| `src/config/tax/` | **The only place tax parameters live.** One file per year (`2025.ts`, `2026.ts`), each with sources, effective dates, last-verified date and a per-value status (`verified` / `derived` / `needs-verification`). |
| `src/lib/money.ts` | Decimal-safe arithmetic, rounding half away from zero to cents, progressive brackets. |
| `src/lib/calculations/` | Pure calculation functions: salary, annual GPM, individual activity, loans and savings, dates. |
| `src/calculators/catalog.ts` | Calculator metadata: localized slugs, titles, keywords, category, verification status. |
| `src/calculators/defs/` | Declarative calculator definitions (inputs + `compute` + optional `validate`). |
| `src/calculators/validation.ts` | Zod validation of user input, including comma decimals. |
| `src/components/calculator/calculator-runner.tsx` | The single generic client UI that renders every calculator. |
| `src/content/` | Long-form page text (intro, how it works, formula, example scenario, FAQ, related). Worked-example **numbers are computed at build time** from each calculator's default inputs, never typed by hand. |
| `src/config/routes.ts` | Localized URLs (`/lt/pvm-skaiciuokle`, `/en/vat-calculator`, …), hreflang alternates. |
| `src/proxy.ts` | Redirects un-prefixed URLs to a locale (Accept-Language for `/`, otherwise `/lt`). |

### Adding a tax year

1. Copy `src/config/tax/2026.ts` to `2027.ts` and update every value from official VMI / Sodra publications. Set `lastVerified`, `sources` and the per-value `status`.
2. Register it in `src/config/tax/index.ts` and remove `2027` from `PENDING_TAX_YEARS`.
3. Add tests in `tests/tax.test.ts` with hand-calculated expected values.

## Tax data status (checked 16-12-2026)

- **2026: verified** against Sodra's 2026 rate PDFs and VMI's "2026 changes" PDF: MMA, VDU, VSD/PSD/pension rates, employer contributions, GPM 20/25/32 % thresholds, NPD formula, IV tax credit, VAT rates and threshold, real-estate tax brackets. Some values are **derived** from verified rules and labelled as such: the self-employed 90 % base, the IV credit coefficient and the main-home exemption modelling.
- **2025: partial.** These values were not re-checked against official documents in this build and are marked "requires verification" in the UI.
- **2027: not available.** It is shown as a disabled option in year selectors.
- Labour-law multipliers (overtime, sick pay) come from the Labour Code and secondary sources. The overtime multipliers are editable inputs.

## Known limitations / not done

- No invoice line-items calculator and no business-certificate (verslo liudijimas) calculator. Certificate fees depend on municipality and activity and need a per-municipality data source.
- The property tax calculator covers 2026 rules for individuals only.
- There are no social media links in the footer because no real accounts exist.
- The contact email is a placeholder (see the environment variables above).
- PDF export uses the browser's print dialog, with a dedicated print stylesheet. There is no server-side PDF generation.
- The Open Graph image uses Latin-only text because the default OG font does not guarantee Lithuanian or Cyrillic glyphs.
- Lighthouse scores were not measured in this build environment. The pages are static (SSG), and charts are lazy-loaded client-side.
