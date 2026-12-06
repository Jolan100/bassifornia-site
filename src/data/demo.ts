/**
 * Données de démonstration, uniquement pour visualiser la mise en page.
 * Elles seront remplacées par la base de données (Supabase) et gérées
 * depuis l'administration. Ne jamais les laisser en production.
 */

export type Evenement = { heure: string; titre: string; lieu?: string };
export const programmeDuJour: Evenement[] = [
  { heure: "08:00", titre: "Petit-déj offert", lieu: "Hall principal" },
  { heure: "12:15", titre: "Repas du midi", lieu: "Parvis" },
  { heure: "16:30", titre: "Goûter + défi surprise", lieu: "Foyer" },
  { heure: "20:00", titre: "Soirée road trip", lieu: "À confirmer" },
];

export type Repas = { moment: string; plat: string };
export const menuDuJour: Repas[] = [
  { moment: "Petit-déjeuner", plat: "Pancakes et jus d'orange" },
  { moment: "Repas", plat: "Burgers maison" },
  { moment: "Goûter", plat: "Cookies" },
];

export type Goodie = { nom: string; prix?: string };
export const goodies: Goodie[] = [
  { nom: "T-shirt", prix: "12 €" },
  { nom: "Gourde", prix: "8 €" },
  { nom: "Stickers", prix: "2 €" },
];

export type Partenaire = { nom: string; description: string; lien?: string };
export const partenaires: Partenaire[] = [
  { nom: "Partenaire A", description: "Courte description du partenaire." },
  { nom: "Partenaire B", description: "Courte description du partenaire." },
];

export type Membre = { prenom: string; role: string; pole: string };
export const membres: Membre[] = [
  { prenom: "Prénom 1", role: "Président·e", pole: "Bureau" },
  { prenom: "Prénom 2", role: "Trésorier·e", pole: "Bureau" },
  { prenom: "Prénom 3", role: "Responsable soirées", pole: "Événementiel" },
  { prenom: "Prénom 4", role: "Membre", pole: "Événementiel" },
  { prenom: "Prénom 5", role: "Responsable com", pole: "Communication" },
  { prenom: "Prénom 6", role: "Membre", pole: "Communication" },
];

export type Categorie = "Facile" | "Moyen" | "Difficile";
/** Ajouter une catégorie ici suffira pour l'afficher (ex. une 4e catégorie). */
export const categoriesDefis: Categorie[] = ["Facile", "Moyen", "Difficile"];

export type Defi = { titre: string; description: string; categorie: Categorie };
export const defis: Defi[] = [
  { titre: "Photo de groupe", description: "Prends une photo avec 5 personnes de ta promo.", categorie: "Facile" },
  { titre: "Selfie avec un prof", description: "Un selfie avec un enseignant volontaire.", categorie: "Facile" },
  { titre: "Chorée en public", description: "Reproduis la chorée de la liste dans un lieu public.", categorie: "Moyen" },
  { titre: "Van en carton", description: "Construis un van Bassifornia en carton.", categorie: "Difficile" },
];
