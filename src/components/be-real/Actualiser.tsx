"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";

/** Recharge l'état quand on revient sur l'appli, et bouton pour voir les nouvelles photos. */
export function Actualiser() {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();

  useEffect(() => {
    const auRetour = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", auRetour);
    return () => document.removeEventListener("visibilitychange", auRetour);
  }, [router]);

  return (
    <button
      type="button"
      disabled={enCours}
      onClick={() => demarrer(() => router.refresh())}
      className="min-h-11 text-sm font-semibold text-nuit underline disabled:opacity-60"
    >
      {enCours ? "Un instant…" : "Actualiser"}
    </button>
  );
}
