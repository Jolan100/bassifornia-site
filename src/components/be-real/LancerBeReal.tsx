"use client";

import { useActionState, useEffect } from "react";
import { MessageFormulaire } from "@/components/compte/champs";
import { faireLeMenage, lancerBeReal } from "@/lib/actions-be-real";
import { NOM_BE_REAL } from "@/lib/be-real";

/**
 * `dernier` : depuis combien de temps le Be Real en cours est lancé, s'il y en a un.
 * `menage` : des lancements terminés ont encore des photos à effacer.
 */
export function LancerBeReal({ dernier, menage }: { dernier: string | null; menage: boolean }) {
  const [etat, action, enCours] = useActionState(lancerBeReal, undefined);

  useEffect(() => {
    if (menage) faireLeMenage().catch(() => {});
  }, [menage]);

  return (
    <form action={action} className="space-y-4">
      <MessageFormulaire etat={etat} />
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          type="submit"
          name="cible"
          value="moi"
          disabled={enCours}
          className="flex-1 rounded-full border-2 border-nuit bg-white px-5 py-3 font-semibold text-nuit hover:bg-ciel disabled:opacity-70"
        >
          Faire un essai
        </button>
        <button
          type="submit"
          name="cible"
          value="tous"
          disabled={enCours}
          onClick={(e) => {
            const avant = dernier
              ? `Un ${NOM_BE_REAL} est déjà en cours, lancé il y a ${dernier}. Le nouveau le remplacera. `
              : "";
            if (!window.confirm(`${avant}Lancer le ${NOM_BE_REAL} et prévenir tout le monde maintenant ?`)) {
              e.preventDefault();
            }
          }}
          className="flex-1 rounded-full bg-nuit px-5 py-3 font-semibold text-white hover:bg-nuit-700 disabled:opacity-70"
        >
          {enCours ? "Lancement…" : "Lancer pour tous"}
        </button>
      </div>
      <p className="text-sm">L&apos;essai dure 15 min. Seuls les admins le voient, et toi seul reçois la notif.</p>
    </form>
  );
}
