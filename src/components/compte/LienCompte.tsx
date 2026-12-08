import Link from "next/link";
import { Suspense } from "react";
import { compteConnecte } from "@/lib/compte";
import { loginItem } from "@/lib/navigation";

const STYLES = {
  bureau:
    "ml-2 rounded-full bg-nuit px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-nuit-700",
  mobile: "block rounded-xl bg-nuit px-3 py-3 text-center text-base font-semibold text-white hover:bg-nuit-700",
};

type Variante = keyof typeof STYLES;

function Lien({ variante, href, label }: { variante: Variante; href: string; label: string }) {
  return (
    <Link href={href} className={STYLES[variante]}>
      {label}
    </Link>
  );
}

async function LienSelonSession({ variante }: { variante: Variante }) {
  const compte = await compteConnecte();
  return compte ? (
    <Lien variante={variante} href="/espace" label="Mon espace" />
  ) : (
    <Lien variante={variante} href={loginItem.href} label={loginItem.label} />
  );
}

/** Bouton « Connexion » ou « Mon espace » selon que l'étudiant est connecté. */
export function LienCompte({ variante }: { variante: Variante }) {
  return (
    <Suspense fallback={<Lien variante={variante} href={loginItem.href} label={loginItem.label} />}>
      <LienSelonSession variante={variante} />
    </Suspense>
  );
}
