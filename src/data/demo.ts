/**
 * Données de démonstration, uniquement pour visualiser la mise en page.
 * Elles seront remplacées par la base de données (Supabase) et gérées
 * depuis l'administration. Ne jamais les laisser en production.
 */

export type Evenement = { heure: string; titre: string; lieu?: string; enCours?: boolean };
export const programmeDuJour: Evenement[] = [
  { heure: "07:30", titre: "Petit-déj", lieu: "MIA 1 et 2 et hall de l'INSA" },
  { heure: "12:15", titre: "Repas et bingo", lieu: "Grand hall" },
  { heure: "16:00", titre: "Goûter et animation", lieu: "Grand hall", enCours: true },
  { heure: "21:00", titre: "Soirée pool party", lieu: "Studio du Rhin" },
];

export type MomentRepas = "petit-dej" | "midi" | "gouter";
export type Repas = { moment: MomentRepas; libelle: string; plat: string };
export const menuDuJour: Repas[] = [
  { moment: "petit-dej", libelle: "Petit-déjeuner MIA 1 et 2", plat: "Brioche, cookies & jus d'orange" },
  { moment: "midi", libelle: "Midi", plat: "Hot Dog" },
  { moment: "gouter", libelle: "Goûter", plat: "Brookie & rose des sables" },
];

export type Goodie = { nom: string; prix?: string };
export const goodies: Goodie[] = [{ nom: "Ecocup" }, { nom: "Affiche" }, { nom: "Time's up" }, { nom: "Tote bag" }];

export type Partenaire = { nom: string; description: string; lien?: { href: string; label: string } };
export const partenaires: Partenaire[] = [
  {
    nom: "[Partenaire 1]",
    description: "Description",
    lien: { href: "#", label: "Voir le site" },
  },
  {
    nom: "[Partenaire 2]",
    description: "Description",
    lien: { href: "#", label: "Instagram" },
  },
  { nom: "[Partenaire 3]", description: "Description" },
];

export type Categorie = "Facile" | "Moyen" | "Difficile";
/** Ajouter une catégorie ici suffira pour l'afficher (ex. une 4e catégorie). */
export const categoriesDefis: Categorie[] = ["Facile", "Moyen", "Difficile"];

export type Defi = { titre: string; description: string; categorie: Categorie };
export const defis: Defi[] = [
  { titre: "Mascotte", description: "Faire un calin à la mascotte", categorie: "Facile" },
  { titre: "Van bleu", description: "Prendre une photo avec un van bleu", categorie: "Facile" },
  { titre: "Course de truite", description: "Gagner une course de truite contre LA TRUITE", categorie: "Difficile" },
  { titre: "Van en carton", description: "Construis un van Bassifornia en carton.", categorie: "Moyen" },
  { titre: "Abosolute", description: "Réciter dans l'ordre tous les noms de famille d'Abosolute", categorie: "Moyen" },
];

/** Les spécialités de l'INSA Strasbourg, pour le classement par spé. */
export const specialites = ["MIQ (les goats)", "GC", "GT2E", "STH", "AI", "GT", "GE", "GM", "PL"] as const;
export type Specialite = (typeof specialites)[number];

/**
 * Classement par spé FICTIF : total des points des étudiants de chaque spé.
 * Sera calculé à partir des défis validés quand la base sera branchée.
 */
export const classementSpesDemo: { spe: Specialite; points: number }[] = [
  { spe: "MIQ (les goats)", points: 600 },
  { spe: "GC", points: 420 },
  { spe: "GT2E", points: 180 },
  { spe: "STH", points: 150 },
  { spe: "AI", points: 0 },
  { spe: "GT", points: 205 },
  { spe: "GE", points: 345 },
  { spe: "GM", points: 480 },
  { spe: "PL", points: 95 },
];
