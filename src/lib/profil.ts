/** Règles du pseudo, de la spécialité et de l'e-mail. La base applique les mêmes (01_comptes.sql). */

/** Les spécialités de l'INSA Strasbourg. Même liste que specialites() dans 01_comptes.sql. */
export const specialites = ["MIQ", "GC", "GT2E", "STH", "AI", "GT", "GE", "GM", "PL"] as const;
export type Specialite = (typeof specialites)[number];

export const PSEUDO_MAX = 20;
export const PSEUDO_AIDE = `2 à ${PSEUDO_MAX} caractères, visible par tout le monde. Reste correct !`;

/** Seules ces adresses peuvent créer un compte. Même règle que verifier_email_insa(). */
export const DOMAINE_EMAIL = "insa-strasbourg.fr";

export function emailInsa(email: string) {
  const [avant, domaine, ...reste] = email.toLowerCase().split("@");
  return /^[^\s+]+$/.test(avant) && domaine === DOMAINE_EMAIL && reste.length === 0;
}

/** Message d'erreur, ou null si le pseudo et la spé sont acceptables. */
export function erreurProfil(pseudo: string, specialite: string) {
  const longueur = [...pseudo].length;
  if (longueur < 2 || longueur > PSEUDO_MAX) return `Ton pseudo doit faire entre 2 et ${PSEUDO_MAX} caractères.`;
  if (!(specialites as readonly string[]).includes(specialite)) return "Choisis ta spécialité.";
  return null;
}

/** N'accepte que les redirections internes au site (« /espace », pas « //pirate.com »). */
export function destinationSure(suite: string | null | undefined, defaut = "/espace") {
  return suite && /^\/(?![/\\])/.test(suite) ? suite : defaut;
}
