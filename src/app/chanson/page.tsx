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
              Les paroles de la chanson s&apos;afficheront ici, en grand pour rester lisibles sur téléphone.
            </p>
          </Card>
        </Section>
        <Section title="Écouter et danser">
          <div className="space-y-4">
            <ComingSoon title="Audio à venir">Le lecteur audio apparaîtra dès que la chanson sera prête.</ComingSoon>
            <ComingSoon title="Vidéo à venir">La vidéo de la chorée sera ajoutée ici.</ComingSoon>
          </div>
        </Section>
      </div>
    </>
  );
}
