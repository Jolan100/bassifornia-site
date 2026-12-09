import type { JeuId } from "@/components/jeux/moteur";

/** Classements FICTIFS des mini-jeux, en attendant l'enregistrement des scores dans Supabase. */
export type LigneClassement = { nom: string; score: number };

export const classementsDemo: Record<JeuId, { jour: LigneClassement[]; general: LigneClassement[] }> = {
  flappy: {
    jour: [
      { nom: "Tom R.", score: 41 },
      { nom: "Chloé A.", score: 37 },
      { nom: "Léa M.", score: 33 },
      { nom: "Nathan G.", score: 26 },
      { nom: "Inès K.", score: 22 },
      { nom: "Lucas S.", score: 17 },
    ],
    general: [
      { nom: "Chloé A.", score: 64 },
      { nom: "Tom R.", score: 58 },
      { nom: "Nathan G.", score: 51 },
      { nom: "Léa M.", score: 47 },
      { nom: "Hugo B.", score: 40 },
      { nom: "Yanis F.", score: 35 },
    ],
  },
  galerie: {
    jour: [
      { nom: "Camille P.", score: 38 },
      { nom: "Inès K.", score: 31 },
      { nom: "Hugo B.", score: 27 },
      { nom: "Sarah D.", score: 22 },
      { nom: "Noé V.", score: 18 },
      { nom: "Lucas S.", score: 13 },
    ],
    general: [
      { nom: "Inès K.", score: 52 },
      { nom: "Camille P.", score: 47 },
      { nom: "Tom R.", score: 41 },
      { nom: "Hugo B.", score: 36 },
      { nom: "Léa M.", score: 30 },
      { nom: "Chloé A.", score: 26 },
    ],
  },
};
