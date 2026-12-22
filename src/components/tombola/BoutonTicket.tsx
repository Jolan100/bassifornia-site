"use client";

import { useActionState } from "react";
import { BoutonEnvoi, MessageFormulaire } from "@/components/compte/champs";
import { prendreTicket } from "@/lib/actions-tombola";

export function BoutonTicket({ essai }: { essai: boolean }) {
  const [etat, action] = useActionState(prendreTicket, undefined);
  return (
    <form action={action} className="space-y-3">
      <MessageFormulaire etat={etat} />
      <BoutonEnvoi enCours="Un instant…">{essai ? "Prendre un ticket d'essai" : "Prendre mon ticket"}</BoutonEnvoi>
    </form>
  );
}
