import type { Specialite } from "@/lib/profil";

/** Classement des spés : rang, nom, barre proportionnelle au meneur et points. */
export function ClassementSpes({ lignes }: { lignes: { spe: Specialite; points: number }[] }) {
  const tri = [...lignes].sort((a, b) => b.points - a.points);
  const max = Math.max(1, tri[0]?.points ?? 0);
  return (
    <div className="carte rounded-2xl p-5">
      <ol className="text-sm text-nuit">
        {tri.map((l, i) => (
          <li key={l.spe} className="flex items-center gap-3 border-b border-nuit/10 py-2 last:border-b-0">
            <span className="w-5 font-bold">{i + 1}</span>
            <span className="w-12 font-titre text-lg leading-none">{l.spe}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-atoll-50" aria-hidden="true">
              <span className="block h-full rounded-full bg-atoll" style={{ width: `${(l.points / max) * 100}%` }} />
            </span>
            <span className="w-16 text-right font-bold tabular-nums">{l.points.toLocaleString("fr-FR")} pts</span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-nuit/80">Chaque défi validé rapporte ses points à ta spé.</p>
    </div>
  );
}
