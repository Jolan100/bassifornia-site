import type { Metadata } from "next";
import { ComingSoon, PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Fil bleu" };

export default function FilBleu() {
  return (
    <>
      <PageHeader title="Fil bleu" />
      <Section>
        <ComingSoon title="Le fil bleu arrive bientôt">
          Restez branché, la com anim va cook un truc
        </ComingSoon>
      </Section>
    </>
  );
}
