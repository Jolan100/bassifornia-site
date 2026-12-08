import type { Metadata } from "next";
import { JeuxTruite } from "@/components/jeux/JeuxTruite";
import { PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Jeux" };

export default function Jeux() {
  return (
    <>
      <PageHeader title="Jeux" accroche="Les jeux de la truite" intro="Deux mini-jeux, un classement du jour qui rapporte des points, et un classement général." />
      <Section>
        <JeuxTruite />
      </Section>
    </>
  );
}
