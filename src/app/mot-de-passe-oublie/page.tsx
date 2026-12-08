import type { Metadata } from "next";
import Link from "next/link";
import { FormMotDePasseOublie } from "@/components/compte/FormMotDePasse";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function MotDePasseOublie() {
  return (
    <>
      <PageHeader title="Mot de passe oublié" intro="On t'envoie un lien pour en choisir un nouveau." />
      <div className="mx-auto max-w-md px-4 py-8">
        <Card>
          <FormMotDePasseOublie />
          <p className="mt-6 text-center text-sm">
            <Link href="/connexion" className="font-semibold text-teinte underline">
              Retour à la connexion
            </Link>
          </p>
        </Card>
      </div>
    </>
  );
}
