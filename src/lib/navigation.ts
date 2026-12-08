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
  { href: "/chanson", label: "Chanson et chorée" },
  { href: "/fil-rouge", label: "Fil rouge" },
  { href: "/tombola", label: "Tombola" },
  { href: "/jeux", label: "Jeux" },
];

export const loginItem: NavItem = { href: "/connexion", label: "Connexion" };
