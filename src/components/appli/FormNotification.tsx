"use client";

import { startTransition, useActionState, type SyntheticEvent } from "react";
import { MessageFormulaire } from "@/components/compte/champs";
import { activerNotifs, envoyerNotification } from "@/lib/actions-notifs";
import { pagesNotif } from "@/lib/navigation";

const CHAMP =
  "mt-1 w-full rounded-xl border border-atoll-200 bg-white px-4 py-3 text-base text-nuit outline-none focus:border-atoll focus:ring-2 focus:ring-atoll/30";
const LIBELLE = "block text-sm font-semibold text-nuit";

function Boutons({ abonnes, enCours }: { abonnes: number; enCours: boolean }) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row">
      <button
        type="submit"
        name="cible"
        value="moi"
        disabled={enCours}
        className="flex-1 rounded-full border-2 border-nuit bg-white px-5 py-3 font-semibold text-nuit hover:bg-ciel disabled:opacity-70"
      >
        M&apos;envoyer un test
      </button>
      <button
        type="submit"
        name="cible"
        value="tous"
        disabled={enCours || abonnes === 0}
        onClick={(e) => {
          if (!window.confirm(`Envoyer cette notification à ${abonnes} appareil(s) ?`)) e.preventDefault();
        }}
        className="flex-1 rounded-full bg-nuit px-5 py-3 font-semibold text-white hover:bg-nuit-700 disabled:opacity-70"
      >
        {enCours ? "Envoi…" : "Envoyer à tous"}
      </button>
    </div>
  );
}

/** `abonnes` : nombre d'appareils qui recevront la notification. */
export function FormNotification({ abonnes }: { abonnes: number }) {
  const [etat, action, enCours] = useActionState(envoyerNotification, undefined);

  // onSubmit plutôt que <form action> : React viderait les champs après l'envoi,
  // alors qu'on veut pouvoir envoyer à tous le texte qu'on vient de tester.
  function envoyer(e: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget, e.nativeEvent.submitter);
    startTransition(() => action(donnees));
  }

  return (
    <form onSubmit={envoyer} className="space-y-4">
      <p className="text-sm">
        Appareils abonnés : <strong>{abonnes}</strong>
      </p>
      <div>
        <label htmlFor="titre" className={LIBELLE}>
          Titre
        </label>
        <input id="titre" name="titre" maxLength={50} required className={CHAMP} />
      </div>
      <div>
        <label htmlFor="message" className={LIBELLE}>
          Message
        </label>
        <textarea id="message" name="message" maxLength={150} rows={3} required className={CHAMP} />
      </div>
      <div>
        <label htmlFor="lien" className={LIBELLE}>
          Page ouverte quand on touche la notif
        </label>
        <select id="lien" name="lien" className={CHAMP}>
          {pagesNotif.map((p) => (
            <option key={p.href} value={p.href}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
      <MessageFormulaire etat={etat} />
      <Boutons abonnes={abonnes} enCours={enCours} />
    </form>
  );
}

/** Affiché une seule fois, avant la création des clés. */
export function FormActivation() {
  const [etat, action, enCours] = useActionState(activerNotifs, undefined);
  return (
    <form action={action} className="space-y-4">
      <p className="text-[15px]">Dernière étape : crée les clés qui signent les notifications (une seule fois).</p>
      <MessageFormulaire etat={etat} />
      <button
        type="submit"
        disabled={enCours}
        className="w-full rounded-full bg-nuit px-5 py-3 font-semibold text-white hover:bg-nuit-700 disabled:opacity-70"
      >
        {enCours ? "Un instant…" : "Activer les notifications"}
      </button>
    </form>
  );
}
