"use client";

import type { ReactNode } from "react";
import { Card } from "@/components/ui";
import { useContexte, useInstaller } from "./etat";

function Etapes({ children }: { children: ReactNode[] }) {
  return (
    <ol className="space-y-3.5">
      {children.map((etape, i) => (
        <li key={i} className="flex gap-3">
          <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-nuit text-sm font-bold text-white">
            {i + 1}
          </span>
          <span className="pt-0.5 text-[15px] leading-snug">{etape}</span>
        </li>
      ))}
    </ol>
  );
}

/** Icône « Partager » de l'iPhone (carré avec une flèche vers le haut). */
function IconePartager() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#00708A"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mx-0.5 inline align-[-4px]"
      aria-hidden="true"
    >
      <path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2" />
    </svg>
  );
}

const etapesIphone = (
  <Etapes>
    <>
      Ouvre <strong>bassifornia.fr</strong> dans <strong>Safari</strong>.
    </>
    <>
      Touche <IconePartager /> <strong>Partager</strong>. Tu ne le vois pas ? Il est caché derrière les{" "}
      <strong>trois points</strong>, à droite de l&apos;adresse.
    </>
    <>
      Fais défiler et choisis <strong>Sur l&apos;écran d&apos;accueil</strong>.
    </>
    <>
      Laisse <strong>Ouvrir comme app web</strong> activé si l&apos;option s&apos;affiche, puis touche{" "}
      <strong>Ajouter</strong>.
    </>
    <>Ouvre l&apos;appli depuis sa nouvelle icône et connecte-toi une fois : l&apos;iPhone la sépare de Safari.</>
  </Etapes>
);

const etapesAndroid = (
  <Etapes>
    <>
      Ouvre <strong>bassifornia.fr</strong> dans <strong>Chrome</strong>.
    </>
    <>
      Touche les <strong>trois points</strong> en haut à droite.
    </>
    <>
      Choisis <strong>Ajouter à l&apos;écran d&apos;accueil</strong>, puis <strong>Installer</strong>.
    </>
  </Etapes>
);

export function GuideInstallation() {
  const contexte = useContexte();
  const installer = useInstaller();

  if (contexte === "installee") {
    return (
      <Card>
        <p className="font-semibold">C&apos;est bon, tu es dans l&apos;appli.</p>
      </Card>
    );
  }

  if (contexte === "integre") {
    return (
      <Card>
        <p className="mb-2 font-semibold">Ouvre d&apos;abord le site dans ton navigateur</p>
        <p className="text-[15px] leading-snug">
          Tu es dans le navigateur d&apos;une autre appli (Instagram, Snapchat…), qui ne permet pas
          d&apos;installer. Touche les <strong>trois points</strong> en haut, puis{" "}
          <strong>Ouvrir dans le navigateur</strong>, et reviens sur cette page.
        </p>
      </Card>
    );
  }

  if (contexte === "opera") {
    return (
      <Card>
        <p className="mb-2 font-semibold">Passe par Chrome</p>
        <p className="mb-4 text-[15px] leading-snug">
          Tu es sur Opera, où les notifs peuvent rester bloquées. Installe plutôt l&apos;appli avec Chrome :
        </p>
        {etapesAndroid}
      </Card>
    );
  }

  if (installer) {
    return (
      <Card>
        <p className="mb-4 text-[15px]">Gratuit, sans passer par un store, et ça ne prend presque pas de place.</p>
        <button
          type="button"
          onClick={installer}
          className="w-full rounded-full bg-nuit px-5 py-3 font-semibold text-white hover:bg-nuit-700"
        >
          Installer l&apos;appli
        </button>
      </Card>
    );
  }

  if (contexte === "ios") return <Card>{etapesIphone}</Card>;
  if (contexte === "android") return <Card>{etapesAndroid}</Card>;

  // Ordinateur (ou affichage initial, avant de connaître l'appareil) : les deux guides.
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card>
        <h3 className="mb-3 text-2xl">Sur iPhone</h3>
        {etapesIphone}
      </Card>
      <Card>
        <h3 className="mb-3 text-2xl">Sur Android</h3>
        {etapesAndroid}
      </Card>
    </div>
  );
}
