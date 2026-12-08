"use client";

import Link from "next/link";
import { useActionState } from "react";
import { seConnecter } from "@/lib/actions-compte";
import { BoutonEnvoi, Champ, MessageFormulaire } from "./champs";

export function FormConnexion({ suite }: { suite?: string }) {
  const [etat, action] = useActionState(seConnecter, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="suite" value={suite ?? ""} />
      <Champ id="email" label="Adresse e-mail" type="email" autoComplete="email" required />
      <Champ id="password" label="Mot de passe" type="password" autoComplete="current-password" required />
      <MessageFormulaire etat={etat} />
      <BoutonEnvoi enCours="Connexion…">Se connecter</BoutonEnvoi>
      <p className="text-center text-sm">
        <Link href="/mot-de-passe-oublie" className="font-semibold text-teinte underline">
          Mot de passe oublié ?
        </Link>
      </p>
    </form>
  );
}
