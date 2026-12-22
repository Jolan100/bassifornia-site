"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { appliItem } from "@/lib/navigation";
import { useContexte } from "./etat";

const FERME = "bandeau-appli-ferme";
const abonnes = new Set<() => void>();

/** Le stockage du navigateur peut être bloqué (navigation privée) : on l'ignore alors. */
function lire(cle: string) {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
}

function fermer(cle: string) {
  try {
    localStorage.setItem(cle, "1");
  } catch {}
  abonnes.forEach((f) => f());
}

function sAbonner(f: () => void) {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
}

/**
 * Prépare l'appli (service worker) sur toutes les pages, et affiche en bas de
 * l'accueil, sur téléphone, une invitation à l'installer puis à activer les notifs.
 */
export function BandeauAppli() {
  const pathname = usePathname();
  const contexte = useContexte();

  useEffect(() => {
    // En développement, un service worker gêne le rechargement à chaud.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    }
  }, []);

  // Installée depuis le navigateur : inutile de continuer à le proposer dans cet onglet.
  useEffect(() => {
    const fermerInstallation = () => fermer(FERME);
    window.addEventListener("appinstalled", fermerInstallation);
    return () => window.removeEventListener("appinstalled", fermerInstallation);
  }, []);

  const installee = contexte === "installee";
  const cle = installee ? `${FERME}-notifs` : FERME;
  const masque = useSyncExternalStore(
    sAbonner,
    () => lire(cle) !== null || (installee && (!("Notification" in window) || Notification.permission !== "default")),
    () => true,
  );

  if (pathname !== "/" || masque || contexte === "inconnu" || contexte === "ordinateur") return null;

  return (
    <aside
      aria-label="Appli BASSIFORNIA"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-nuit p-3 text-white shadow-[0_10px_30px_rgba(11,42,60,0.4)]"
    >
      <Image src="/icones/icone-192.png" alt="" width={44} height={44} className="h-11 w-11 rounded-xl" />
      <p className="min-w-0 flex-1 text-sm leading-snug font-semibold">
        {installee ? "Active les notifs pour ne pas manquer le Be Real !" : "Mets Bassifornia sur ton téléphone"}
      </p>
      <Link
        href={appliItem.href}
        className="flex min-h-11 items-center rounded-xl bg-white px-3.5 text-sm font-semibold text-nuit hover:bg-ciel"
      >
        {installee ? "Activer" : "Installer"}
      </Link>
      <button
        type="button"
        aria-label="Fermer"
        onClick={() => fermer(cle)}
        className="-mr-1 flex h-11 w-8 items-center justify-center"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </button>
    </aside>
  );
}
