"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type Classements, demarrerPartie, lireClassements, terminerPartie } from "@/lib/actions-jeux";
import { Galerie } from "./galerie";
import { Flappy, HAUTEUR, type Jeu, type JeuId, LARGEUR, POINTS_DU_JOUR } from "./moteur";

const TOUS_LES_JEUX: { id: JeuId; nom: string; visible: boolean }[] = [
  { id: "flappy", nom: "Flappy Truite", visible: true },
  // Van Tower est masqué pour l'instant (le code reste prêt) : passer visible à true pour le remettre.
  { id: "galerie", nom: "Van Tower", visible: false },
];
const JEUX = TOUS_LES_JEUX.filter((j) => j.visible);

const REGLES: Record<JeuId, { intro: string; points: string[] }> = {
  flappy: {
    intro: "La truite coule doucement, chaque tape lui donne un coup de queue vers le haut.",
    points: [
      "1 point par obstacle passé.",
      "Évite les hameçons en haut et les algues en bas.",
      "Ne touche pas le fond de la rivière.",
      "Mouche : points ×2 pendant 6 s. Logo Bassi : bouclier pendant 6 s.",
    ],
  },
  galerie: {
    intro: "Un bagage glisse de gauche à droite au-dessus du van. Une tape = tu le lâches sur la galerie du toit.",
    points: [
      "Il doit atterrir sur le bagage du dessous, sinon tout tombe.",
      "1 point par bagage, 2 si tu le poses pile au centre.",
      "Plus la pile monte, plus elle oscille, et plus le bagage glisse vite.",
      "Caisse Bassi : sangle qui stabilise la pile pendant 6 s.",
      "Étapes à atteindre : Hollywood, Golden Gate, séquoia géant, avions… et la Lune.",
    ],
  },
};

// Record affiché dans le jeu : gardé dans le navigateur, il marche aussi sans compte.
const lireRecord = (id: JeuId) => {
  try {
    return Number(localStorage.getItem(`record-${id}`)) || 0;
  } catch {
    return 0;
  }
};
const ecrireRecord = (id: JeuId, v: number) => {
  try {
    localStorage.setItem(`record-${id}`, String(v));
  } catch {}
};

export function JeuxTruite() {
  const [jeuId, setJeuId] = useState<JeuId>(JEUX[0].id);
  const [periode, setPeriode] = useState<"jour" | "general">("jour");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jeuRef = useRef<Jeu | null>(null);
  // undefined : en cours de chargement. null : indisponible.
  const [classements, setClassements] = useState<Classements | null>();
  const [nonEnregistre, setNonEnregistre] = useState(false);
  // Lu par le jeu pendant qu'il tourne, sans le redémarrer à chaque mise à jour.
  const classementsRef = useRef<Classements | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const logo = new Image();
    logo.src = "/logo-bassifornia.png";
    const police = getComputedStyle(document.documentElement).getPropertyValue("--font-titre-local").trim() || "Impact, sans-serif";
    let quitte = false;
    const recevoir = (c: Classements | null) => {
      if (quitte) return;
      classementsRef.current = c;
      setClassements(c);
    };
    lireClassements(jeuId).then(recevoir, () => recevoir(null));

    // Les appels partent l'un après l'autre : le début est toujours enregistré avant la fin.
    const surDebut = () => {
      setNonEnregistre(false);
      if (classementsRef.current?.connecte) demarrerPartie(jeuId).catch(() => {});
    };
    const surFin = (score: number) => {
      ecrireRecord(jeuId, Math.max(lireRecord(jeuId), score));
      if (!classementsRef.current?.connecte || score === 0) return;
      terminerPartie(jeuId, score).then(
        (r) => {
          if (quitte) return;
          setNonEnregistre(!r.enregistre);
          // En cas de panne, on garde le dernier classement affiché.
          if (r.classements) recevoir(r.classements);
        },
        () => {
          if (!quitte) setNonEnregistre(true);
        },
      );
    };
    const jour = () => {
      const c = classementsRef.current;
      if (!c) return "Classement indisponible";
      return c.connecte ? c.jour.filter((l) => !l.moi).map((l) => l.score) : "Connecte-toi pour être classé";
    };
    const Classe = jeuId === "galerie" ? Galerie : Flappy;
    const jeu = new Classe({ logo, policeTitre: police }, lireRecord(jeuId), surFin, jour, surDebut);
    jeuRef.current = jeu;

    const ajuster = () => {
      const r = cv.getBoundingClientRect();
      const d = window.devicePixelRatio || 1;
      cv.width = Math.round(r.width * d);
      cv.height = Math.round(r.height * d);
    };
    const obs = new ResizeObserver(ajuster);
    obs.observe(cv);

    let dernier = performance.now();
    let id = 0;
    const image = (maintenant: number) => {
      const dt = Math.min(1 / 30, (maintenant - dernier) / 1000);
      dernier = maintenant;
      jeu.avancer(dt);
      ctx.setTransform(cv.width / LARGEUR, 0, 0, cv.height / HAUTEUR, 0, 0);
      ctx.clearRect(0, 0, LARGEUR, HAUTEUR);
      jeu.dessiner(ctx);
      id = requestAnimationFrame(image);
    };
    id = requestAnimationFrame(image);

    const clavier = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        // On ne bloque l'espace que si le jeu est visible, pour ne pas casser le défilement de la page.
        const r = cv.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        e.preventDefault();
        jeu.taper();
      }
    };
    window.addEventListener("keydown", clavier);
    return () => {
      quitte = true;
      cancelAnimationFrame(id);
      obs.disconnect();
      window.removeEventListener("keydown", clavier);
    };
  }, [jeuId]);

  const lignes = classements?.[periode] ?? [];
  const regles = REGLES[jeuId];

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,400px)_minmax(0,1fr)] md:items-start">
      <div>
        {JEUX.length > 1 && (
        <div role="tablist" aria-label="Choix du jeu" className="mb-3 flex gap-1.5 rounded-2xl bg-nuit p-1.5">
          {JEUX.map((j) => (
            <button
              key={j.id}
              role="tab"
              type="button"
              aria-selected={jeuId === j.id}
              onClick={() => setJeuId(j.id)}
              className="min-h-11 flex-1 rounded-xl text-sm font-semibold text-white aria-selected:bg-atoll aria-selected:text-nuit"
            >
              {j.nom}
            </button>
          ))}
        </div>
        )}
        <div className="relative aspect-[2/3] w-full touch-manipulation select-none overflow-hidden rounded-3xl border-4 border-nuit bg-nuit shadow-xl">
          <canvas
            ref={canvasRef}
            aria-label={`Zone de jeu : ${JEUX.find((j) => j.id === jeuId)?.nom}`}
            className="absolute inset-0 block h-full w-full cursor-pointer"
            onPointerDown={(e) => {
              e.preventDefault();
              jeuRef.current?.taper();
            }}
          />
        </div>
        <p className="mt-2 text-center text-xs font-medium">Tape sur l&apos;écran (ou barre espace sur ordinateur).</p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="carte rounded-2xl p-5">
          <h3 className="text-2xl text-nuit">{JEUX.find((j) => j.id === jeuId)?.nom}</h3>
          <p className="mt-1 text-sm text-nuit">{regles.intro}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-nuit">
            {regles.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        <div className="carte rounded-2xl p-5">
          <h3 className="mb-3 text-2xl text-nuit">Classement</h3>
          <div className="mb-2 flex gap-2">
            {(["jour", "general"] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={periode === p}
                onClick={() => setPeriode(p)}
                className="min-h-9 rounded-full border border-atoll-200 bg-white px-4 text-sm font-semibold text-atoll-900 aria-pressed:border-nuit aria-pressed:bg-nuit aria-pressed:text-white"
              >
                {p === "jour" ? "Aujourd'hui" : "Général"}
              </button>
            ))}
          </div>
          {lignes.length === 0 && (
            <p className="py-2 text-sm text-nuit">
              {classements === undefined
                ? "Chargement…"
                : classements === null
                  ? "Le classement n'est pas disponible pour le moment."
                  : periode === "jour"
                    ? "Personne n'a encore joué aujourd'hui. À toi la première place !"
                    : "Personne n'a encore joué. À toi la première place !"}
            </p>
          )}
          <ol className="text-sm text-nuit">
            {lignes.map((l) => (
              <li key={l.rang} className={`flex items-center gap-3 border-b border-nuit/10 py-2 ${l.moi ? "font-bold text-teinte" : ""}`}>
                <span className="w-5 font-bold">{l.rang}</span>
                <span className="min-w-0 flex-1 truncate">{l.moi ? `${l.nom} (toi)` : l.nom}</span>
                {periode === "jour" && <span className="text-xs text-teinte">+{POINTS_DU_JOUR[l.rang - 1] ?? 0} pts</span>}
                <span className="font-bold tabular-nums">{l.score.toLocaleString("fr-FR")}</span>
              </li>
            ))}
          </ol>
          {nonEnregistre && (
            <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">
              Ton dernier score n&apos;a pas été enregistré. Vérifie ta connexion et recharge la page.
            </p>
          )}
          {classements && !classements.connecte && (
            <p className="mt-3 text-sm text-nuit">
              <Link href="/connexion?suite=/jeux" className="font-semibold text-teinte underline">
                Connecte-toi
              </Link>{" "}
              pour que tes parties comptent dans le classement.
            </p>
          )}
          <p className="mt-2 text-xs text-nuit/80">
            Chaque jour, le top 10 du jour gagne des points pour le classement de campagne.
          </p>
        </div>
      </div>
    </div>
  );
}
