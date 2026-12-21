"use client";

import { useEffect, useState } from "react";
import { enregistrerAppareil, retirerAppareil } from "@/lib/actions-notifs";
import { useContexte } from "./etat";

type Etat = "chargement" | "indisponible" | "bloquees" | "inactives" | "actives";

const ERREUR = "Ça n'a pas marché. Vérifie ta connexion et réessaie.";

/** Le navigateur attend la clé publique sous forme d'octets, pas de texte base64. */
function enOctets(base64url: string) {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

async function enregistrer(abonnement: PushSubscription) {
  const { endpoint, keys } = abonnement.toJSON();
  if (!endpoint || !keys) return false;
  return enregistrerAppareil(endpoint, keys.p256dh, keys.auth);
}

/** Interrupteur des notifications pour CET appareil. */
export function BoutonNotifs({ clePublique }: { clePublique: string }) {
  const contexte = useContexte();
  const [etat, setEtat] = useState<Etat>("chargement");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let annule = false;
    async function lireEtat(): Promise<Etat> {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        return "indisponible";
      }
      if (Notification.permission === "denied") return "bloquees";
      const enregistrement = await navigator.serviceWorker.getRegistration();
      const abonnement = await enregistrement?.pushManager.getSubscription();
      if (!abonnement) return "inactives";
      // Déjà abonné : on rattache l'appareil au compte connecté (il a pu changer).
      return (await enregistrer(abonnement)) ? "actives" : "inactives";
    }
    lireEtat()
      .catch((): Etat => "inactives")
      .then((e) => {
        if (!annule) setEtat(e);
      });
    return () => {
      annule = true;
    };
  }, []);

  async function activer() {
    setEnCours(true);
    setErreur("");
    try {
      // À demander en premier : l'iPhone exige que ça suive directement l'appui sur le bouton.
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setEtat(permission === "denied" ? "bloquees" : "inactives");
        return;
      }
      const { pushManager } = await navigator.serviceWorker.ready;
      const abonnement = await pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: enOctets(clePublique),
      });
      if (await enregistrer(abonnement)) setEtat("actives");
      else setErreur(ERREUR);
    } catch {
      setErreur(ERREUR);
    } finally {
      setEnCours(false);
    }
  }

  async function desactiver() {
    setEnCours(true);
    setErreur("");
    try {
      const { pushManager } = await navigator.serviceWorker.ready;
      const abonnement = await pushManager.getSubscription();
      if (abonnement) {
        await retirerAppareil(abonnement.endpoint);
        await abonnement.unsubscribe();
      }
      setEtat("inactives");
    } catch {
      setErreur(ERREUR);
    } finally {
      setEnCours(false);
    }
  }

  if (etat === "chargement") return <p className="text-[15px]">Vérification…</p>;

  if (etat === "indisponible") {
    return (
      <p className="text-[15px] leading-snug">
        {contexte === "ios"
          ? "Sur iPhone, les notifs marchent seulement dans l'appli installée (iOS 16.4 minimum). Installe-la, puis ouvre-la depuis son icône et reviens ici."
          : "Ce navigateur ne gère pas les notifications. Essaie avec Chrome, Firefox ou Safari."}
      </p>
    );
  }

  if (etat === "bloquees") {
    return (
      <p className="text-[15px] leading-snug">
        Tu as bloqué les notifs de BASSIFORNIA. Pour changer d&apos;avis, autorise-les dans les réglages de ton
        téléphone ou de ton navigateur, puis rouvre cette page.
      </p>
    );
  }

  const actives = etat === "actives";
  return (
    <>
      <p className="mb-4 text-[15px] leading-snug" role="status">
        {actives
          ? "Les notifs sont activées sur cet appareil."
          : "Reçois une notif pour les moments à ne pas rater. Tu peux les couper quand tu veux."}
      </p>
      <button
        type="button"
        disabled={enCours}
        onClick={actives ? desactiver : activer}
        className={`w-full rounded-full px-5 py-3 font-semibold disabled:cursor-wait disabled:opacity-70 ${
          actives ? "border-2 border-nuit bg-white text-nuit hover:bg-ciel" : "bg-nuit text-white hover:bg-nuit-700"
        }`}
      >
        {enCours ? "Un instant…" : actives ? "Couper les notifs" : "Activer les notifs"}
      </button>
      {erreur && (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {erreur}
        </p>
      )}
    </>
  );
}
