import type { NextConfig } from "next";

// Sites allowed to embed Tipri in an iframe (e.g. the portfolio live preview).
// Override on Vercel with EMBED_ALLOWED_ORIGINS="https://your-portfolio.com https://www.your-portfolio.com"
const embedOrigins = (
  process.env.EMBED_ALLOWED_ORIGINS ?? "https://piyushify.vercel.app https://piyushify.is-a.dev http://localhost:3000"
)
  .split(/[\s,]+/)
  .filter(Boolean);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactCompiler: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(icon-192.png|icon-512.png|maplibre/:file*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" },
        ],
      },
      {
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },
      {
        source: "/explore/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=60, stale-while-revalidate=300" },
        ],
      },
      {
        source: "/tipri",
        headers: [
          { key: "Cache-Control", value: "public, max-age=60, stale-while-revalidate=300" },
        ],
      },
      {
        source: "/",
        headers: [
          { key: "Cache-Control", value: "public, max-age=60, stale-while-revalidate=300" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors 'self' ${embedOrigins.join(" ")}`,
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: `camera=(self), geolocation=(self ${embedOrigins.map((o) => `"${o}"`).join(" ")}), microphone=(self)`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
