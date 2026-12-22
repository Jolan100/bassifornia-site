"use client";

import { useRef, useState } from "react";

/* eslint-disable @next/next/no-img-element -- photos privées ou locales, déjà compressées */

type Props = { photo: string; selfie: string | null; nom: string };

/** La grande photo et l'autre en vignette. Toucher la vignette les échange. */
function Duo({ photo, selfie, nom, surPhoto, pleinEcran }: Props & { surPhoto?: () => void; pleinEcran?: boolean }) {
  const [inverse, setInverse] = useState(false);
  const vues = [
    { src: photo, alt: `Photo de ${nom}` },
    { src: selfie ?? "", alt: `Selfie de ${nom}` },
  ];
  const [grande, petite] = inverse && selfie ? [vues[1], vues[0]] : vues;
  const image = (
    <img
      src={grande.src}
      alt={grande.alt}
      loading="lazy"
      decoding="async"
      className={pleinEcran ? "h-dvh w-screen object-contain" : "aspect-[3/4] w-full object-contain"}
    />
  );

  return (
    <div className="relative bg-nuit">
      {surPhoto ? (
        <button type="button" onClick={surPhoto} aria-label={`${grande.alt}, ouvrir en grand`} className="block w-full">
          {image}
        </button>
      ) : (
        image
      )}
      {selfie && (
        <button
          type="button"
          onClick={() => setInverse(!inverse)}
          aria-label="Échanger les deux photos"
          className={`absolute left-3 w-[30%] max-w-40 overflow-hidden rounded-xl border-2 border-white bg-nuit shadow-lg ${
            pleinEcran ? "top-[max(0.75rem,env(safe-area-inset-top))]" : "top-3"
          }`}
        >
          <img src={petite.src} alt={petite.alt} loading="lazy" decoding="async" className="aspect-[3/4] w-full object-cover" />
        </button>
      )}
    </div>
  );
}

/** Une photo du fil : vignette à échanger, et plein écran en touchant la grande. */
export function DuoPhotos(props: Props) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const [ouverte, setOuverte] = useState(false);

  return (
    <>
      <Duo
        {...props}
        surPhoto={() => {
          setOuverte(true);
          fenetre.current?.showModal();
        }}
      />
      <dialog
        ref={fenetre}
        onClose={() => setOuverte(false)}
        aria-label={`Photo de ${props.nom} en grand`}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-nuit p-0"
      >
        {ouverte && <Duo {...props} pleinEcran />}
        <button
          type="button"
          onClick={() => fenetre.current?.close()}
          className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 min-h-11 rounded-full bg-white px-4 font-semibold text-nuit shadow-lg"
        >
          Fermer
        </button>
      </dialog>
    </>
  );
}

/** Aperçu avant l'envoi : échange possible, sans plein écran. */
export function ApercuPhotos(props: Omit<Props, "nom">) {
  return (
    <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl">
      <Duo {...props} nom="toi" />
    </div>
  );
}
