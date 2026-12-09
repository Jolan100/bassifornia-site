import type { Metadata } from "next";
import { JeuxTruite } from "@/components/jeux/JeuxTruite";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Jeux" };

export default function Jeux() {
  return (
    <>
      <PageHeader title="Jeux" accroche="La truite et le van" intro="Deux mini-jeux. Chaque jour, l'un des deux est le jeu du jour : son classement rapporte des points de campagne." />
      <Section>
        <JeuxTruite />
      </Section>
    </>
  );
}
