import os from "node:os";
import type { NextConfig } from "next";

/** Hosts that open the dev server besides localhost. Next blocks those by default, and Link clicks then reload the whole tab. */
function localDevOrigins() {
  const origins = new Set<string>(["127.0.0.1"]);
  for (const addresses of Object.values(os.networkInterfaces())) {
    for (const address of addresses ?? []) {
      if (address.family === "IPv4" && !address.internal) {
        origins.add(address.address);
      }
    }
  }
  return [...origins];
}

/** Backend origin for the browser /api proxy. Repairs https:/host values from hosting env vars. */
function backendOrigin() {
  let raw = (process.env.API_PROXY_TARGET || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000")
    .trim()
    .replace(/\/+$/, "");
  raw = raw.replace(/^(https?):\/(?!\/)/i, "$1://");
  raw = raw.replace(/\/api$/i, "");
  if (!/^https?:\/\//i.test(raw)) {
    raw = `https://${raw.replace(/^\/+/, "")}`;
  }
  return raw;
}

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: localDevOrigins(),
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin()}/api/:path*`,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  compress: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["framer-motion", "recharts"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
