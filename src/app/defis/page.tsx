import type { Metadata } from "next";
import { ChallengeTabs } from "@/components/ChallengeTabs";
import { ClassementSpes } from "@/components/ClassementSpes";
import { ClassementsDefis } from "@/components/ClassementsDefis";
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
      <Section title="Classement">
        <ClassementsDefis
          general={
            <ComingSoon title="Classement à venir">
              Calculé automatiquement dès qu&apos;on aura validé.
            </ComingSoon>
          }
          spes={<ClassementSpes lignes={classementSpesDemo} />}
        />
      </Section>
      <Section title="Les défis" aside={<DemoBadge />}>
        <ChallengeTabs categories={categoriesDefis} defis={defis} />
      </Section>
    </>
  );
}
