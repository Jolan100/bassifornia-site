import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Connexion" };

export default function Connexion() {
  return (
    <>
      <PageHeader title="Connexion" intro="Ton espace pour participer aux défis et à la tombola." />
      <div className="mx-auto max-w-md px-4 py-8">
        <Card>
          <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Les comptes ne sont pas encore ouverts. Ce formulaire est un aperçu.
          </p>
          <form className="space-y-4">
            <fieldset disabled className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-atoll-900">
                  Adresse e-mail
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="mt-1 w-full rounded-xl border border-atoll-200 bg-white px-4 py-3 text-base disabled:bg-slate-50"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-atoll-900">
                  Mot de passe
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  className="mt-1 w-full rounded-xl border border-atoll-200 bg-white px-4 py-3 text-base disabled:bg-slate-50"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-atoll-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                Se connecter
              </button>
            </fieldset>
          </form>
          <p className="mt-4 text-center text-sm text-slate-600">
            Pas encore de compte ? L&apos;inscription ouvrira bientôt.
          </p>
        </Card>
      </div>
    </>
  );
}
