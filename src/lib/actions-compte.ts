"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { creerClientServeur } from "@/lib/supabase/server";

export type EtatFormulaire = { erreur?: string; succes?: string } | undefined;

const PAS_CONFIGURE = "Les comptes ne sont pas encore ouverts (configuration en cours).";

function texte(formData: FormData, cle: string) {
  return String(formData.get(cle) ?? "").trim();
}

/** N'accepte que les redirections internes au site (« /espace », pas « //pirate.com »). */
function destinationSure(suite: string | null | undefined, defaut = "/espace") {
  return suite && suite.startsWith("/") && !suite.startsWith("//") ? suite : defaut;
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

  const prenom = texte(formData, "prenom");
  const nom = texte(formData, "nom");
  const email = texte(formData, "email");
  const password = String(formData.get("password") ?? "");

  if (!prenom || !nom) return { erreur: "Renseigne ton prénom et ton nom." };
  if (prenom.length > 50 || nom.length > 50) return { erreur: "Prénom et nom : 50 caractères maximum." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { erreur: "Cette adresse e-mail n'a pas l'air valide." };
  const erreurMdp = verifierMotDePasse(password, String(formData.get("confirmation") ?? ""));
  if (erreurMdp) return { erreur: erreurMdp };
  if (formData.get("accord") !== "on") {
    return { erreur: "Coche la case pour accepter l'utilisation de tes données." };
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Le rôle n'est PAS envoyé : la base donne toujours « etudiant ».
      data: { prenom, nom },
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
      "Si un compte existe avec cette adresse, un e-mail vient d'être envoyé. Ouvre le lien sur ce même appareil et dans ce même navigateur.",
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

export async function modifierProfil(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  if (!supabase) return { erreur: PAS_CONFIGURE };

  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) redirect("/connexion");

  const prenom = texte(formData, "prenom");
  const nom = texte(formData, "nom");
  if (!prenom || !nom) return { erreur: "Renseigne ton prénom et ton nom." };
  if (prenom.length > 50 || nom.length > 50) return { erreur: "50 caractères maximum." };

  // RLS + droits de colonne : seul prénom/nom de SON profil peuvent changer.
  const { error } = await supabase.from("profils").update({ prenom, nom }).eq("id", id);
  if (error) return { erreur: "Enregistrement impossible. Réessaie." };

  revalidatePath("/espace");
  return { succes: "C'est enregistré." };
}

export async function seDeconnecter() {
  const supabase = await creerClientServeur();
  await supabase?.auth.signOut();
  redirect("/");
}
