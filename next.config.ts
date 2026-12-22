import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Anciennes adresses, déjà partagées ou présentes dans des notifs : elles mènent au nouvel endroit.
  async redirects() {
    return [
      { source: "/fil-rouge", destination: "/fil-bleu", permanent: true },
      // Temporaires : ces rubriques pourront retrouver leur propre page sans être bloquées par le cache.
      { source: "/presentation", destination: "/programme#presidente", permanent: false },
      { source: "/tombola", destination: "/#tombola", permanent: false },
    ];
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
