"use server";

import type { JeuId } from "@/components/jeux/moteur";
import { creerClientServeur } from "@/lib/supabase/server";

export type LigneClassement = { rang: number; nom: string; score: number; moi: boolean };
export type Classements = { connecte: boolean; jour: LigneClassement[]; general: LigneClassement[] };

/** Classements d'un jeu, ou null s'ils sont indisponibles (05_jeux.sql pas encore lancé, panne…). */
export async function lireClassements(jeu: JeuId): Promise<Classements | null> {
  const supabase = await creerClientServeur();
  if (!supabase) return null;
  const [session, jour, general] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.rpc("jeux_classement", { p_jeu: jeu, p_general: false }),
    supabase.rpc("jeux_classement", { p_jeu: jeu, p_general: true }),
  ]);
  const erreur = jour.error ?? general.error;
  if (erreur) {
    console.error("Classement indisponible :", erreur.message);
    return null;
  }
  return { connecte: Boolean(session.data?.claims?.sub), jour: jour.data, general: general.data };
}

/** À appeler au lancement d'une partie : la base s'en sert pour vérifier le score. */
export async function demarrerPartie(jeu: JeuId): Promise<void> {
  const supabase = await creerClientServeur();
  await supabase?.rpc("jeux_demarrer", { p_jeu: jeu });
}

/** Enregistre le score du compte connecté, puis renvoie les classements à jour. */
export async function terminerPartie(
  jeu: JeuId,
  score: number,
): Promise<{ enregistre: boolean; classements: Classements | null }> {
  const supabase = await creerClientServeur();
  const { data } = (await supabase?.rpc("jeux_terminer", { p_jeu: jeu, p_score: score })) ?? { data: false };
  return { enregistre: data === true, classements: await lireClassements(jeu) };
}
