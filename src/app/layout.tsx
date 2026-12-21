import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Damion, Inter } from "next/font/google";
import localFont from "next/font/local";
import { BandeauAppli } from "@/components/appli/BandeauAppli";
import { LienCompte } from "@/components/compte/LienCompte";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

// Texte courant : police sans-serif très lisible sur mobile.
const texte = Inter({ variable: "--font-texte", subsets: ["latin"] });

// Titres : LT Blindfold (charte), sous licence SIL OFL 1.1, voir src/fonts/LTBlindfold-OFL.txt.
const titre = localFont({
  src: "../fonts/LTBlindfold-v3.ttf",
  variable: "--font-titre-local",
  display: "swap",
});

// Police de secours affichée le temps que LT Blindfold se charge.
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
  // Nom sous l'icône et plein écran sur iPhone.
  appleWebApp: { capable: true, title: "BASSIFORNIA", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#00B1D2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${texte.variable} ${titre.variable} ${titreSecours.variable} ${damion.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader
          lienCompteBureau={<LienCompte variante="bureau" />}
          lienCompteMobile={<LienCompte variante="mobile" />}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <BandeauAppli />
      </body>
    </html>
  );
}
