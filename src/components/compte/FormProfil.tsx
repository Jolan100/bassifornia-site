"use client";

import { modifierProfil } from "@/lib/actions-compte";
import { BoutonEnvoi, ChampsProfil, MessageFormulaire, useFormulaire } from "./champs";

/** `suite` : page à ouvrir une fois le profil enregistré (sinon on reste sur place). */
export function FormProfil({ pseudo, specialite, suite }: { pseudo: string; specialite: string; suite?: string }) {
  const { etat, form, enCours } = useFormulaire(modifierProfil);
  return (
    <form {...form} className="space-y-4">
      {suite && <input type="hidden" name="suite" value={suite} />}
      <ChampsProfil pseudo={pseudo} specialite={specialite} />
      <MessageFormulaire etat={etat} />
      <BoutonEnvoi enCours="Enregistrement…" attente={enCours}>
        {suite ? "C'est parti" : "Enregistrer"}
      </BoutonEnvoi>
    </form>
  );
}
