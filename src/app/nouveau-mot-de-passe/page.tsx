import type { Metadata } from "next";
import { FormNouveauMotDePasse } from "@/components/compte/FormMotDePasse";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default function NouveauMotDePasse() {
  return (
    <>
      <PageHeader title="Nouveau mot de passe" />
      <div className="mx-auto max-w-md px-4 py-8">
        <Card>
          <FormNouveauMotDePasse />
        </Card>
      </div>
    </>
  );
}
