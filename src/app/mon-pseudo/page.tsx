import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormProfil } from "@/components/compte/FormProfil";
import { Card, PageHeader } from "@/components/ui";
import { compteConnecte } from "@/lib/compte";
import { destinationSure } from "@/lib/profil";

export const metadata: Metadata = { title: "Ton pseudo", robots: { index: false } };

async function Contenu({ searchParams }: { searchParams: PageProps<"/mon-pseudo">["searchParams"] }) {
  const { suite: brute } = await searchParams;
  const suite = destinationSure(typeof brute === "string" ? brute : undefined);
  const compte = await compteConnecte();
  if (!compte) redirect("/connexion");
  if (!compte.aCompleter) redirect(suite);
  return <FormProfil pseudo={compte.pseudo} specialite={compte.specialite} suite={suite} />;
}

/** Passage obligé des comptes qui n'ont pas encore de pseudo ou de spé. */
export default function MonPseudo({ searchParams }: PageProps<"/mon-pseudo">) {
  return (
    <>
      <PageHeader title="Ton pseudo" intro="Choisis ton pseudo et ta spé pour continuer." />
      <div className="mx-auto max-w-md px-4 py-8">
        <Card>
          <Suspense fallback={<p className="text-sm">Chargement…</p>}>
            <Contenu searchParams={searchParams} />
          </Suspense>
        </Card>
      </div>
    </>
  );
}
