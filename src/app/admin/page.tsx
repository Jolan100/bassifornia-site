import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ComingSoon, PageHeader, Section } from "@/components/ui";
import { compteConnecte } from "@/lib/compte";

export const metadata: Metadata = { title: "Administration", robots: { index: false } };

async function Contenu() {
  const compte = await compteConnecte();
  if (!compte) redirect("/connexion?suite=/admin");
  // Réservé au rôle admin (lu en base, jamais depuis le navigateur).
  if (compte.role !== "admin") notFound();

  return (
    <Section>
      <ComingSoon title="Tableau de bord à venir">
        Modération des défis, tombola, classement et contenus arriveront ici, étape par étape.
      </ComingSoon>
    </Section>
  );
}

export default function Admin() {
  return (
    <>
      <PageHeader title="Administration" />
      <Suspense fallback={<p className="py-10 text-center text-sm">Chargement…</p>}>
        <Contenu />
      </Suspense>
    </>
  );
}
