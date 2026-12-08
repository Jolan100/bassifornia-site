import type { Metadata } from "next";
import { ComingSoon, PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Fil rouge" };

export default function FilRouge() {
  return (
    <>
      <PageHeader title="Fil rouge" />
      <Section>
        <ComingSoon title="Le fil rouge arrive bientôt">
          Restez branché, la com anim va cook un truc
        </ComingSoon>
      </Section>
    </>
  );
}
