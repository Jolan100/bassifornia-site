import type { Metadata } from "next";
import Link from "next/link";
import { FormInscription } from "@/components/compte/FormInscription";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Inscription" };

export default function Inscription() {
  return (
    <>
      <PageHeader title="Inscription" intro="N'importe quelle adresse e-mail fait l'affaire." />
      <div className="mx-auto max-w-md px-4 py-8">
        <Card>
          <FormInscription />
          <p className="mt-6 border-t border-atoll-100 pt-4 text-center text-sm text-slate-700">
            Déjà un compte ?{" "}
            <Link href="/connexion" className="font-semibold text-teinte underline">
              Connecte-toi
            </Link>
          </p>
        </Card>
      </div>
    </>
  );
}
