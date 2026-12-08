"use client";

import { useActionState } from "react";
import { sInscrire } from "@/lib/actions-compte";
import { BoutonEnvoi, Champ, MessageFormulaire } from "./champs";

export function FormInscription() {
  const [etat, action] = useActionState(sInscrire, undefined);

  if (etat?.succes) return <MessageFormulaire etat={etat} />;

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ id="prenom" label="Prénom" autoComplete="given-name" maxLength={50} required />
        <Champ id="nom" label="Nom" autoComplete="family-name" maxLength={50} required />
      </div>
      <Champ id="email" label="Adresse e-mail" type="email" autoComplete="email" required />
      <Champ
        id="password"
        label="Mot de passe"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        required
        aide="8 caractères minimum."
      />
      <Champ
        id="confirmation"
        label="Confirme le mot de passe"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        required
      />
      <label className="flex items-start gap-3 text-sm text-nuit">
        <input type="checkbox" name="accord" required className="mt-1 h-4 w-4 shrink-0 accent-nuit" />
        <span>
          J&apos;accepte que BASSIFORNIA utilise mon e-mail, mon prénom et mon nom pour les défis et la tombola
          de la campagne. Seuls mon prénom et l&apos;initiale de mon nom pourront apparaître publiquement
          (classement). Mes données seront supprimées un mois après la campagne.
        </span>
      </label>
      <MessageFormulaire etat={etat} />
      <BoutonEnvoi enCours="Création du compte…">Créer mon compte</BoutonEnvoi>
    </form>
  );
}
