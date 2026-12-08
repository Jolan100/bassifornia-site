"use client";

import { useActionState } from "react";
import { modifierProfil } from "@/lib/actions-compte";
import { BoutonEnvoi, Champ, MessageFormulaire } from "./champs";

export function FormProfil({ prenom, nom }: { prenom: string; nom: string }) {
  const [etat, action] = useActionState(modifierProfil, undefined);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="prenom" label="Prénom" defaultValue={prenom} maxLength={50} required />
        <Champ id="nom" label="Nom" defaultValue={nom} maxLength={50} required />
      </div>
      <MessageFormulaire etat={etat} />
      <BoutonEnvoi enCours="Enregistrement…">Enregistrer</BoutonEnvoi>
    </form>
  );
}
