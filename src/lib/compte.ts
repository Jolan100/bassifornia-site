import "server-only";
import { io } from "next/cache";
import { cache } from "react";
import { creerClientServeur } from "@/lib/supabase/server";

export type Role = "etudiant" | "admin";

export type Compte = {
  id: string;
  email: string;
  /** Vides tant que la personne ne les a pas choisis (comptes d'avant les pseudos). */
  pseudo: string;
  specialite: string;
  /** Pseudo ou spé à choisir sur /mon-pseudo. */
  aCompleter: boolean;
  role: Role;
};

/**
 * Le compte connecté, ou null. Vérifie la session auprès de Supabase
 * (getClaims valide la signature du jeton) puis lit le profil, protégé par RLS.
 * `cache` évite de refaire la requête plusieurs fois pendant un même rendu.
 */
export const compteConnecte = cache(async (): Promise<Compte | null> => {
  await io(); // Supabase lit l'heure : à faire à la requête, jamais au prérendu.
  const supabase = await creerClientServeur();
  if (!supabase) return null;

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: profil, error } = await supabase
    .from("profils")
    .select("pseudo, specialite, role")
    .eq("id", claims.sub)
    .maybeSingle();
  if (error) console.error("Profil illisible :", error.message);

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    pseudo: profil?.pseudo ?? "",
    specialite: profil?.specialite ?? "",
    // Profil illisible (panne) : ne pas bloquer la personne sur /mon-pseudo.
    aCompleter: profil !== null && !(profil.pseudo && profil.specialite),
    role: profil?.role === "admin" ? "admin" : "etudiant",
  };
});

/** Page où choisir son pseudo et sa spé, avant de revenir à `suite`. */
export function pageMonPseudo(suite: string) {
  return `/mon-pseudo?suite=${encodeURIComponent(suite)}`;
}
