/**
 * L'équipe BASSIFORNIA : 14 pôles et leurs membres.
 * Source : Membres.xlsx (déc. 2026). En attendant l'administration, c'est ici
 * qu'on ajoute un surnom, une photo ou un nouveau membre.
 *
 * Règles :
 * - un membre peut être dans plusieurs pôles (les alternants : Alternance + un autre) ;
 * - `responsable` = id du pôle dont la personne est responsable (un par pôle) ;
 * - `photo` = chemin d'une image dans /public (ex. "/equipe/esther.jpg"), facultatif.
 */

export type PoleId =
  | "bureau"
  | "partenaires"
  | "alternance"
  | "culture"
  | "communication"
  | "pibe"
  | "accueil"
  | "sth"
  | "international"
  | "soiree"
  | "a-et-i"
  | "reseaux"
  | "aei"
  | "clubs";

export type Pole = { id: PoleId; nom: string };

/** Ordre d'affichage des pôles (celui du fichier des membres). */
export const poles: Pole[] = [
  { id: "bureau", nom: "Bureau" },
  { id: "partenaires", nom: "Partenaires" },
  { id: "alternance", nom: "Alternance" },
  { id: "culture", nom: "Culture" },
  { id: "communication", nom: "Communication" },
  { id: "pibe", nom: "PIBE" },
  { id: "accueil", nom: "Accueil" },
  { id: "sth", nom: "STH" },
  { id: "international", nom: "International" },
  { id: "soiree", nom: "Soirée" },
  { id: "a-et-i", nom: "A&I" },
  { id: "reseaux", nom: "Réseaux" },
  { id: "aei", nom: "AEI" },
  { id: "clubs", nom: "Clubs" },
];

export type Membre = {
  prenom: string;
  nom: string;
  surnom?: string;
  poles: PoleId[];
  /** Poste au bureau (Présidente, VPI…). */
  role?: string;
  responsable?: PoleId;
  photo?: string;
};

export const membres: Membre[] = [
  { prenom: "Esther", nom: "Pegoud-Volf", surnom: "Crashwalk", poles: ["bureau"], role: "Présidente" },
  { prenom: "Tamati", nom: "Pihema", surnom: "Tupperware", poles: ["bureau"], role: "VPI" },
  { prenom: "Simon", nom: "Bluteau", surnom: "Le Magicien", poles: ["bureau"], role: "VPE" },
  { prenom: "Juliette", nom: "Perraud", surnom: "Homeuhless", poles: ["bureau"], role: "Secrétaire générale" },
  { prenom: "Tillia", nom: "Lumière", surnom: "Mamurge", poles: ["bureau"], role: "Vice secrétaire générale" },
  { prenom: "Etel", nom: "Loos", surnom: "Deli-choppe", poles: ["bureau"], role: "Trésorière" },
  { prenom: "Clemence", nom: "Klockenbring", surnom: "Yuki", poles: ["bureau"], role: "Vice trésorière" },
  { prenom: "Arthur", nom: "Clergue", surnom: "Le Brasseur", poles: ["partenaires", "alternance"], responsable: "partenaires" },
  { prenom: "Robin", nom: "Schalk", surnom: "Boomheure", poles: ["partenaires", "alternance"], responsable: "alternance" },
  { prenom: "Jolan", nom: "Bugnet", surnom: "La Truite", poles: ["culture"], responsable: "culture" },
  { prenom: "Pierre", nom: "Hillard", surnom: "Main Verte", poles: ["culture"] },
  { prenom: "Samuel", nom: "Bouilleau", surnom: "Crocs neuve", poles: ["culture"] },
  { prenom: "Delphine", nom: "Bouquet", surnom: "Cache-cache", poles: ["communication"], responsable: "communication" },
  { prenom: "Morgane", nom: "Toussaint", surnom: "La Danseuse", poles: ["communication", "alternance"] },
  { prenom: "Maria-Gorettie", nom: "Eugene", surnom: "Ah Gars", poles: ["communication"] },
  { prenom: "Nina", nom: "Bresdin", surnom: "Starling", poles: ["pibe"], responsable: "pibe" },
  { prenom: "Esteban", nom: "Larat", surnom: "Tsunami", poles: ["pibe"] },
  { prenom: "Elsa", nom: "Coullerez-Codarini", surnom: "Akrobat", poles: ["pibe"] },
  { prenom: "Chloé", nom: "Cachin", surnom: "DoseuR", poles: ["accueil"], responsable: "accueil" },
  { prenom: "Achille", nom: "Lenormand", surnom: "Doudou", poles: ["accueil"] },
  { prenom: "Elio", nom: "Avril", surnom: "Terreur Nocturne", poles: ["accueil"] },
  { prenom: "Elliot", nom: "Coulon", surnom: "Frez", poles: ["accueil"] },
  { prenom: "Marilou", nom: "Pivot-pajot", surnom: "Otograf", poles: ["accueil"] },
  { prenom: "Yanis", nom: "El Agrebi", surnom: "BBL", poles: ["sth"], responsable: "sth" },
  { prenom: "Diego", nom: "Zarzuela", surnom: "Abosolute", poles: ["sth"] },
  { prenom: "Maya", nom: "Fuchs", surnom: "John", poles: ["sth"] },
  { prenom: "Miruna", nom: "Dragan", surnom: "Alpha", poles: ["sth"] },
  { prenom: "Louis", nom: "Mourot", surnom: "Sherlocks", poles: ["sth"] },
  { prenom: "Manon", nom: "Payet", surnom: "La Cuenta", poles: ["international"], responsable: "international" },
  { prenom: "Mila", nom: "Gatouillat", surnom: "SWAG", poles: ["international"] },
  { prenom: "Pierrick", nom: "Mallegol", surnom: "Dana", poles: ["soiree"], responsable: "soiree" },
  { prenom: "Alix", nom: "Vanel", surnom: "40L", poles: ["soiree"] },
  { prenom: "Gabriel", nom: "Blanchet", surnom: "Mjöllnir", poles: ["soiree"] },
  { prenom: "Jaufret", nom: "Ploquin", surnom: "La Bâche", poles: ["soiree"] },
  { prenom: "Ariane", nom: "Marechal", surnom: "24H", poles: ["a-et-i"], responsable: "a-et-i" },
  { prenom: "Nolan", nom: "Le Stanc", surnom: "SAMfUme", poles: ["a-et-i"] },
  { prenom: "Celyan", nom: "Col", surnom: "Kachawww", poles: ["reseaux"], responsable: "reseaux" },
  { prenom: "Mathilde", nom: "Duc", surnom: "Gros poulet", poles: ["reseaux"] },
  { prenom: "Montan", nom: "Vivat", surnom: "Pala", poles: ["reseaux"] },
  { prenom: "Maxime", nom: "Souply", surnom: "Sanrou", poles: ["aei"], responsable: "aei" },
  { prenom: "Jonathan", nom: "Pougnard", surnom: "Raraté", poles: ["clubs"], responsable: "clubs" },
  { prenom: "Gabin", nom: "Demange", surnom: "Safari", poles: ["clubs", "alternance"] },
];
