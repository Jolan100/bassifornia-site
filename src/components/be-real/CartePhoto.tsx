"use client";

import { useState, useTransition } from "react";
import { effacerMaPhoto, modererPhoto, signalerPhoto } from "@/lib/actions-be-real";
import type { EtatFormulaire } from "@/lib/actions-compte";
import { duree, PAGE_BE_REAL, type PhotoBeReal } from "@/lib/be-real";

const BOUTON = "min-h-11 px-2 text-sm font-semibold text-teinte underline disabled:opacity-60";

export function CartePhoto({ photo, admin }: { photo: PhotoBeReal; admin: boolean }) {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState("");
  const nom = `${photo.prenom} ${photo.initiale}.`;

  function agir(question: string, action: () => Promise<EtatFormulaire>) {
    if (question && !window.confirm(question)) return;
    demarrer(async () => {
      try {
        setErreur((await action())?.erreur ?? "");
      } catch {
        setErreur("Pas de réseau. Réessaie.");
      }
    });
  }

  return (
    <li className="carte overflow-hidden rounded-2xl">
      {/* eslint-disable-next-line @next/next/no-img-element -- photo privée, déjà compressée */}
      <img
        src={`${PAGE_BE_REAL}/photo/${photo.id}`}
        alt={`Photo de ${nom}`}
        loading="lazy"
        decoding="async"
        className="aspect-[3/4] w-full bg-nuit object-contain"
      />
      <div className="flex flex-wrap items-center justify-between gap-x-3 px-4 py-2">
        <p className="py-1 leading-tight">
          <span className="block font-semibold">{photo.a_moi ? "Toi" : nom}</span>
          <span className="text-sm">
            {photo.retard_s > 0 ? `en retard de ${duree(photo.retard_s)}` : "à l'heure"}
          </span>
        </p>
        <div className="flex">
          {photo.a_moi ? (
            <button
              type="button"
              disabled={enCours}
              className={BOUTON}
              onClick={() =>
                agir("Effacer ta photo ? Tu ne verras plus celles des autres tant que tu n'en postes pas une nouvelle.", () =>
                  effacerMaPhoto(photo.id),
                )
              }
            >
              Effacer
            </button>
          ) : admin ? (
            <>
              {photo.signalements > 0 && (
                <button
                  type="button"
                  disabled={enCours}
                  className={BOUTON}
                  onClick={() => agir("", () => modererPhoto(photo.id, false))}
                >
                  Garder
                </button>
              )}
              <button
                type="button"
                disabled={enCours}
                className={BOUTON}
                onClick={() => agir(`Retirer la photo de ${nom} pour tout le monde ?`, () => modererPhoto(photo.id, true))}
              >
                Retirer
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={enCours}
              className={BOUTON}
              onClick={() => agir("Signaler cette photo ? Tu ne la verras plus.", () => signalerPhoto(photo.id))}
            >
              Signaler
            </button>
          )}
        </div>
        {photo.signalements > 0 && (
          <p className="w-full pb-1 text-sm font-semibold text-red-800">Signalée {photo.signalements} fois</p>
        )}
        {erreur && (
          <p role="alert" className="w-full pb-1 text-sm text-red-800">
            {erreur}
          </p>
        )}
      </div>
    </li>
  );
}
