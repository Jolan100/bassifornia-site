"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import type { EtatFormulaire } from "@/lib/actions-compte";
import { cheminSelfie, DOSSIER_PHOTOS, NOM_BE_REAL, PAGE_BE_REAL, POIDS_MAX } from "@/lib/be-real";
import { compteConnecte } from "@/lib/compte";
import { envoyerNotif } from "@/lib/notifs";
import { creerClientServeur } from "@/lib/supabase/server";

type Client = NonNullable<Awaited<ReturnType<typeof creerClientServeur>>>;

const REESSAIE = "Ça n'a pas marché. Vérifie ta connexion et réessaie.";
const RESERVE = "Réservé aux administrateurs.";

/** Contenu d'une photo reçue, ou null si ce n'est pas un JPEG de taille correcte. */
async function lireJpeg(fichier: FormDataEntryValue | null) {
  if (!(fichier instanceof File) || fichier.size === 0 || fichier.size > POIDS_MAX) return null;
  const octets = new Uint8Array(await fichier.arrayBuffer());
  // Un vrai JPEG commence toujours par ces trois octets.
  return octets[0] === 0xff && octets[1] === 0xd8 && octets[2] === 0xff ? octets : null;
}

/** Envoie la photo (et le selfie, s'il y en a un) du compte connecté. Les droits sont vérifiés par la base (04_be_real.sql). */
export async function publierPhoto(lancementId: string, formData: FormData): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  const compte = await compteConnecte();
  if (!supabase || !compte) return { erreur: "Reconnecte-toi pour envoyer ta photo." };

  const photo = await lireJpeg(formData.get("photo"));
  const selfie = formData.has("selfie") ? await lireJpeg(formData.get("selfie")) : undefined;
  if (!photo || selfie === null) return { erreur: "Photo illisible. Essaie d'en reprendre une." };

  const stockage = supabase.storage.from(DOSSIER_PHOTOS);
  const chemin = `${lancementId}/${compte.id}.jpg`;
  // Reste d'un envoi coupé en route, s'il y en a un (sans effet sur une photo déjà publiée).
  const chemins = [chemin, cheminSelfie(chemin)];
  await stockage.remove(chemins);
  const envois = await Promise.all(
    [photo, selfie].map((octets, i) =>
      octets ? stockage.upload(chemins[i], octets, { contentType: "image/jpeg" }) : { error: null },
    ),
  );
  const error = envois.find((e) => e.error)?.error;
  if (error) {
    console.error("Photo non envoyée :", error.message);
    await stockage.remove(chemins);
    return { erreur: `${REESSAIE} Si ça continue, recharge la page : ce ${NOM_BE_REAL} est peut-être terminé.` };
  }

  const { error: refus } = await supabase.rpc("be_real_publier", { p_lancement: lancementId });
  if (refus) {
    await stockage.remove(chemins);
    return { erreur: `Ce ${NOM_BE_REAL} est terminé. Recharge la page.` };
  }

  revalidatePath(PAGE_BE_REAL);
  return { succes: "C'est posté !" };
}

export async function effacerMaPhoto(id: string): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  if (!supabase) return { erreur: REESSAIE };
  const { data: chemin, error } = await supabase.rpc("be_real_effacer", { p_photo: id });
  if (error || !chemin) return { erreur: REESSAIE };
  await effacerFichiers(supabase, [chemin, cheminSelfie(chemin)]);
  revalidatePath(PAGE_BE_REAL);
}

export async function signalerPhoto(id: string): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  if (!supabase) return { erreur: REESSAIE };
  const { error } = await supabase.rpc("be_real_signaler", { p_photo: id });
  if (error) return { erreur: REESSAIE };
  revalidatePath(PAGE_BE_REAL);
}

/** Admin : retire une photo pour tout le monde, ou la garde malgré les signalements. */
export async function modererPhoto(id: string, retirer: boolean): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  if (!supabase) return { erreur: REESSAIE };
  // La fonction refuse les comptes qui ne sont pas admin.
  const { data: chemin, error } = await supabase.rpc("be_real_moderer", { p_photo: id, p_retirer: retirer });
  if (error || !chemin) return { erreur: REESSAIE };
  if (retirer) await effacerFichiers(supabase, [chemin, cheminSelfie(chemin)]);
  revalidatePath(PAGE_BE_REAL);
}

/** Admin : lance un Be Real et prévient tout le monde, ou seulement soi-même pour un essai. */
export async function lancerBeReal(_etat: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  const compte = await compteConnecte();
  if (!supabase || compte?.role !== "admin") return { erreur: RESERVE };

  const essai = formData.get("cible") !== "tous";
  const { data: id, error } = await supabase.rpc("be_real_lancer", { p_essai: essai });
  if (error) {
    return {
      erreur:
        error.code === "P0429"
          ? `Un ${NOM_BE_REAL} vient déjà d'être lancé. Attends 10 minutes avant d'en lancer un autre.`
          : REESSAIE,
    };
  }

  // Les photos des lancements précédents sont effacées une fois la réponse envoyée.
  after(() => effacerTermines(supabase));

  const quoi = essai ? "Essai lancé (toi seul le vois)" : `${NOM_BE_REAL} lancé`;
  try {
    const { data: lancement } = await supabase
      .from("be_real_lancements")
      .select("lance_le, limite_le")
      .eq("id", id)
      .single();
    const minutes = lancement ? Math.round((Date.parse(lancement.limite_le) - Date.parse(lancement.lance_le)) / 60_000) : 3;
    const { envoyees, echecs } = await envoyerNotif(
      supabase,
      {
        titre: `C'est l'heure du ${NOM_BE_REAL} !`,
        message: `Tu as ${minutes} min pour prendre ta photo.`,
        lien: PAGE_BE_REAL,
      },
      essai ? compte.id : undefined,
    );
    return { succes: `${quoi}. Notif envoyée à ${envoyees} appareil(s)${echecs ? `, ${echecs} échec(s)` : ""}.` };
  } catch (e) {
    console.error("Notification du Be Real impossible :", e);
    return { erreur: `${quoi}, mais la notif n'est pas partie. Renvoie-la avec « Envoyer une notif » ci-dessous.` };
  } finally {
    revalidatePath("/admin");
    revalidatePath(PAGE_BE_REAL);
  }
}

/** Admin : ménage lancé à l'ouverture de la page Administration. */
export async function faireLeMenage(): Promise<void> {
  const supabase = await creerClientServeur();
  const compte = await compteConnecte();
  if (supabase && compte?.role === "admin") await effacerTermines(supabase);
}

async function effacerFichiers(supabase: Client, chemins: string[]) {
  const { error } = await supabase.storage.from(DOSSIER_PHOTOS).remove(chemins);
  // Le ménage repassera de toute façon sur le dossier entier.
  if (error) console.error("Photo non effacée du stockage :", error.message);
  return !error;
}

/**
 * Efface pour de bon les fichiers puis les lignes des lancements terminés. Les photos
 * sont déjà invisibles à ce moment-là : la base les cache dès la fin du lancement.
 */
async function effacerTermines(supabase: Client) {
  const { data: termines } = await supabase
    .from("be_real_lancements")
    .select("id")
    .lt("fin_le", new Date().toISOString());

  for (const { id } of termines ?? []) {
    let vide = false;
    while (!vide) {
      const { data: fichiers, error } = await supabase.storage.from(DOSSIER_PHOTOS).list(id, { limit: 500 });
      if (error) return;
      vide = fichiers.length === 0;
      if (!vide && !(await effacerFichiers(supabase, fichiers.map((f) => `${id}/${f.name}`)))) return;
    }
    await supabase.from("be_real_lancements").delete().eq("id", id);
  }
}
