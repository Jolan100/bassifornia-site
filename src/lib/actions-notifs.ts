"use server";

import { revalidatePath } from "next/cache";
import { generateVAPIDKeys } from "web-push";
import type { EtatFormulaire } from "@/lib/actions-compte";
import { compteConnecte } from "@/lib/compte";
import { pagesNotif } from "@/lib/navigation";
import { envoyerNotif } from "@/lib/notifs";
import { creerClientServeur } from "@/lib/supabase/server";

/** Abonne l'appareil au compte connecté. Renvoie false si l'enregistrement a échoué. */
export async function enregistrerAppareil(endpoint: string, p256dh: string, auth: string): Promise<boolean> {
  const supabase = await creerClientServeur();
  if (!supabase) return false;
  // La base vérifie la session, l'adresse et la taille des clés (voir 03_notifications.sql).
  const { error } = await supabase.rpc("enregistrer_appareil", {
    p_endpoint: String(endpoint),
    p_p256dh: String(p256dh),
    p_auth: String(auth),
  });
  return !error;
}

export async function retirerAppareil(endpoint: string): Promise<void> {
  const supabase = await creerClientServeur();
  await supabase?.from("push_appareils").delete().eq("endpoint", String(endpoint));
}

/** Admin, une seule fois : crée la paire de clés qui signe les notifications. */
export async function activerNotifs(): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  const compte = await compteConnecte();
  if (!supabase || compte?.role !== "admin") return { erreur: "Réservé aux administrateurs." };

  const { publicKey, privateKey } = generateVAPIDKeys();
  const { error } = await supabase.from("push_cles").insert({ publique: publicKey, privee: privateKey });
  // 23505 : les clés existent déjà, rien à faire.
  if (error && error.code !== "23505") return { erreur: "Impossible de créer les clés. Réessaie." };

  revalidatePath("/admin");
  return { succes: "Les notifications sont activées." };
}

/** Admin : envoie une notification, à soi-même (test) ou à tous les abonnés. */
export async function envoyerNotification(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  const compte = await compteConnecte();
  if (!supabase || compte?.role !== "admin") return { erreur: "Réservé aux administrateurs." };

  const titre = String(formData.get("titre") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const lien = String(formData.get("lien") ?? "/");
  if (!titre || !message) return { erreur: "Écris un titre et un message." };
  if (titre.length > 50 || message.length > 150) return { erreur: "Titre : 50 caractères max. Message : 150 max." };
  if (!pagesNotif.some((p) => p.href === lien)) return { erreur: "Choisis une page dans la liste." };

  const test = formData.get("cible") !== "tous";
  try {
    const { envoyees, retirees, echecs } = await envoyerNotif(
      supabase,
      { titre, message, lien },
      test ? compte.id : undefined,
    );
    revalidatePath("/admin");
    if (envoyees === 0 && echecs === 0) {
      return {
        erreur: test
          ? "Aucun de tes appareils n'est abonné : active d'abord les notifs sur la page « L'appli »."
          : "Personne n'est encore abonné aux notifications.",
      };
    }
    const details = [
      retirees > 0 && `${retirees} abonnement(s) périmé(s) retiré(s)`,
      echecs > 0 && `${echecs} échec(s)`,
    ].filter(Boolean);
    const bilan = `Envoyée à ${envoyees} appareil(s)${details.length ? `, ${details.join(", ")}` : ""}.`;
    return envoyees > 0 ? { succes: bilan } : { erreur: bilan };
  } catch (e) {
    console.error("Envoi des notifications impossible :", e);
    return { erreur: "L'envoi a échoué. Réessaie dans un instant." };
  }
}
