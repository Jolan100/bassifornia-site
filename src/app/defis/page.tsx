import type { Metadata } from "next";
import { ChallengeTabs } from "@/components/ChallengeTabs";
import { ClassementSpes } from "@/components/ClassementSpes";
import { ComingSoon, DemoBadge, PageHeader, Section } from "@/components/ui";
import { categoriesDefis, classementSpesDemo, defis } from "@/data/demo";

export const metadata: Metadata = { title: "Défis" };

export default function Defis() {
  return (
    <>
      <PageHeader
        title="Défis"
        intro="Relève les défis, envoie ta photo ou ta vidéo, et grimpe au classement."
      />
      <Section title="Classement général">
        <ComingSoon title="Classement à venir">
          Calculé automatiquement dès qu&apos;on aura validé.
        </ComingSoon>
      </Section>
      <Section title="Classement par spé" aside={<DemoBadge />}>
        <ClassementSpes lignes={classementSpesDemo} />
      </Section>
      <Section title="Les défis" aside={<DemoBadge />}>
        <ChallengeTabs categories={categoriesDefis} defis={defis} />
      </Section>
    </>
  );
}
