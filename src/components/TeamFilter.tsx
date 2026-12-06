"use client";

import { useState } from "react";
import type { Membre } from "@/data/demo";

const TOUS = "Tous";

export function TeamFilter({ membres }: { membres: Membre[] }) {
  const poles = [TOUS, ...Array.from(new Set(membres.map((m) => m.pole)))];
  const [pole, setPole] = useState(TOUS);
  const visibles = pole === TOUS ? membres : membres.filter((m) => m.pole === pole);

  return (
    <div>
      <div role="group" aria-label="Filtrer par pôle" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {poles.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={pole === p}
            onClick={() => setPole(p)}
            className="shrink-0 rounded-full border border-atoll-200 bg-white px-4 py-2 text-sm font-medium text-atoll-900 hover:bg-atoll-50 aria-pressed:border-atoll-700 aria-pressed:bg-atoll-700 aria-pressed:text-white"
          >
            {p}
          </button>
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {visibles.map((m) => (
          <li key={m.prenom} className="rounded-2xl border border-atoll-100 bg-white p-4 text-center shadow-sm">
            <div className="mx-auto h-20 w-20 rounded-full bg-atoll-100" aria-hidden="true" />
            <p className="mt-3 font-semibold">{m.prenom}</p>
            <p className="text-sm text-atoll-700">{m.role}</p>
            <p className="text-xs text-slate-500">{m.pole}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
