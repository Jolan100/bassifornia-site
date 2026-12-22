"use client";

import { useEffect, useRef, useState } from "react";
import { capturer, PHOTO, SELFIE } from "./compresser";

export type Prise = { photo: Blob; selfie: Blob | null };

/** Temps laissé pour sourire, et pour que la caméra règle la lumière. */
const PAUSE_SELFIE_MS = 1500;

const attendre = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

function arreter(flux: MediaStream | null) {
  flux?.getTracks().forEach((piste) => piste.stop());
}

async function ouvrir(cote: "environment" | "user") {
  const demande: MediaStreamConstraints = {
    audio: false,
    video: { facingMode: { ideal: cote }, width: { ideal: 1920 }, height: { ideal: 1440 } },
  };
  try {
    return await navigator.mediaDevices.getUserMedia(demande);
  } catch (e) {
    // Certains téléphones mettent un instant à libérer la première caméra.
    if (!(e instanceof DOMException) || e.name !== "NotReadableError") throw e;
    await attendre(500);
    return navigator.mediaDevices.getUserMedia(demande);
  }
}

const camera = (flux: MediaStream) => flux.getVideoTracks()[0]?.getSettings().deviceId;

/**
 * Appareil photo en plein écran : un appui prend la photo de devant, puis la
 * caméra selfie s'ouvre et se déclenche toute seule. Les deux à la fois ne
 * marchent pas sur la plupart des téléphones.
 */
export function Camera({
  onPrise,
  onFermer,
  onIndisponible,
}: {
  onPrise: (prise: Prise) => void;
  onFermer: () => void;
  /** Caméra refusée, absente ou bloquée : `refusee` précise le premier cas. */
  onIndisponible: (refusee: boolean) => void;
}) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const flux = useRef<MediaStream | null>(null);
  const fini = useRef(false);
  const [etape, setEtape] = useState<"ouverture" | "devant" | "bascule" | "selfie">("ouverture");

  async function afficher(nouveau: MediaStream) {
    // Fermé pendant l'ouverture : ne surtout pas laisser la caméra allumée.
    if (fini.current || !video.current) {
      arreter(nouveau);
      return false;
    }
    flux.current = nouveau;
    video.current.srcObject = nouveau;
    await video.current.play();
    return !fini.current;
  }

  useEffect(() => {
    fini.current = false;
    fenetre.current?.showModal();
    (async () => {
      try {
        if (await afficher(await ouvrir("environment"))) setEtape("devant");
      } catch (e) {
        if (!fini.current) onIndisponible(e instanceof DOMException && e.name === "NotAllowedError");
      }
    })();

    // Appli mise en arrière-plan : on éteint la caméra.
    const surveiller = () => {
      if (document.visibilityState === "hidden" && flux.current) onFermer();
    };
    document.addEventListener("visibilitychange", surveiller);
    return () => {
      fini.current = true;
      document.removeEventListener("visibilitychange", surveiller);
      arreter(flux.current);
      flux.current = null;
    };
    // Une seule ouverture par affichage du composant.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function prendre() {
    if (etape !== "devant" || !video.current || !flux.current) return;
    setEtape("bascule");
    let photo: Blob;
    try {
      photo = await capturer(video.current, PHOTO);
    } catch {
      if (!fini.current) onIndisponible(false);
      return;
    }

    let selfie: Blob | null = null;
    const premiere = camera(flux.current);
    arreter(flux.current);
    try {
      const avant = await ouvrir("user");
      // Une seule caméra (ordinateur) : le selfie serait deux fois la même photo.
      if (premiere && camera(avant) === premiere) {
        arreter(avant);
      } else if (await afficher(avant)) {
        setEtape("selfie");
        await attendre(PAUSE_SELFIE_MS);
        if (!fini.current && video.current) selfie = await capturer(video.current, SELFIE);
      }
    } catch {
      // Pas de selfie possible : la photo de devant suffit.
    }
    if (!fini.current) onPrise({ photo, selfie });
  }

  return (
    <dialog
      ref={fenetre}
      onClose={onFermer}
      aria-label="Appareil photo"
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-nuit p-0 text-white"
    >
      <div className="flex h-full flex-col items-center justify-between gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="flex w-full max-w-lg items-center justify-between">
          <p role="status" className="font-titre text-2xl">
            {etape === "selfie" ? "Souris !" : etape === "devant" ? "Devant toi" : "Un instant…"}
          </p>
          <button
            type="button"
            onClick={() => fenetre.current?.close()}
            className="min-h-11 rounded-full px-3 font-semibold underline"
          >
            Annuler
          </button>
        </div>
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          <video
            ref={video}
            playsInline
            muted
            className={`aspect-[3/4] max-h-full max-w-full rounded-2xl bg-black object-cover ${
              etape === "selfie" ? "-scale-x-100" : ""
            } ${etape === "ouverture" || etape === "bascule" ? "opacity-0" : ""}`}
          />
        </div>
        <p className="text-center text-sm">Un seul appui : la photo devant toi, puis ton selfie juste après.</p>
        <button
          type="button"
          onClick={prendre}
          disabled={etape !== "devant"}
          aria-label="Prendre les photos"
          className="h-20 w-20 shrink-0 rounded-full border-4 border-white bg-white/30 p-1.5 disabled:opacity-40"
        >
          <span className="block h-full w-full rounded-full bg-white" />
        </button>
      </div>
    </dialog>
  );
}
