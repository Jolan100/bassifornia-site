"use client";

import { sInscrire } from "@/lib/actions-compte";
import { DOMAINE_EMAIL } from "@/lib/profil";
import { BoutonEnvoi, Champ, ChampsProfil, MessageFormulaire, useFormulaire } from "./champs";

export function FormInscription() {
  const { etat, form, enCours } = useFormulaire(sInscrire);

  if (etat?.succes) return <MessageFormulaire etat={etat} />;

  return (
    <form {...form} className="space-y-4">
      <ChampsProfil />
      <Champ
        id="email"
        label="Adresse e-mail INSA"
        type="email"
        autoComplete="email"
        placeholder={`prenom.nom@${DOMAINE_EMAIL}`}
        required
      />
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
          J&apos;accepte que BASSIFORNIA utilise mon e-mail, mon pseudo et ma spécialité pour les activités de la
          campagne (défis, jeux, Be Real, tombola). Seuls mon pseudo et ma spécialité pourront être vus par les
          autres. Mes données seront supprimées un mois après la campagne.
        </span>
      </label>
      <MessageFormulaire etat={etat} />
      <BoutonEnvoi enCours="Création du compte…" attente={enCours}>Créer mon compte</BoutonEnvoi>
    </form>
  );
}
