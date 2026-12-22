import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormProfil } from "@/components/compte/FormProfil";
import { Card, ComingSoon, PageHeader, Section } from "@/components/ui";
import { seDeconnecter } from "@/lib/actions-compte";
import { appliItem } from "@/lib/navigation";
import { compteConnecte, nomPublic } from "@/lib/compte";

export const metadata: Metadata = { title: "Mon espace" };

async function Contenu({ searchParams }: { searchParams: PageProps<"/espace">["searchParams"] }) {
  // Le proxy redirige déjà les visiteurs non connectés ; double vérification ici.
  const compte = await compteConnecte();
  if (!compte) redirect("/connexion?suite=/espace");
  const { mdp } = await searchParams;

  return (
    <>
      <Section title={`Salut ${compte.prenom} !`}>
        {mdp === "ok" && (
          <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
            Ton mot de passe a bien été changé.
          </p>
        )}
        {compte.role === "admin" && (
          <Card className="mb-4">
            <p className="text-sm text-nuit">
              Tu es <strong>administrateur</strong>.{" "}
              <Link href="/admin" className="font-semibold text-teinte underline">
                Ouvrir l&apos;administration
              </Link>
            </p>
          </Card>
        )}
        <ComingSoon title="Mes participations aux défis">
          Tes défis envoyés et leur statut (en attente, validé, refusé) apparaîtront ici dès l&apos;ouverture des
          défis.
        </ComingSoon>
      </Section>

      <Section title="Mon profil">
        <Card>
          <p className="mb-4 text-sm text-slate-700">
            E-mail : <strong className="text-nuit">{compte.email}</strong>
            <br />
            Nom affiché dans le classement : <strong className="text-nuit">{nomPublic(compte)}</strong>
          </p>
          <FormProfil prenom={compte.prenom} nom={compte.nom} />
        </Card>
      </Section>

      <Section title="L'appli et les notifs">
        <Card>
          <p className="text-[15px] leading-snug">
            <Link href={appliItem.href} className="font-semibold text-teinte underline">
              Installer l&apos;appli ou régler mes notifs
            </Link>
          </p>
        </Card>
      </Section>

      <Section className="pb-10">
        <form action={seDeconnecter}>
          <button
            type="submit"
            className="w-full rounded-full border-2 border-nuit bg-white px-5 py-3 font-semibold text-nuit hover:bg-ciel"
          >
            Se déconnecter
          </button>
        </form>
      </Section>
    </>
  );
}

export default function Espace({ searchParams }: PageProps<"/espace">) {
  return (
    <>
      <PageHeader title="Mon espace" />
      <Suspense fallback={<p className="py-10 text-center text-sm">Chargement de ton espace…</p>}>
        <Contenu searchParams={searchParams} />
      </Suspense>
    </>
  );
}
