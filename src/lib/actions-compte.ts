"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { compteConnecte } from "@/lib/compte";
import { destinationSure, DOMAINE_EMAIL, emailInsa, erreurProfil } from "@/lib/profil";
import { creerClientServeur } from "@/lib/supabase/server";

export type EtatFormulaire = { erreur?: string; succes?: string } | undefined;

const PSEUDO_PRIS = "Ce pseudo est déjà pris. Essaies-en un autre.";
const PSEUDO_REFUSE = "Ce pseudo contient des caractères refusés. Essaies-en un autre.";
const PAS_CONFIGURE = "Les comptes ne sont pas encore ouverts (configuration en cours).";

function texte(formData: FormData, cle: string) {
  return String(formData.get(cle) ?? "").trim();
}

/** Adresse du site (http://localhost:3000 en local, l'URL Vercel en ligne). */
async function origineSite() {
  const h = await headers();
  const origine = h.get("origin");
  if (origine) return origine;
  const hote = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${hote}`;
}

function verifierMotDePasse(mdp: string, confirmation: string) {
  if (mdp.length < 8) return "Le mot de passe doit faire au moins 8 caractères.";
  if (mdp.length > 72) return "Le mot de passe est trop long (72 caractères max).";
  if (mdp !== confirmation) return "Les deux mots de passe ne sont pas identiques.";
  return null;
}

export async function seConnecter(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  if (!supabase) return { erreur: PAS_CONFIGURE };

  const email = texte(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { erreur: "Renseigne ton e-mail et ton mot de passe." };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed") {
      return { erreur: "Ton adresse e-mail n'est pas encore confirmée : clique sur le lien reçu par e-mail." };
    }
    if (error.code === "over_request_rate_limit") {
      return { erreur: "Trop de tentatives. Réessaie dans quelques minutes." };
    }
    return { erreur: "E-mail ou mot de passe incorrect." };
  }

  redirect(destinationSure(texte(formData, "suite")));
}

export async function sInscrire(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  if (!supabase) return { erreur: PAS_CONFIGURE };

  const pseudo = texte(formData, "pseudo");
  const specialite = texte(formData, "specialite");
  const email = texte(formData, "email");
  const password = String(formData.get("password") ?? "");

  const invalide = erreurProfil(pseudo, specialite);
  if (invalide) return { erreur: invalide };
  if (!emailInsa(email)) return { erreur: `Utilise ton adresse INSA, en @${DOMAINE_EMAIL} (sans « + »).` };
  const erreurMdp = verifierMotDePasse(password, String(formData.get("confirmation") ?? ""));
  if (erreurMdp) return { erreur: erreurMdp };
  if (formData.get("accord") !== "on") {
    return { erreur: "Coche la case pour accepter l'utilisation de tes données." };
  }

  const { data: libre, error: panne } = await supabase.rpc("pseudo_disponible", { p_pseudo: pseudo });
  if (panne) return { erreur: "L'inscription a échoué. Réessaie dans un instant." };
  if (!libre) return { erreur: PSEUDO_PRIS };

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Le rôle n'est PAS envoyé : la base donne toujours « etudiant ».
      data: { pseudo, specialite },
      emailRedirectTo: `${await origineSite()}/auth/confirm?suite=/espace`,
    },
  });

  if (error) {
    if (error.code === "weak_password") return { erreur: "Mot de passe trop faible, choisis-en un plus long." };
    if (error.code === "over_email_send_rate_limit") {
      return { erreur: "Trop d'e-mails envoyés pour le moment. Réessaie dans une heure." };
    }
    if (error.code === "email_address_invalid") return { erreur: "Cette adresse e-mail est refusée." };
    if (error.code === "signup_disabled") return { erreur: "Les inscriptions sont fermées pour le moment." };
    return { erreur: "L'inscription a échoué. Réessaie dans un instant." };
  }

  // Même message si l'adresse existe déjà : on ne révèle pas qui a un compte.
  return {
    succes: `C'est presque fini ! Un e-mail de confirmation vient d'être envoyé à ${email}. Clique sur le lien qu'il contient pour activer ton compte (pense à regarder dans les spams).`,
  };
}

export async function demanderNouveauMotDePasse(
  _etat: EtatFormulaire,
  formData: FormData,
): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  if (!supabase) return { erreur: PAS_CONFIGURE };

  const email = texte(formData, "email");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { erreur: "Cette adresse e-mail n'a pas l'air valide." };

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origineSite()}/auth/confirm?suite=/nouveau-mot-de-passe`,
  });
  if (error?.code === "over_email_send_rate_limit") {
    return { erreur: "Trop d'e-mails envoyés pour le moment. Réessaie dans une heure." };
  }

  return {
    succes:
      "Si un compte existe avec cette adresse, un e-mail vient d'être envoyé. Pense à regarder dans tes spams.",
  };
}

export async function changerMotDePasse(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  if (!supabase) return { erreur: PAS_CONFIGURE };

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { erreur: "Le lien a expiré. Refais une demande de nouveau mot de passe." };

  const password = String(formData.get("password") ?? "");
  const erreurMdp = verifierMotDePasse(password, String(formData.get("confirmation") ?? ""));
  if (erreurMdp) return { erreur: erreurMdp };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { erreur: "Choisis un mot de passe différent de l'ancien." };
    return { erreur: "Impossible de changer le mot de passe. Réessaie." };
  }

  redirect("/espace?mdp=ok");
}

/** Enregistre pseudo et spé. Avec un champ « suite » (page /mon-pseudo), renvoie ensuite vers cette page. */
export async function modifierProfil(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  if (!supabase) return { erreur: PAS_CONFIGURE };

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/connexion");

  const pseudo = texte(formData, "pseudo");
  const specialite = texte(formData, "specialite");
  const invalide = erreurProfil(pseudo, specialite);
  if (invalide) return { erreur: invalide };

  const { error } = await supabase.rpc("profil_enregistrer", { p_pseudo: pseudo, p_specialite: specialite });
  if (error) return { erreur: erreurPseudo(error.code) };

  const suite = texte(formData, "suite");
  if (suite) redirect(destinationSure(suite));
  revalidatePath("/espace");
  return { succes: "C'est enregistré." };
}

function erreurPseudo(code: string) {
  if (code === "23505") return PSEUDO_PRIS;
  if (code === "23514") return PSEUDO_REFUSE;
  if (code === "P0403") return "Ton pseudo a été changé par un admin : tu ne peux plus le modifier.";
  return "Enregistrement impossible. Réessaie.";
}

/** Admin : remplace un pseudo déplacé. La personne ne pourra plus le changer elle-même. */
export async function remplacerPseudo(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  const compte = await compteConnecte();
  if (!supabase || compte?.role !== "admin") return { erreur: "Réservé aux administrateurs." };

  const ancien = texte(formData, "ancien");
  const nouveau = texte(formData, "nouveau");
  const { data: trouve, error } = await supabase.rpc("pseudo_remplacer", { p_ancien: ancien, p_nouveau: nouveau });
  if (error) return { erreur: erreurPseudo(error.code) };
  if (!trouve) return { erreur: `Personne ne s'appelle « ${ancien} ».` };
  revalidatePath("/admin");
  return { succes: `« ${ancien} » s'appelle maintenant « ${nouveau} ».` };
}

export async function seDeconnecter() {
  const supabase = await creerClientServeur();
  await supabase?.auth.signOut();
  redirect("/");
}
