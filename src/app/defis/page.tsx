import type { Metadata } from "next";
import { ChallengeTabs } from "@/components/ChallengeTabs";
import { ComingSoon, DemoBadge, PageHeader, Section } from "@/components/ui";
import { categoriesDefis, defis } from "@/data/demo";

export const metadata: Metadata = { title: "Défis" };

export default function Defis() {
  return (
    <>
      <PageHeader
        title="Défis"
        intro="Relève les défis, envoie ta photo ou ta vidéo, et grimpe au classement. Une participation par défi."
      />
      <Section title="Les défis" aside={<DemoBadge />}>
        <ChallengeTabs categories={categoriesDefis} defis={defis} />
      </Section>
      <Section title="Classement général">
        <ComingSoon title="Classement à venir">
          Le classement sera calculé automatiquement à partir des participations validées. Les règles de points
          restent à définir.
        </ComingSoon>
      </Section>
    </>
  );
}
