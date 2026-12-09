import type { Metadata } from "next";
import { JeuxTruite } from "@/components/jeux/JeuxTruite";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Jeux" };

export default function Jeux() {
  return (
    <>
      <PageHeader title="Jeux" accroche="La truite et le van" intro="Deux mini-jeux, le Flappy truite et Van tower. Le classement se réinitialise chaque jour rapporte des points de campagne." />
      <Section>
        <JeuxTruite />
      </Section>
    </>
  );
}
