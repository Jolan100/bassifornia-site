import type { Metadata } from "next";
import { TeamFilter } from "@/components/TeamFilter";
import { Card, DisabledButton, PageHeader, Section } from "@/components/ui";
import { membres, poles } from "@/data/equipe";

export const metadata: Metadata = { title: "Programme et équipe" };

const documents = [
  { titre: "Programme concis", description: "L'essentiel de nos propositions en quelques pages." },
  { titre: "Programme complet", description: "Toutes nos propositions dans le détail." },
  { titre: "Bilan prévisionnel de mandat", description: "Notre budget et nos prévisions pour l'année." },
];

export default function Programme() {
  return (
    <>
      <PageHeader
        title="Programme et équipe"
        accroche="Qui sommes-nous ?"
        intro={`Découvre nos programmes, le mot de la présidente et nos ${membres.length} membres`}
      />

      <Section id="programmes" title="Nos programmes" className="!pt-6">
        <p className="mb-4 font-medium">Télécharge nos documents de campagne en PDF.</p>
        <ul className="grid gap-4 sm:grid-cols-3">
          {documents.map((doc) => (
            <li key={doc.titre}>
              <Card className="flex h-full flex-col">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-atoll-50 text-xs font-bold text-atoll-700">
                  PDF
                </div>
                <h3 className="text-xl text-atoll-900">{doc.titre}</h3>
                <p className="mt-1 flex-1 text-sm text-slate-600">{doc.description}</p>
                <div className="mt-4">
                  {/* Le lien de téléchargement sera branché sur le stockage des PDF. */}
                  <DisabledButton>Bientôt disponible</DisabledButton>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="presidente" title="Le mot de la présidente" className="pt-8">
        <div className="flex flex-col gap-3.5 carte rounded-[20px] p-5">
          <div className="flex items-center gap-3.5">
            {/* Photo de la présidente à ajouter. */}
            <div className="flex h-[84px] w-[84px] flex-none items-center justify-center rounded-full border-[3px] border-atoll bg-white/60 text-[11px] font-semibold text-teinte">
              [Photo]
            </div>
            <div>
              <p className="text-[17px] font-bold">Esther Pegoud-Volf</p>
              <p className="text-[13px] font-semibold text-teinte">Crashwalk - Présidente</p>
            </div>
          </div>
          <svg width="34" height="26" viewBox="0 0 34 26" aria-hidden="true">
            <path
              d="M0 26V15C0 6 5 1 14 0v5c-5 1-7 4-7 9h7v12zm20 0V15c0-9 5-14 14-15v5c-5 1-7 4-7 9h7v12z"
              fill="#00B1D2"
            />
          </svg>
          <p className="leading-relaxed">
            On est les plus investis !!!
          </p>
          <p className="text-right font-deco text-[26px] text-teinte">Esther</p>
        </div>
      </Section>

      <Section id="equipe" title="L'équipe" className="pt-8 pb-10">
        <TeamFilter poles={poles} membres={membres} />
      </Section>
    </>
  );
}
