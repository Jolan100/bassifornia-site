import { NOM_BE_REAL, PAGE_BE_REAL } from "@/lib/be-real";

export type NavItem = {
  href: string;
  label: string;
};

/** Rubriques de la navigation principale. */
export const navItems: NavItem[] = [
  { href: "/", label: "Accueil" },
  { href: "/programme", label: "Programme et équipe" },
  { href: "/defis", label: "Défis" },
  { href: PAGE_BE_REAL, label: NOM_BE_REAL },
  { href: "/chanson", label: "Chanson et chorée" },
  { href: "/fil-bleu", label: "Fil bleu" },
  { href: "/jeux", label: "Jeux" },
];

/**
 * Page d'installation et de notifications. Volontairement hors du menu : on y arrive par le
 * bandeau de l'accueil, le rappel du Be Real, l'espace compte et le pied de page.
 */
export const appliItem: NavItem = { href: "/application", label: "L'appli" };

/** La tombola n'a pas de page à elle : c'est une section de l'accueil. */
export const tombolaItem: NavItem = { href: "/#tombola", label: "Tombola" };

/** Pages qu'une notification peut ouvrir. */
export const pagesNotif: NavItem[] = [...navItems, tombolaItem];

export const loginItem: NavItem = { href: "/connexion", label: "Connexion" };
