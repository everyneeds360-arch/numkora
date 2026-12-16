import type { NextConfig } from "next";

// Keep in sync with SITE_URL in src/i18n/config.ts.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://numkora.com").replace(/\/$/, "");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Rebrand Skaiciuok.lt → Numkora: if the old domain (or www.*) is pointed at this app,
  // every URL is 301-redirected to the same path on the new canonical domain, so existing
  // calculator URLs and their rankings carry over unchanged.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?:www\\.)?skaiciuok\\.lt" }],
        destination: `${SITE_URL}/:path*`,
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.numkora\\.com" }],
        destination: `${SITE_URL}/:path*`,
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
