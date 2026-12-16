import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_TAGLINE_EN, hasLocale, locales } from "@/i18n/config";

export const alt = "Numkora – Smart Online Calculators for Lithuania and Europe";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

// Latin-only copy: the default OG font has no Lithuanian/Cyrillic glyph coverage guarantees,
// so the official English tagline is used for every locale.
const SUBLINE = {
  lt: "Atlyginimas, mokesciai, PVM, paskolos ir daugiau",
  en: "Salary, tax, VAT, loan and everyday calculators",
  ru: "Salary, tax, VAT, loan and everyday calculators",
} as const;

export default async function OpengraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const subline = SUBLINE[hasLocale(lang) ? lang : "lt"];
  const markSrc = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/brand/numkora-logo.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 88,
          background: "radial-gradient(circle at 88% 12%, #bfe9ff 0%, rgba(191,233,255,0) 45%), linear-gradient(135deg, #ffffff 0%, #eef4ff 60%, #dce8ff 100%)",
          color: "#0b1d4a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only supports <img> */}
          <img src={markSrc} width={128} height={128} alt="" />
          <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -2, display: "flex" }}>Numkora</div>
        </div>
        <div style={{ marginTop: 44, fontSize: 52, fontWeight: 600, color: "#0b1d4a", display: "flex" }}>{SITE_TAGLINE_EN}</div>
        <div style={{ marginTop: 18, fontSize: 34, color: "#56648a", display: "flex" }}>{subline}</div>
        <div style={{ marginTop: 40, fontSize: 28, color: "#0a5ce6", display: "flex" }}>numkora.com · LT · EN · RU</div>
      </div>
    ),
    size,
  );
}
