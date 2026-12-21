import type { MetadataRoute } from "next";

/** Fiche d'identité de l'appli : nom, icônes et couleurs une fois installée sur le téléphone. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "BASSIFORNIA",
    short_name: "BASSIFORNIA",
    description: "L'appli de la liste BASSIFORNIA pour le BDE de l'INSA Strasbourg.",
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#00B1D2",
    theme_color: "#00B1D2",
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png" },
      // Version avec plus de marge : Android la découpe en rond, en carré arrondi, etc.
      { src: "/icones/icone-masquable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
