import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { FormActivation, FormNotification } from "@/components/appli/FormNotification";
import { Card, ComingSoon, PageHeader, Section } from "@/components/ui";
import { compteConnecte } from "@/lib/compte";
import { creerClientServeur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Administration", robots: { index: false } };

async function Notifications() {
  const supabase = await creerClientServeur();
  if (!supabase) return null;
  const [cles, appareils] = await Promise.all([
    supabase.from("push_cles").select("id").maybeSingle(),
    supabase.from("push_appareils").select("endpoint", { count: "exact", head: true }),
  ]);
  if (cles.error || appareils.error) {
    return (
      <p className="text-[15px]">
        Les tables n&apos;existent pas encore : lance <strong>supabase/03_notifications.sql</strong> dans le SQL
        Editor de Supabase, puis recharge cette page.
      </p>
    );
  }
  return cles.data ? <FormNotification abonnes={appareils.count ?? 0} /> : <FormActivation />;
}

async function Contenu() {
  const compte = await compteConnecte();
  if (!compte) redirect("/connexion?suite=/admin");
  // Réservé au rôle admin (lu en base, jamais depuis le navigateur).
  if (compte.role !== "admin") notFound();

  return (
    <>
      <Section title="Envoyer une notif">
        <Card>
          <Notifications />
        </Card>
      </Section>
      <Section className="pb-10">
        <ComingSoon title="La suite arrive">
          Modération des défis, tombola, classement et contenus arriveront ici, étape par étape.
        </ComingSoon>
      </Section>
    </>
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
