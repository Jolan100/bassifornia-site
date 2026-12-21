import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BoutonNotifs } from "@/components/appli/BoutonNotifs";
import { GuideInstallation } from "@/components/appli/GuideInstallation";
import { Card, PageHeader, Section } from "@/components/ui";
import { compteConnecte } from "@/lib/compte";
import { creerClientServeur } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "L'appli",
  description: "Installe BASSIFORNIA sur ton téléphone et active les notifications.",
};

async function Notifs() {
  const compte = await compteConnecte();
  if (!compte) {
    return (
      <p className="text-[15px] leading-snug">
        <Link href="/connexion?suite=/application" className="font-semibold text-teinte underline">
          Connecte-toi
        </Link>{" "}
        pour activer les notifs.
      </p>
    );
  }

  const supabase = await creerClientServeur();
  const { data: cle } = (await supabase?.rpc("cle_push_publique")) ?? { data: null };
  // Tant que l'admin n'a pas activé les notifications (voir supabase/README.md).
  if (typeof cle !== "string") return <p className="text-[15px]">Les notifs arrivent bientôt.</p>;
  return <BoutonNotifs clePublique={cle} />;
}

export default function Application() {
  return (
    <>
      <PageHeader title="L'appli" accroche="Bassifornia dans ta poche" />
      <Section title="L'installer">
        <GuideInstallation />
      </Section>
      <Section title="Les notifs" className="pb-10">
        <Card>
          <Suspense fallback={<p className="text-[15px]">Vérification…</p>}>
            <Notifs />
          </Suspense>
        </Card>
      </Section>
    </>
  );
}
