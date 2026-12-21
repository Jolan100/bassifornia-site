import "server-only";
import { sendNotification, WebPushError } from "web-push";
import type { creerClientServeur } from "@/lib/supabase/server";

type Client = NonNullable<Awaited<ReturnType<typeof creerClientServeur>>>;
type Appareil = { endpoint: string; p256dh: string; auth: string };

export type Notif = { titre: string; message: string; lien: string };
export type BilanEnvoi = { envoyees: number; retirees: number; echecs: number };

/** Supabase renvoie 1 000 lignes maximum par requête. */
const PAGE = 1000;
const ENVOIS_SIMULTANES = 50;
/** Téléphone éteint ou sans réseau : la notif reste en attente 6 h, puis est abandonnée. */
const DUREE_DE_VIE_S = 6 * 3600;

/** Abonnés visibles par le compte connecté (un admin les voit tous), ou ceux d'une seule personne. */
async function lireAppareils(supabase: Client, userId?: string) {
  const appareils: Appareil[] = [];
  for (let debut = 0; ; debut += PAGE) {
    let requete = supabase.from("push_appareils").select("endpoint, p256dh, auth");
    if (userId) requete = requete.eq("user_id", userId);
    const { data, error } = await requete.order("endpoint").range(debut, debut + PAGE - 1);
    if (error) throw error;
    appareils.push(...data);
    if (data.length < PAGE) return appareils;
  }
}

/**
 * Envoie une notification à tous les appareils abonnés (ou à ceux de `userId`).
 * À appeler avec une session admin : les règles RLS bloquent la clé privée sinon.
 */
export async function envoyerNotif(supabase: Client, notif: Notif, userId?: string): Promise<BilanEnvoi> {
  const { data: cles, error } = await supabase.from("push_cles").select("publique, privee").single();
  if (error) throw error;

  const appareils = await lireAppareils(supabase, userId);
  const bilan: BilanEnvoi = { envoyees: 0, retirees: 0, echecs: 0 };
  const perimes: string[] = [];

  for (let i = 0; i < appareils.length; i += ENVOIS_SIMULTANES) {
    await Promise.all(
      appareils.slice(i, i + ENVOIS_SIMULTANES).map(async ({ endpoint, p256dh, auth }) => {
        try {
          await sendNotification({ endpoint, keys: { p256dh, auth } }, JSON.stringify(notif), {
            vapidDetails: {
              subject: "https://bassifornia.fr",
              publicKey: cles.publique,
              privateKey: cles.privee,
            },
            TTL: DUREE_DE_VIE_S,
            urgency: "high",
            timeout: 10_000,
          });
          bilan.envoyees++;
        } catch (e) {
          // 404 / 410 : appli désinstallée ou notifs coupées, l'abonnement n'existe plus.
          if (e instanceof WebPushError && (e.statusCode === 404 || e.statusCode === 410)) {
            perimes.push(endpoint);
          } else {
            bilan.echecs++;
            console.error("Notification non envoyée :", e instanceof WebPushError ? e.statusCode : e);
          }
        }
      }),
    );
  }

  // Un par un : les adresses sont trop longues pour tenir à plusieurs dans une seule requête.
  for (const endpoint of perimes) {
    const { error: erreur } = await supabase.from("push_appareils").delete().eq("endpoint", endpoint);
    if (!erreur) bilan.retirees++;
  }
  return bilan;
}
