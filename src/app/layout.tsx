import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Damion, Inter } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

// Texte courant : police sans-serif très lisible sur mobile.
const texte = Inter({ variable: "--font-texte", subsets: ["latin"] });

// Titres : la charte demande LT Blindfold (police commerciale, fichier + licence web
// à fournir). En attendant, Bebas Neue sert de police de secours.
const titreSecours = Bebas_Neue({
  variable: "--font-titre-secours",
  weight: "400",
  subsets: ["latin"],
});

// Damion (charte) : police manuscrite, réservée aux éléments décoratifs (slogan, accroches).
const damion = Damion({ variable: "--font-damion", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "BASSIFORNIA · Liste BDE INSA Strasbourg",
    template: "%s · BASSIFORNIA",
  },
  description: "Site de campagne de la liste BASSIFORNIA pour le BDE de l'INSA Strasbourg.",
};

export const viewport: Viewport = {
  themeColor: "#00B1D2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${texte.variable} ${titreSecours.variable} ${damion.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
