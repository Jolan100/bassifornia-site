"use client";

import { useEffect, useState } from "react";
import { duree } from "@/lib/be-real";

/**
 * Compte à rebours, puis retard. `reste` : secondes restantes selon la base,
 * pour ne pas dépendre de l'horloge du téléphone.
 */
export function Chrono({ reste }: { reste: number }) {
  const [ecoule, setEcoule] = useState(0);

  useEffect(() => {
    const debut = Date.now();
    const minuteur = setInterval(() => setEcoule(Math.floor((Date.now() - debut) / 1000)), 500);
    return () => clearInterval(minuteur);
  }, [reste]);

  const secondes = reste - ecoule;
  if (secondes > 0) {
    return (
      <p className="text-center">
        <span role="timer" className="block font-titre text-7xl leading-none text-nuit tabular-nums">
          {Math.floor(secondes / 60)}:{String(secondes % 60).padStart(2, "0")}
        </span>
        <span className="text-sm font-medium">pour être à l&apos;heure</span>
      </p>
    );
  }
  return (
    <p className="text-center">
      <span className="block font-titre text-3xl text-nuit">En retard de {duree(-secondes)}</span>
      <span className="text-sm font-medium">Tu peux quand même poster, le retard sera affiché.</span>
    </p>
  );
}
