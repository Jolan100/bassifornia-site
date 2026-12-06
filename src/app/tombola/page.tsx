import type { Metadata } from "next";
import { Card, DisabledButton, PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Tombola" };

const etapes = [
  "Connecte-toi à ton compte.",
  "Clique sur « Participer à la tombola ».",
  "Confirme ton nom, ton prénom et ta spécialité.",
  "Télécharge ton ticket numéroté en PDF.",
];

export default function Tombola() {
  return (
    <>
      <PageHeader title="Tombola" intro="Tente ta chance en quelques clics." />
      <Section title="Comment participer ?">
        <Card>
          <ol className="space-y-3">
            {etapes.map((e, i) => (
              <li key={e} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-atoll-700 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <span className="pt-0.5">{e}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <DisabledButton>Participation bientôt ouverte</DisabledButton>
          </div>
        </Card>
      </Section>
    </>
  );
}
