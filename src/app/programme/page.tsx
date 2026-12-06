import type { Metadata } from "next";
import { Card, DisabledButton, PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Programme" };

const documents = [
  { titre: "Programme concis", description: "L'essentiel de nos propositions en quelques pages." },
  { titre: "Programme complet", description: "Toutes nos propositions dans le détail." },
  { titre: "Bilan prévisionnel de mandat", description: "Notre budget et nos prévisions pour l'année." },
];

export default function Programme() {
  return (
    <>
      <PageHeader title="Programme" intro="Télécharge nos documents de campagne en PDF." />
      <Section>
        <ul className="grid gap-4 sm:grid-cols-3">
          {documents.map((doc) => (
            <li key={doc.titre}>
              <Card className="flex h-full flex-col">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-atoll-50 text-xs font-bold text-atoll-700">
                  PDF
                </div>
                <h2 className="text-xl text-atoll-900">{doc.titre}</h2>
                <p className="mt-1 flex-1 text-sm text-slate-600">{doc.description}</p>
                <div className="mt-4">
                  {/* Le lien de téléchargement sera branché sur le stockage des PDF. */}
                  <DisabledButton>Bientôt disponible</DisabledButton>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
