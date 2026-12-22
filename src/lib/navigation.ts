import { NOM_BE_REAL, PAGE_BE_REAL } from "@/lib/be-real";

export type NavItem = {
  href: string;
  label: string;
};

/** Rubriques de la navigation principale (ordre du cahier des charges). */
export const navItems: NavItem[] = [
  { href: "/", label: "Accueil" },
  { href: "/presentation", label: "Présentation" },
  { href: "/programme", label: "Programme" },
  { href: "/defis", label: "Défis" },
  { href: PAGE_BE_REAL, label: NOM_BE_REAL },
  { href: "/chanson", label: "Chanson et chorée" },
  { href: "/fil-bleu", label: "Fil bleu" },
  { href: "/tombola", label: "Tombola" },
  { href: "/jeux", label: "Jeux" },
];

/** Page d'installation et de notifications, dans le menu mobile et le pied de page. */
export const appliItem: NavItem = { href: "/application", label: "L'appli" };

/** Pages qu'une notification peut ouvrir. */
export const pagesNotif: NavItem[] = navItems;

export const loginItem: NavItem = { href: "/connexion", label: "Connexion" };
