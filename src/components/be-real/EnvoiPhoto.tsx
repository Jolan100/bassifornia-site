"use client";

import { useEffect, useRef, useState, useTransition, type ChangeEvent } from "react";
import { MessageFormulaire } from "@/components/compte/champs";
import { publierPhoto } from "@/lib/actions-be-real";
import type { EtatFormulaire } from "@/lib/actions-compte";
import { Camera, type Prise } from "./Camera";
import { compresserFichier } from "./compresser";
import { ApercuPhotos } from "./DuoPhotos";

type Apercu = Prise & { url: string; urlSelfie: string | null };

const PLEIN = "bg-nuit text-white hover:bg-nuit-700";
const CONTOUR = "border-2 border-nuit bg-white text-nuit hover:bg-ciel";
const BOUTON = "w-full rounded-full px-5 py-3 font-semibold disabled:cursor-wait disabled:opacity-70";

/** Prend la photo et le selfie, montre l'aperçu, puis envoie. */
export function EnvoiPhoto({ lancementId }: { lancementId: string }) {
  const champ = useRef<HTMLInputElement>(null);
  const [camera, setCamera] = useState(false);
  // Caméra du site inutilisable : on passe par l'appli photo du téléphone, sans selfie.
  const [secours, setSecours] = useState(false);
  const [apercu, setApercu] = useState<Apercu | null>(null);
  const [etat, setEtat] = useState<EtatFormulaire>();
  const [enCours, demarrer] = useTransition();

  useEffect(() => {
    if (!apercu) return;
    return () => {
      URL.revokeObjectURL(apercu.url);
      if (apercu.urlSelfie) URL.revokeObjectURL(apercu.urlSelfie);
    };
  }, [apercu]);

  function montrer({ photo, selfie }: Prise) {
    setCamera(false);
    setEtat(undefined);
    setApercu({
      photo,
      selfie,
      url: URL.createObjectURL(photo),
      urlSelfie: selfie && URL.createObjectURL(selfie),
    });
  }

  function indisponible(refusee: boolean) {
    setCamera(false);
    setSecours(true);
    setEtat({
      erreur: refusee
        ? "La caméra est bloquée pour ce site. Autorise-la dans les réglages puis recharge la page, ou utilise l'appli photo (sans selfie)."
        : "Impossible d'ouvrir la caméra ici. Utilise l'appli photo de ton téléphone (sans selfie).",
    });
  }

  function prendre() {
    if (secours) champ.current?.click();
    else if (!navigator.mediaDevices?.getUserMedia) indisponible(false);
    else setCamera(true);
  }

  function choisir(e: ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    e.target.value = ""; // permet de reprendre une photo du même nom
    if (!fichier) return;
    demarrer(async () => {
      try {
        montrer({ photo: await compresserFichier(fichier), selfie: null });
      } catch {
        setEtat({ erreur: "Impossible de lire cette photo. Essaie d'en reprendre une." });
      }
    });
  }

  function envoyer() {
    if (!apercu) return;
    const donnees = new FormData();
    donnees.set("photo", apercu.photo, "photo.jpg");
    if (apercu.selfie) donnees.set("selfie", apercu.selfie, "selfie.jpg");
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
      {camera && <Camera onPrise={montrer} onFermer={() => setCamera(false)} onIndisponible={indisponible} />}
      {/* capture : ouvre directement l'appli photo sur téléphone. */}
      <input
        ref={champ}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={choisir}
        className="hidden"
        aria-label="Prendre une photo"
      />
      {apercu && <ApercuPhotos key={apercu.url} photo={apercu.url} selfie={apercu.urlSelfie} />}
      <MessageFormulaire etat={etat} />
      <div className="flex flex-col gap-2.5">
        {apercu && (
          <button type="button" onClick={envoyer} disabled={enCours} className={`${BOUTON} ${PLEIN}`}>
            {enCours ? "Un instant…" : "Envoyer"}
          </button>
        )}
        <button
          type="button"
          onClick={prendre}
          disabled={enCours}
          className={`${BOUTON} ${apercu ? CONTOUR : PLEIN}`}
        >
          {apercu ? "Reprendre" : enCours ? "Un instant…" : secours ? "Ouvrir l'appli photo" : "Prendre ma photo"}
        </button>
      </div>
      <p className="text-center text-xs leading-snug">
        Visible seulement par ceux qui ont posté, pendant 24 h. Demande leur accord aux personnes sur la photo.
      </p>
    </div>
  );
}
