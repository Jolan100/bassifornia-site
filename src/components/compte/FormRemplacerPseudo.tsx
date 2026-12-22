"use client";

import { remplacerPseudo } from "@/lib/actions-compte";
import { PSEUDO_MAX } from "@/lib/profil";
import { BoutonEnvoi, Champ, MessageFormulaire, useFormulaire } from "./champs";

/** Admin : changer un pseudo déplacé. */
export function FormRemplacerPseudo() {
  const { etat, form, enCours } = useFormulaire(remplacerPseudo);
  return (
    <form {...form} className="space-y-4">
      <Champ id="ancien" label="Pseudo à changer" autoComplete="off" required />
      <Champ
        id="nouveau"
        label="Nouveau pseudo"
        autoComplete="off"
        minLength={2}
        maxLength={PSEUDO_MAX}
        required
        aide="La personne ne pourra plus le modifier elle-même."
      />
      <MessageFormulaire etat={etat} />
      <BoutonEnvoi enCours="Changement…" attente={enCours}>
        Changer le pseudo
      </BoutonEnvoi>
    </form>
  );
}
