import type { Metadata } from "next";
import { TeamFilter } from "@/components/TeamFilter";
import { Card, DemoBadge, PageHeader, Section } from "@/components/ui";
import { membres } from "@/data/demo";

export const metadata: Metadata = { title: "Présentation" };

export default function Presentation() {
  return (
    <>
      <PageHeader title="Présentation" intro="Qui sommes-nous ? Le mot du président et toute l'équipe, pôle par pôle." />
      <Section title="Le mot du président" aside={<DemoBadge />}>
        <Card className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <div className="h-28 w-28 shrink-0 rounded-full bg-atoll-100" aria-hidden="true" />
          <div>
            <p className="leading-relaxed text-slate-700">
              Ici viendra le mot du président. Le texte sera modifiable depuis l&apos;administration, sans toucher
              au code.
            </p>
            <p className="mt-3 font-deco text-2xl text-atoll-700">Le président</p>
          </div>
        </Card>
      </Section>
      <Section title="L'équipe" aside={<DemoBadge />}>
        <TeamFilter membres={membres} />
      </Section>
    </>
  );
}
