import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Epingle } from "@/components/Epingle";
import { Card, DemoBadge, DisabledButton, Section } from "@/components/ui";
import { goodies, menuDuJour, partenaires, programmeDuJour, type MomentRepas } from "@/data/demo";
import { NOM_BE_REAL, PAGE_BE_REAL } from "@/lib/be-real";
import { tombolaItem } from "@/lib/navigation";

const iconesRepas: Record<MomentRepas, ReactNode> = {
  "petit-dej": (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  midi: <path d="M7 2v8a2 2 0 0 0 4 0V2M9 10v12M17 2c-2 2-2 6 0 8v12" />,
  gouter: (
    <>
      <path d="M6 10h12l-1.5 11h-9z" />
      <path d="M8 10a4 4 0 0 1 8 0" />
    </>
  ),
};

const etapesTombola = [
  "Connecte-toi à ton compte.",
  "Clique sur « Participer à la tombola ».",
  "Confirme ton nom, ton prénom et ta spécialité.",
  "Télécharge ton ticket numéroté en PDF.",
];

export default function Accueil() {
  return (
    <>
      {/* Bandeau d'accueil */}
      <section className="border-b border-white/45 px-5 pt-8 pb-6">
        <div className="mx-auto flex max-w-md flex-col items-center gap-1.5 text-center">
          <Image
            src="/logo-bassifornia.png"
            alt="Logo BASSIFORNIA : un van dans une boussole"
            width={190}
            height={190}
            className="h-[190px] w-[190px] rounded-full border-[5px] border-white shadow-[0_10px_30px_rgba(11,42,60,0.25)]"
            priority
          />
          <h1 className="mt-3.5 text-5xl leading-none tracking-[2px] text-white [text-shadow:0_2px_0_rgba(11,42,60,0.35)]">
            BASSIFORNIA
          </h1>
          {/* Slogan à remplir. */}
          <p className="font-deco text-[30px] text-nuit">[Slogan]</p>
          <div className="mt-[18px] grid w-full grid-cols-2 gap-2.5">
            <Link
              href="/defis"
              className="flex min-h-12 items-center justify-center rounded-[14px] bg-nuit font-semibold text-white hover:bg-nuit-700"
            >
              Défis
            </Link>
            <Link
              href={tombolaItem.href}
              className="flex min-h-12 items-center justify-center rounded-[14px] bg-white font-semibold text-nuit hover:bg-ciel"
            >
              Tombola
            </Link>
            <Link
              href="/jeux"
              className="flex min-h-12 items-center justify-center rounded-[14px] bg-white font-semibold text-nuit hover:bg-ciel"
            >
              Jeux
            </Link>
            <Link
              href={PAGE_BE_REAL}
              className="flex min-h-12 items-center justify-center rounded-[14px] bg-nuit font-semibold text-white hover:bg-nuit-700"
            >
              {NOM_BE_REAL}
            </Link>
          </div>
        </div>
      </section>

      <Section title="Programme du jour" aside={<DemoBadge />} className="!pt-5">
        <ol className="ml-3 border-l-[3px] border-white">
          {programmeDuJour.map((ev, i) => (
            <li
              key={ev.heure + ev.titre}
              className={`relative pl-[26px] ${i === programmeDuJour.length - 1 ? "pb-1" : "pb-5"}`}
            >
              <Epingle active={ev.enCours} className="absolute top-0 -left-[12.5px]" />
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-[0.3px]">{ev.heure}</span>
                {ev.enCours && (
                  <span className="rounded bg-nuit px-1.5 py-0.5 text-[10px] font-bold text-white">EN COURS</span>
                )}
              </div>
              <p className="text-base font-semibold">{ev.titre}</p>
              {ev.lieu && <p className="text-[13px] text-nuit-700">{ev.lieu}</p>}
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Menu du jour" aside={<DemoBadge />}>
        <ul className="flex flex-col gap-2.5">
          {menuDuJour.map((r) => (
            <li key={r.moment} className="flex items-center gap-3.5 carte rounded-2xl px-4 py-3.5">
              <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-white/60">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#00708A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {iconesRepas[r.moment]}
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold tracking-[0.6px] text-teinte uppercase">{r.libelle}</p>
                <p className="font-semibold">{r.plat}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="tombola" title="La tombola">
        <p className="mb-4 font-medium">Tente ta chance en quelques clics.</p>
        <Card>
          <ol className="space-y-3">
            {etapesTombola.map((e, i) => (
              <li key={e} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-atoll-700 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <span className="pt-0.5">{e}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <DisabledButton>Participation bientôt ouverte</DisabledButton>
          </div>
        </Card>
      </Section>

      <Section title="Les goodies" aside={<DemoBadge />}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {goodies.map((g) => (
            <li key={g.nom} className="carte overflow-hidden rounded-2xl">
              <div className="flex h-[130px] items-center justify-center bg-white/50 text-xs font-semibold text-teinte">
                [Photo du produit]
              </div>
              <div className="px-3 py-2.5">
                <p className="font-semibold">{g.nom}</p>
                <p className="font-bold text-teinte">{g.prix ?? "[PRIX] €"}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center text-[13px] font-medium">Disponible au stand Bassifornia dans le hall</p>
      </Section>

      <Section title="Nos partenaires" aside={<DemoBadge />} className="pb-10">
        <ul className="flex flex-col gap-2.5">
          {partenaires.map((p) => (
            <li key={p.nom} className="flex items-start gap-3.5 carte rounded-2xl p-3.5">
              <div className="flex h-14 w-14 flex-none items-center justify-center rounded-xl bg-white/60 text-[10px] font-semibold text-[#4A5A66]">
                LOGO
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{p.nom}</p>
                <p className="text-[13px] text-nuit-700">{p.description}</p>
                {p.lien && (
                  <a href={p.lien.href} className="mt-1 inline-block text-[13px] font-semibold underline hover:text-teinte">
                    {p.lien.label}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
