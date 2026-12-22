import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormConnexion } from "@/components/compte/FormConnexion";
import { Card, PageHeader } from "@/components/ui";
import { compteConnecte } from "@/lib/compte";
import { destinationSure } from "@/lib/profil";

export const metadata: Metadata = { title: "Connexion" };

const MESSAGES: Record<string, { texte: string; ok: boolean }> = {
  confirme: { texte: "Ton adresse e-mail est confirmée : tu peux te connecter.", ok: true },
  "lien-invalide": {
    texte: "Ce lien n'est plus valide (expiré ou déjà utilisé). Essaie de te connecter, ou refais une demande.",
    ok: false,
  },
  "lien-autre-navigateur": {
    texte:
      "Ce lien doit être ouvert dans le même navigateur que celui où tu as fait la demande. Refais une demande de nouveau mot de passe.",
    ok: false,
  },
};

async function Contenu({ searchParams }: { searchParams: PageProps<"/connexion">["searchParams"] }) {
  const params = await searchParams;
  const suite = typeof params.suite === "string" ? params.suite : undefined;
  if (await compteConnecte()) redirect(destinationSure(suite));

  const message = typeof params.message === "string" ? MESSAGES[params.message] : undefined;
  return (
    <>
      {message && (
        <p
          role="status"
          className={`mb-4 rounded-xl p-3 text-sm ${message.ok ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}
        >
          {message.texte}
        </p>
      )}
      <FormConnexion suite={suite} />
    </>
  );
}

export default function Connexion({ searchParams }: PageProps<"/connexion">) {
  return (
    <>
      <PageHeader title="Connexion" intro="Ton espace pour participer aux défis et à la tombola." />
      <div className="mx-auto max-w-md px-4 py-8">
        <Card>
          <Suspense fallback={<p className="text-sm text-slate-600">Chargement…</p>}>
            <Contenu searchParams={searchParams} />
          </Suspense>
          <p className="mt-6 border-t border-atoll-100 pt-4 text-center text-sm text-slate-700">
            Pas encore de compte ?{" "}
            <Link href="/inscription" className="font-semibold text-teinte underline">
              Crée-le en 1 minute
            </Link>
          </p>
        </Card>
      </div>
    </>
  );
}
