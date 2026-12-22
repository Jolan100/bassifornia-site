import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { LancerBeReal } from "@/components/be-real/LancerBeReal";
import { FormActivation, FormNotification } from "@/components/appli/FormNotification";
import { FormRemplacerPseudo } from "@/components/compte/FormRemplacerPseudo";
import { ParticipantsTombola } from "@/components/tombola/ParticipantsTombola";
import { Card, ComingSoon, PageHeader, Section } from "@/components/ui";
import { duree, NOM_BE_REAL, PAGE_BE_REAL, type EtatBeReal, type PhotoBeReal } from "@/lib/be-real";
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

async function BeReal() {
  const supabase = await creerClientServeur();
  if (!supabase) return null;
  const [etat, termines] = await Promise.all([
    supabase.rpc("be_real_etat").maybeSingle<EtatBeReal>(),
    supabase
      .from("be_real_lancements")
      .select("id", { count: "exact", head: true })
      .lt("fin_le", new Date().toISOString()),
  ]);
  if (etat.error || termines.error) {
    return (
      <p className="text-[15px]">
        Les tables n&apos;existent pas encore : lance <strong>supabase/04_be_real.sql</strong> dans le SQL Editor de
        Supabase, puis recharge cette page.
      </p>
    );
  }

  const e = etat.data;
  const { data: fil } = e ? await supabase.rpc("be_real_fil", { p_lancement: e.lancement_id }) : { data: null };
  const signalees = ((fil ?? []) as PhotoBeReal[]).filter((p) => p.signalements > 0).length;
  const depuis = e && duree(Math.floor((Date.parse(e.maintenant) - Date.parse(e.lance_le)) / 1000));
  return (
    <div className="space-y-4">
      <p className="text-[15px]">
        {e ? (
          <>
            {e.essai ? "Essai" : "En cours"}, lancé il y a {depuis} : <strong>{e.nb_photos} photo(s)</strong>
            {signalees > 0 && <strong className="text-red-800">, {signalees} signalée(s)</strong>}.{" "}
            <Link href={PAGE_BE_REAL} className="font-semibold text-teinte underline">
              Voir et modérer
            </Link>
          </>
        ) : (
          "Rien en cours."
        )}
      </p>
      <LancerBeReal dernier={e && !e.essai ? depuis : null} menage={(termines.count ?? 0) > 0} />
    </div>
  );
}

async function Contenu() {
  const compte = await compteConnecte();
  if (!compte) redirect("/connexion?suite=/admin");
  // Réservé au rôle admin (lu en base, jamais depuis le navigateur).
  if (compte.role !== "admin") notFound();

  return (
    <>
      <Section title={NOM_BE_REAL}>
        <Card>
          <BeReal />
        </Card>
      </Section>
      <Section title="Envoyer une notif">
        <Card>
          <Notifications />
        </Card>
      </Section>
      <Section title="Tombola">
        <Card>
          <ParticipantsTombola />
        </Card>
      </Section>
      <Section title="Changer un pseudo">
        <Card>
          <FormRemplacerPseudo />
        </Card>
      </Section>
      <Section className="pb-10">
        <ComingSoon title="La suite arrive">
          Modération des défis, classement et contenus arriveront ici, étape par étape.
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
