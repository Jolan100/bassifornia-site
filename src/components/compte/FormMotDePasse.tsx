"use client";

import { useActionState } from "react";
import { changerMotDePasse, demanderNouveauMotDePasse } from "@/lib/actions-compte";
import { BoutonEnvoi, Champ, MessageFormulaire } from "./champs";

export function FormMotDePasseOublie() {
  const [etat, action] = useActionState(demanderNouveauMotDePasse, undefined);
  if (etat?.succes) return <MessageFormulaire etat={etat} />;
  return (
    <form action={action} className="space-y-4">
      <Champ id="email" label="Adresse e-mail du compte" type="email" autoComplete="email" required />
      <MessageFormulaire etat={etat} />
      <BoutonEnvoi enCours="Envoi…">Recevoir un lien</BoutonEnvoi>
    </form>
  );
}

export function FormNouveauMotDePasse() {
  const [etat, action] = useActionState(changerMotDePasse, undefined);
  return (
    <form action={action} className="space-y-4">
      <Champ
        id="password"
        label="Nouveau mot de passe"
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
      <MessageFormulaire etat={etat} />
      <BoutonEnvoi enCours="Enregistrement…">Enregistrer</BoutonEnvoi>
    </form>
  );
}
