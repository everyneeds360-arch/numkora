import type { MetadataRoute } from "next";
import { BRAND_BLUE, SITE_NAME, SITE_TAGLINE_EN, defaultLocale } from "@/i18n/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} – ${SITE_TAGLINE_EN}`,
    short_name: SITE_NAME,
    description: "Free online calculators for salary, taxes, VAT, loans and everyday costs in Lithuania and Europe.",
    id: "/",
    start_url: `/${defaultLocale}`,
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: BRAND_BLUE,
    lang: defaultLocale,
    categories: ["finance", "utilities", "productivity"],
    icons: [
      { src: "/brand/numkora-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/numkora-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/numkora-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
