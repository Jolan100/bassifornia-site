import type { Metadata } from "next";
import { JeuxTruite } from "@/components/jeux/JeuxTruite";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Jeux" };

export default function Jeux() {
  return (
    <>
      <PageHeader title="Jeux" accroche="Flappy Truite" intro="Le classement se réinitialise chaque jour et rapporte des points de campagne." />
      <Section>
        <JeuxTruite />
      </Section>
    </>
  );
}
