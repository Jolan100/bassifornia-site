"use client";

import { useEffect, useRef, useState, useTransition, type ChangeEvent } from "react";
import { MessageFormulaire } from "@/components/compte/champs";
import { publierPhoto } from "@/lib/actions-be-real";
import type { EtatFormulaire } from "@/lib/actions-compte";
import { compresser } from "./compresser";

type Apercu = { photo: Blob; url: string };

/** Ouvre l'appareil photo, montre l'aperçu, puis envoie. */
export function EnvoiPhoto({ lancementId }: { lancementId: string }) {
  const champ = useRef<HTMLInputElement>(null);
  const [apercu, setApercu] = useState<Apercu | null>(null);
  const [etat, setEtat] = useState<EtatFormulaire>();
  const [enCours, demarrer] = useTransition();

  useEffect(() => {
    if (apercu) return () => URL.revokeObjectURL(apercu.url);
  }, [apercu]);

  function choisir(e: ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    e.target.value = ""; // permet de reprendre une photo du même nom
    if (!fichier) return;
    demarrer(async () => {
      try {
        const photo = await compresser(fichier);
        setApercu({ photo, url: URL.createObjectURL(photo) });
        setEtat(undefined);
      } catch {
        setEtat({ erreur: "Impossible de lire cette photo. Essaie d'en reprendre une." });
      }
    });
  }

  function envoyer() {
    if (!apercu) return;
    const donnees = new FormData();
    donnees.set("photo", apercu.photo, "photo.jpg");
    demarrer(async () => {
      try {
        setEtat(await publierPhoto(lancementId, donnees));
      } catch {
        setEtat({ erreur: "Pas de réseau. Ta photo est toujours là, réessaie." });
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* capture : ouvre directement l'appareil photo sur téléphone. */}
      <input
        ref={champ}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={choisir}
        className="hidden"
        aria-label="Prendre une photo"
      />
      {apercu && (
        // eslint-disable-next-line @next/next/no-img-element -- aperçu local, rien à optimiser
        <img
          src={apercu.url}
          alt="Aperçu de ta photo"
          className="mx-auto aspect-[3/4] w-full max-w-sm rounded-2xl bg-nuit object-contain"
        />
      )}
      <MessageFormulaire etat={etat} />
      <div className="flex flex-col gap-2.5">
        {apercu && (
          <button
            type="button"
            onClick={envoyer}
            disabled={enCours}
            className="w-full rounded-full bg-nuit px-5 py-3 font-semibold text-white hover:bg-nuit-700 disabled:cursor-wait disabled:opacity-70"
          >
            {enCours ? "Un instant…" : "Envoyer"}
          </button>
        )}
        <button
          type="button"
          onClick={() => champ.current?.click()}
          disabled={enCours}
          className={`w-full rounded-full px-5 py-3 font-semibold disabled:cursor-wait disabled:opacity-70 ${
            apercu ? "border-2 border-nuit bg-white text-nuit hover:bg-ciel" : "bg-nuit text-white hover:bg-nuit-700"
          }`}
        >
          {apercu ? "Reprendre" : enCours ? "Un instant…" : "Prendre ma photo"}
        </button>
      </div>
      <p className="text-center text-xs leading-snug">
        Visible seulement par ceux qui ont posté, pendant 24 h. Demande leur accord aux personnes sur la photo.
      </p>
    </div>
  );
}
