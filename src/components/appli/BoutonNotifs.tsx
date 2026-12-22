"use client";

import { useEffect, useState } from "react";
import { enregistrerAppareil, retirerAppareil } from "@/lib/actions-notifs";
import { OPERA, useContexte } from "./etat";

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
    // Affiché seulement après la lecture de l'état : on est forcément dans le navigateur.
    const android = /Android/.test(navigator.userAgent);
    return (
      <div className="space-y-2 text-[15px] leading-snug">
        <p className="font-semibold">Les notifs de bassifornia.fr sont bloquées.</p>
        {android && OPERA.test(navigator.userAgent) ? (
          <p>
            Ça arrive avec Opera. Ouvre <strong>bassifornia.fr</strong> dans <strong>Chrome</strong> et installe
            l&apos;appli depuis là. Si tu avais déjà une icône créée avec Opera, supprime-la.
          </p>
        ) : android ? (
          <p>
            Autoriser les notifs du navigateur ne suffit pas, il faut aussi autoriser ce site. Dans Chrome :{" "}
            <strong>trois points</strong> &gt; <strong>Paramètres</strong> &gt; <strong>Paramètres des sites</strong>{" "}
            &gt; <strong>Notifications</strong>, puis autorise <strong>bassifornia.fr</strong> et rouvre cette page.
          </p>
        ) : contexte === "installee" ? (
          <p>
            Ouvre les réglages de ton appareil, puis <strong>Notifications</strong> &gt; <strong>BASSIFORNIA</strong>,
            autorise-les et rouvre cette page.
          </p>
        ) : (
          <p>Autorise-les dans les réglages de ton navigateur pour ce site, puis recharge cette page.</p>
        )}
      </div>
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
