import "server-only";
import { io } from "next/cache";
import { cache } from "react";
import { creerClientServeur } from "@/lib/supabase/server";

export type Role = "etudiant" | "admin";

export type Compte = {
  id: string;
  email: string;
  prenom: string;
  nom: string;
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

  const { data: profil } = await supabase
    .from("profils")
    .select("prenom, nom, role")
    .eq("id", claims.sub)
    .maybeSingle();

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    prenom: profil?.prenom ?? "",
    nom: profil?.nom ?? "",
    role: profil?.role === "admin" ? "admin" : "etudiant",
  };
});

/** Prénom + initiale du nom, comme dans le futur classement public. */
export function nomPublic(c: Pick<Compte, "prenom" | "nom">) {
  const initiale = c.nom.trim().charAt(0).toUpperCase();
  return initiale ? `${c.prenom} ${initiale}.` : c.prenom;
}
