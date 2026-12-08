import type { JeuId } from "@/components/jeux/moteur";

/** Classements FICTIFS des mini-jeux, en attendant l'enregistrement des scores dans Supabase. */
export type LigneClassement = { nom: string; score: number };

export const classementsDemo: Record<JeuId, { jour: LigneClassement[]; general: LigneClassement[] }> = {
  remontee: {
    jour: [
      { nom: "Léa M.", score: 2480 },
      { nom: "Hugo B.", score: 2105 },
      { nom: "Inès K.", score: 1890 },
      { nom: "Tom R.", score: 1540 },
      { nom: "Sarah D.", score: 1210 },
      { nom: "Yanis F.", score: 980 },
    ],
    general: [
      { nom: "Hugo B.", score: 4620 },
      { nom: "Léa M.", score: 4410 },
      { nom: "Camille P.", score: 3975 },
      { nom: "Inès K.", score: 3300 },
      { nom: "Noé V.", score: 2950 },
      { nom: "Tom R.", score: 2600 },
    ],
  },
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
};
