/** Nom affiché partout sur le site : à changer ici (et seulement ici) pour passer à « Bassi Real ». */
export const NOM_BE_REAL = "Be Real";
export const PAGE_BE_REAL = "/be-real";

/** Dossier du stockage Supabase (voir supabase/04_be_real.sql). */
export const DOSSIER_PHOTOS = "be-real";
/** Même limite que dans 04_be_real.sql. Le téléphone compresse bien en dessous. */
export const POIDS_MAX = 400_000;

/** Une ligne de be_real_etat() : le lancement en cours et ma participation. */
export type EtatBeReal = {
  lancement_id: string;
  lance_le: string;
  limite_le: string;
  fin_le: string;
  essai: boolean;
  maintenant: string;
  nb_photos: number;
  ma_photo: string | null;
  ma_photo_retiree: boolean;
};

/** Une ligne de be_real_fil(). */
export type PhotoBeReal = {
  id: string;
  prenom: string;
  initiale: string;
  envoyee_le: string;
  retard_s: number;
  a_moi: boolean;
  signalements: number;
  /** Absent tant que la dernière version de 04_be_real.sql n'a pas été lancée. */
  selfie?: boolean;
};

/** Le selfie est rangé à côté de la photo de devant, sous le même nom. */
export function cheminSelfie(chemin: string) {
  return chemin.replace(/\.jpg$/, "-selfie.jpg");
}

/** 45 → « 45 s », 720 → « 12 min », 7500 → « 2 h 05 ». */
export function duree(secondes: number) {
  if (secondes < 60) return `${secondes} s`;
  const minutes = Math.floor(secondes / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
}
