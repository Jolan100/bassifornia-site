import type { Metadata } from "next";
import { ComingSoon, PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Fil rouge" };

export default function FilRouge() {
  return (
    <>
      <PageHeader title="Fil rouge" />
      <Section>
        <ComingSoon title="Le fil rouge arrive bientôt">
          Reste connecté : les infos et les consignes seront dévoilées ici pendant la campagne.
        </ComingSoon>
      </Section>
    </>
  );
}
