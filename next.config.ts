import type { NextConfig } from "next";

const isExport = process.env.NEXT_OUTPUT === "export";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  devIndicators: false,
  // `NEXT_OUTPUT=export npm run build` produit un site statique (aperçu, hébergement simple).
  ...(isExport ? { output: "export" as const, trailingSlash: true } : {}),
  images: { unoptimized: isExport, formats: ["image/avif", "image/webp"] },
  ...(isExport ? {} : { headers }),
};

async function headers() {
    return [
      {
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
}

export default nextConfig;
