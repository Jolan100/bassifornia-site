"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { EtatFormulaire } from "@/lib/actions-compte";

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
        className="mt-1 w-full rounded-xl border border-atoll-200 bg-white px-4 py-3 text-base text-nuit outline-none focus:border-atoll focus:ring-2 focus:ring-atoll/30"
      />
      {aide && <p className="mt-1 text-xs text-slate-600">{aide}</p>}
    </div>
  );
}

export function BoutonEnvoi({ children, enCours }: { children: ReactNode; enCours: string }) {
  const { pending } = useFormStatus();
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
