import Link from "next/link";
import { DisabledButton } from "@/components/ui";
import { compteConnecte, pageMonPseudo } from "@/lib/compte";
import { tombolaItem } from "@/lib/navigation";
import { creerClientServeur } from "@/lib/supabase/server";
import { aujourdhui, jourEnClair, numeroTicket } from "@/lib/tombola";
import { BoutonTicket } from "./BoutonTicket";

const LIEN_BOUTON =
  "block w-full rounded-full bg-nuit px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-nuit-700";

/** Le ticket du jour, ou ce qu'il faut faire pour l'avoir. */
export async function Tombola() {
  const compte = await compteConnecte();
  const supabase = await creerClientServeur();
  const [jours, tickets] = supabase
    ? await Promise.all([
        supabase.from("tombola_jours").select("jour").order("jour"),
        compte
          ? supabase
              .from("tombola_tickets")
              .select("jour, numero")
              .eq("user_id", compte.id)
              .order("jour", { ascending: false })
          : { data: [], error: null },
      ])
    : [];
  if (!jours?.data || !tickets?.data) return <DisabledButton>Participation bientôt ouverte</DisabledButton>;

  const date = aujourdhui();
  const dates: string[] = jours.data.map((j) => j.jour);
  const ouverte = dates.includes(date);
  const prochaine = dates.find((j) => j > date);
  const essai = !ouverte && compte?.role === "admin";
  const duJour = tickets.data.find((t) => t.jour === date);
  const anciens = tickets.data.filter((t) => t.jour !== date);

  return (
    <div className="space-y-4">
      {duJour && compte ? (
        <div className="rounded-2xl border-2 border-dashed border-atoll-700 bg-white/70 px-4 py-5 text-center">
          <p className="text-sm font-semibold">
            {ouverte ? "Ton ticket" : "Ticket d'essai"} du {jourEnClair(date)}
          </p>
          <p className="my-1 font-titre text-6xl leading-none tabular-nums">{numeroTicket(duJour.numero)}</p>
          <p className="font-semibold break-words">
            {compte.pseudo} · {compte.specialite}
          </p>
        </div>
      ) : (
        !ouverte && (
          <p className="text-center font-semibold">
            {prochaine ? `Prochaine tombola : ${jourEnClair(prochaine)}` : "La tombola est terminée."}
          </p>
        )
      )}
      {!duJour &&
        (ouverte || essai) &&
        (!compte ? (
          <Link href={`/connexion?suite=${encodeURIComponent(tombolaItem.href)}`} className={LIEN_BOUTON}>
            Me connecter pour participer
          </Link>
        ) : compte.aCompleter ? (
          <Link href={pageMonPseudo(tombolaItem.href)} className={LIEN_BOUTON}>
            Choisir mon pseudo pour participer
          </Link>
        ) : (
          <BoutonTicket essai={essai} />
        ))}
      {anciens.length > 0 && (
        <div className="text-sm">
          <p className="font-semibold">Tes autres tickets</p>
          <ul>
            {anciens.map((t) => (
              <li key={t.jour}>
                {jourEnClair(t.jour)} : <strong>{numeroTicket(t.numero)}</strong>
                {!dates.includes(t.jour) && " (essai)"}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
