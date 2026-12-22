"use client";

import { startTransition, useActionState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { EtatFormulaire } from "@/lib/actions-compte";
import { PSEUDO_AIDE, PSEUDO_MAX, specialites } from "@/lib/profil";

const SAISIE =
  "mt-1 w-full rounded-xl border border-atoll-200 bg-white px-4 py-3 text-base text-nuit outline-none focus:border-atoll focus:ring-2 focus:ring-atoll/30";

export function Champ({
  label,
  aide,
  ...props
}: { label: string; aide?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={props.id} className="block text-sm font-semibold text-nuit">
        {label}
      </label>
      <input
        {...props}
        name={props.name ?? props.id}
        className={SAISIE}
      />
      {aide && <p className="mt-1 text-xs text-slate-600">{aide}</p>}
    </div>
  );
}

/** Pseudo et spécialité, communs à l'inscription et au profil. */
export function ChampsProfil({ pseudo = "", specialite = "" }: { pseudo?: string; specialite?: string }) {
  return (
    <>
      <Champ
        id="pseudo"
        label="Pseudo"
        autoComplete="nickname"
        defaultValue={pseudo}
        minLength={2}
        maxLength={PSEUDO_MAX}
        required
        aide={PSEUDO_AIDE}
      />
      <div>
        <label htmlFor="specialite" className="block text-sm font-semibold text-nuit">
          Spécialité
        </label>
        <select id="specialite" name="specialite" defaultValue={specialite} required className={SAISIE}>
          <option value="" disabled>
            Choisis ta spé
          </option>
          {specialites.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
    </>
  );
}

/**
 * Comme useActionState, mais garde ce qui est tapé après une erreur (« pseudo déjà pris »).
 * React vide le formulaire quand on passe seulement par `action`.
 */
export function useFormulaire(action: (etat: EtatFormulaire, formData: FormData) => Promise<EtatFormulaire>) {
  const [etat, envoyer, enCours] = useActionState(action, undefined);
  const form = {
    action: envoyer,
    onSubmit(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      startTransition(() => envoyer(formData));
    },
  };
  return { etat, form, enCours };
}

export function BoutonEnvoi({
  children,
  enCours,
  attente = false,
}: {
  children: ReactNode;
  enCours: string;
  /** À passer avec useFormulaire, que useFormStatus ne voit pas. */
  attente?: boolean;
}) {
  const statut = useFormStatus();
  const pending = statut.pending || attente;
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-full bg-nuit px-5 py-3 font-semibold text-white transition-colors hover:bg-nuit-700 disabled:cursor-wait disabled:opacity-70"
    >
      {pending ? enCours : children}
    </button>
  );
}

export function MessageFormulaire({ etat }: { etat: EtatFormulaire }) {
  if (etat?.erreur) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
        {etat.erreur}
      </p>
    );
  }
  if (etat?.succes) {
    return (
      <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
        {etat.succes}
      </p>
    );
  }
  return null;
}
