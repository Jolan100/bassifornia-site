import type { Metadata } from "next";
import { Card, ComingSoon, PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Chanson et chorée" };

export default function Chanson() {
  return (
    <>
      <PageHeader title="Chanson et chorée" intro="Apprends la chanson et la chorée de la liste." />
      <div className="mx-auto grid max-w-6xl md:grid-cols-2">
        <Section title="Les paroles">
          <Card>
            <p className="text-lg leading-relaxed text-slate-700">
              Les paroles de la chanson s&apos;afficheront ici.
            </p>
          </Card>
        </Section>
        <Section title="Écouter et danser">
          <div className="space-y-4">
            <ComingSoon title="Audio à venir">Bientôt dispo</ComingSoon>
            <ComingSoon title="Vidéo à venir">La vidéo de la chorée.</ComingSoon>
          </div>
        </Section>
      </div>
    </>
  );
}
