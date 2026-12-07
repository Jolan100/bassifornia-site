import type { Metadata } from "next";
import { TeamFilter } from "@/components/TeamFilter";
import { PageHeader, Section } from "@/components/ui";
import { membres, poles } from "@/data/equipe";

export const metadata: Metadata = { title: "Présentation" };

export default function Presentation() {
  return (
    <>
      <PageHeader
        title="Présentation"
        accroche="Qui sommes-nous ?"
        intro="Le mot de la présidente, et nos 42 membres organisés en 14 pôles"
      />

      <Section title="Le mot de la présidente" className="!pt-6">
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
            Salut à toutes et à tous ! Cette année, on vous embarque pour un road trip de folie à travers la
            Californie, sans quitter l&apos;INSA.
          </p>
          <p className="text-right font-deco text-[26px] text-teinte">Esther</p>
        </div>
      </Section>

      <Section title="L'équipe" className="pt-8 pb-10">
        <TeamFilter poles={poles} membres={membres} />
      </Section>
    </>
  );
}
