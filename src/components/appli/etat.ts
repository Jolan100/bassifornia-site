"use client";

import { useSyncExternalStore } from "react";

/**
 * Où le site est-il ouvert ?
 * - installee : lancé depuis l'icône de l'écran d'accueil
 * - integre : navigateur interne d'Instagram, Snapchat, etc. (installation impossible)
 * - opera : Opera sur Android, où les notifs restent bloquées (constaté le 22 déc. 2026)
 */
export type Contexte = "inconnu" | "installee" | "integre" | "opera" | "ios" | "android" | "ordinateur";

/** Événement de Chrome / Edge / Samsung Internet, absent des types TypeScript et de Safari. */
type EvenementInstallation = Event & { prompt: () => Promise<unknown> };

let installation: EvenementInstallation | null = null;
const abonnes = new Set<() => void>();
const prevenir = () => abonnes.forEach((f) => f());

// Écouté dès le chargement du fichier : l'événement peut arriver avant l'affichage du bouton.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installation = e as EvenementInstallation;
    prevenir();
  });
  window.addEventListener("appinstalled", () => {
    installation = null;
    prevenir();
  });
}

function sAbonner(f: () => void) {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
}

/** Signature d'Opera dans le nom du navigateur. */
export const OPERA = /\bOPR\//;

function lireContexte(): Contexte {
  const { userAgent: ua, maxTouchPoints } = navigator;
  if (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  ) {
    return "installee";
  }
  if (/Instagram|FBAN|FBAV|Messenger|Snapchat|TikTok|musical_ly|LinkedInApp/i.test(ua)) return "integre";
  // Un iPad récent se présente comme un Mac, mais avec un écran tactile.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return OPERA.test(ua) ? "opera" : "android";
  return "ordinateur";
}

export function useContexte() {
  return useSyncExternalStore<Contexte>(sAbonner, lireContexte, () => "inconnu");
}

/** Fonction qui ouvre la fenêtre d'installation du navigateur, ou null s'il n'en propose pas. */
export function useInstaller() {
  const evenement = useSyncExternalStore(
    sAbonner,
    () => installation,
    () => null,
  );
  if (!evenement) return null;
  return async () => {
    // L'événement ne sert qu'une fois.
    installation = null;
    prevenir();
    await evenement.prompt();
  };
}
