"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DemoBadge } from "@/components/ui";
import { classementsDemo } from "@/data/jeux";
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

// Record personnel gardé dans le navigateur, en attendant les scores en base.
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
  window.dispatchEvent(new Event("record-truite"));
};
const abonner = (f: () => void) => {
  window.addEventListener("record-truite", f);
  window.addEventListener("storage", f);
  return () => {
    window.removeEventListener("record-truite", f);
    window.removeEventListener("storage", f);
  };
};
// Instantané sous forme de texte pour rester stable entre deux lectures.
const instantane = () => `${lireRecord("flappy")}|${lireRecord("galerie")}`;

export function JeuxTruite() {
  const [jeuId, setJeuId] = useState<JeuId>(JEUX[0].id);
  const [periode, setPeriode] = useState<"jour" | "general">("jour");
  const [recFlappy, recGalerie] = useSyncExternalStore(abonner, instantane, () => "0|0").split("|").map(Number);
  const records: Record<JeuId, number> = { flappy: recFlappy, galerie: recGalerie };
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jeuRef = useRef<Jeu | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const logo = new Image();
    logo.src = "/logo-bassifornia.png";
    const police = getComputedStyle(document.documentElement).getPropertyValue("--font-titre-local").trim() || "Impact, sans-serif";
    const surFin = (score: number) => {
      const r = Math.max(lireRecord(jeuId), score);
      ecrireRecord(jeuId, r);
    };
    const jour = () => classementsDemo[jeuId].jour.map((l) => l.score);
    const Classe = jeuId === "galerie" ? Galerie : Flappy;
    const jeu = new Classe({ logo, policeTitre: police }, lireRecord(jeuId), surFin, jour);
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
      cancelAnimationFrame(id);
      obs.disconnect();
      window.removeEventListener("keydown", clavier);
    };
  }, [jeuId]);

  const record = records[jeuId];
  let lignes = classementsDemo[jeuId][periode].map((l) => ({ ...l, moi: false }));
  if (record > 0) lignes.push({ nom: "Toi", score: record, moi: true });
  lignes = lignes.sort((a, b) => b.score - a.score).slice(0, 7);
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
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h3 className="text-2xl text-nuit">Classement</h3>
            <DemoBadge />
          </div>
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
          <ol className="text-sm text-nuit">
            {lignes.map((l, i) => (
              <li key={l.nom} className={`flex items-center gap-3 border-b border-nuit/10 py-2 ${l.moi ? "font-bold text-teinte" : ""}`}>
                <span className="w-5 font-bold">{i + 1}</span>
                <span className="flex-1">{l.nom}</span>
                {periode === "jour" && <span className="text-xs text-teinte">+{POINTS_DU_JOUR[i] ?? 0} pts</span>}
                <span className="font-bold tabular-nums">{l.score.toLocaleString("fr-FR")}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-nuit/80">
            Chaque jour, le top 10 du jour gagne des points pour le classement de campagne. Ton record est gardé sur ton téléphone pour l&apos;instant.
          </p>
        </div>
      </div>
    </div>
  );
}
