import type { NextRequest } from "next/server";
import { compteConnecte } from "@/lib/compte";
import { creerClientServeur } from "@/lib/supabase/server";
import { numeroTicket, type Participant } from "@/lib/tombola";

/** Une case du fichier. L'apostrophe empêche Excel d'exécuter un pseudo qui commence par « = ». */
function cellule(valeur: string) {
  const sure = /^[=+\-@\t\r]/.test(valeur) ? `'${valeur}` : valeur;
  return `"${sure.replaceAll('"', '""')}"`;
}

/** Admin : les participants d'un jour en CSV (« ; » et BOM, pour qu'Excel en français l'ouvre bien). */
export async function GET(request: NextRequest) {
  const compte = await compteConnecte();
  const supabase = await creerClientServeur();
  const jour = request.nextUrl.searchParams.get("jour") ?? "";
  if (!supabase || compte?.role !== "admin" || !/^\d{4}-\d{2}-\d{2}$/.test(jour)) {
    return new Response("Introuvable", { status: 404 });
  }
  const { data, error } = await supabase.rpc("tombola_participants", { p_jour: jour });
  if (error) return new Response("Export impossible, réessaie.", { status: 500 });

  const lignes = [
    ["Numéro", "Pseudo", "Spécialité", "E-mail", "Pris le"],
    ...(data as Participant[]).map((p) => [
      numeroTicket(p.numero),
      p.pseudo,
      p.specialite ?? "",
      p.email,
      new Date(p.pris_le).toLocaleString("fr-FR", { timeZone: "Europe/Paris" }),
    ]),
  ];
  return new Response(`\uFEFF${lignes.map((l) => l.map(cellule).join(";")).join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tombola-${jour}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
