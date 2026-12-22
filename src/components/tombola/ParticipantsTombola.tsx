import { creerClientServeur } from "@/lib/supabase/server";
import { aujourdhui, jourEnClair, numeroTicket, type Participant } from "@/lib/tombola";

/** Admin : les tickets de chaque jour, avec un export pour Excel. */
export async function ParticipantsTombola() {
  const supabase = await creerClientServeur();
  if (!supabase) return null;
  const { data: jours, error } = await supabase.from("tombola_jours").select("jour").order("jour");
  if (error) {
    return (
      <p className="text-[15px]">
        Les tables n&apos;existent pas encore : lance <strong>supabase/06_tombola.sql</strong> dans le SQL Editor de
        Supabase, puis recharge cette page.
      </p>
    );
  }

  const officiels: string[] = jours.map((j) => j.jour);
  // Aujourd'hui en plus, pour voir les tickets d'essai.
  const dates = [...new Set([...officiels, aujourdhui()])].sort();
  const listes = await Promise.all(
    dates.map(async (jour) => {
      const { data } = await supabase.rpc("tombola_participants", { p_jour: jour });
      return { jour, essai: !officiels.includes(jour), participants: (data ?? []) as Participant[] };
    }),
  );

  return (
    <ul className="divide-y divide-nuit/10">
      {listes
        .filter((l) => !l.essai || l.participants.length > 0)
        .map(({ jour, essai, participants }) => (
          <li key={jour} className="py-3 first:pt-0 last:pb-0">
            <details>
              <summary className="cursor-pointer font-semibold">
                {jourEnClair(jour)}
                {essai && " (essai)"} : {participants.length} ticket(s)
              </summary>
              {participants.length > 0 && (
                <>
                  <a
                    href={`/admin/tombola?jour=${jour}`}
                    download
                    className="inline-block py-3 text-sm font-semibold text-teinte underline"
                  >
                    Télécharger la liste (Excel)
                  </a>
                  <ol className="max-h-80 overflow-y-auto text-sm">
                    {participants.map((p) => (
                      <li key={p.numero} className="flex flex-wrap gap-x-3 border-t border-nuit/10 py-2">
                        <strong className="tabular-nums">{numeroTicket(p.numero)}</strong>
                        <span>
                          {p.pseudo} · {p.specialite}
                        </span>
                        <span className="break-all">{p.email}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </details>
          </li>
        ))}
    </ul>
  );
}
