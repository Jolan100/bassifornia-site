"use server";

import { revalidatePath } from "next/cache";
import type { EtatFormulaire } from "@/lib/actions-compte";
import { creerClientServeur } from "@/lib/supabase/server";

/** Prend le ticket du jour. La base vérifie la date et le profil (06_tombola.sql). */
export async function prendreTicket(): Promise<EtatFormulaire> {
  const supabase = await creerClientServeur();
  const { error } = (await supabase?.rpc("tombola_prendre")) ?? { error: { message: "Supabase absent" } };
  if (error) {
    console.error("Ticket refusé :", error.message);
    return { erreur: "Ça n'a pas marché. Recharge la page et réessaie." };
  }
  revalidatePath("/");
}
