import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // L'ancienne adresse du fil rouge renvoie vers le fil bleu.
  async redirects() {
    return [{ source: "/fil-rouge", destination: "/fil-bleu", permanent: true }];
  },
  // Le navigateur doit toujours vérifier s'il existe une nouvelle version du service worker.
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] }];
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
