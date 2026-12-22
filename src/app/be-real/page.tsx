import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Actualiser } from "@/components/be-real/Actualiser";
import { CartePhoto } from "@/components/be-real/CartePhoto";
import { Chrono } from "@/components/be-real/Chrono";
import { EnvoiPhoto } from "@/components/be-real/EnvoiPhoto";
import { Card, PageHeader, Section } from "@/components/ui";
import { NOM_BE_REAL, PAGE_BE_REAL, type EtatBeReal, type PhotoBeReal } from "@/lib/be-real";
import { compteConnecte } from "@/lib/compte";
import { appliItem } from "@/lib/navigation";
import { creerClientServeur } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: NOM_BE_REAL,
  description: "Une notif, 3 minutes, une photo et un selfie. Poste les tiens pour voir celles des autres.",
};

const LIEN = "font-semibold text-teinte underline";

async function Contenu() {
  const compte = await compteConnecte();
  const supabase = await creerClientServeur();
  if (!compte || !supabase) {
    return (
      <Section className="pb-10">
        <Card>
          <p className="text-[15px] leading-snug">
            <Link href={`/connexion?suite=${PAGE_BE_REAL}`} className={LIEN}>
              Connecte-toi
            </Link>{" "}
            pour participer.
          </p>
        </Card>
      </Section>
    );
  }

  const { data, error } = await supabase.rpc("be_real_etat").maybeSingle<EtatBeReal>();
  const admin = compte.role === "admin";
  if (error || !data) {
    return (
      <Section className="pb-10">
        <Card>
          <p className="font-titre text-2xl">{error ? "Ça arrive bientôt" : "Rien pour le moment"}</p>
          <p className="mt-1 mb-2 text-[15px] leading-snug">
            {error ? (
              `Le ${NOM_BE_REAL} n'est pas encore ouvert.`
            ) : (
              <>
                La notif peut tomber à tout moment.{" "}
                <Link href={appliItem.href} className={LIEN}>
                  Active les notifs
                </Link>{" "}
                pour ne pas la manquer.
              </>
            )}
          </p>
          <Actualiser />
        </Card>
      </Section>
    );
  }

  // La base refuse le fil à ceux qui n'ont pas posté : inutile de le demander.
  const aPoste = data.ma_photo !== null;
  const voitLeFil = admin || (aPoste && !data.ma_photo_retiree);
  const { data: fil } = voitLeFil
    ? await supabase.rpc("be_real_fil", { p_lancement: data.lancement_id })
    : { data: null };
  // Les photos signalées remontent en premier pour l'admin (toujours 0 pour les autres).
  const photos = ((fil ?? []) as PhotoBeReal[]).sort((a, b) => b.signalements - a.signalements);
  const reste = Math.ceil((Date.parse(data.limite_le) - Date.parse(data.maintenant)) / 1000);

  return (
    <>
      {data.essai && (
        <p className="mx-auto mt-5 w-fit rounded-full bg-nuit px-4 py-1.5 text-sm font-semibold text-white">
          Essai, visible seulement par les admins
        </p>
      )}
      {!aPoste && (
        <Section>
          <Card className="space-y-5">
            <Chrono reste={reste} />
            {data.nb_photos > 0 && !admin && (
              <p className="text-center text-[15px] font-semibold">
                {data.nb_photos === 1 ? "1 photo t'attend." : `${data.nb_photos} photos t'attendent.`} Poste la tienne
                pour les voir.
              </p>
            )}
            <EnvoiPhoto key={data.lancement_id} lancementId={data.lancement_id} />
          </Card>
        </Section>
      )}
      {data.ma_photo_retiree && (
        <Section>
          <Card>
            <p className="text-[15px]">
              Ta photo a été retirée par un admin. Tu pourras participer au prochain {NOM_BE_REAL}.
            </p>
          </Card>
        </Section>
      )}
      {voitLeFil ? (
        <Section title="Les photos" aside={<Actualiser />} className="pb-10">
          {photos.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {photos.map((p) => (
                <CartePhoto key={p.id} photo={p} admin={admin} />
              ))}
            </ul>
          ) : (
            <Card>
              <p className="text-[15px]">Personne n&apos;a encore posté.</p>
            </Card>
          )}
        </Section>
      ) : (
        <div className="py-6 text-center">
          <Actualiser />
        </div>
      )}
    </>
  );
}

export default function BeReal() {
  return (
    <>
      <PageHeader title={NOM_BE_REAL} accroche="Poste pour voir les autres" />
      <Suspense fallback={<p className="py-10 text-center text-sm">Chargement…</p>}>
        <Contenu />
      </Suspense>
    </>
  );
}
