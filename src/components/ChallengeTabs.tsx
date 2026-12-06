"use client";

import Link from "next/link";
import { useState } from "react";
import type { Categorie, Defi } from "@/data/demo";

export function ChallengeTabs({ categories, defis }: { categories: Categorie[]; defis: Defi[] }) {
  const [active, setActive] = useState<Categorie>(categories[0]);
  const visibles = defis.filter((d) => d.categorie === active);

  return (
    <div>
      <div role="tablist" aria-label="Catégories de défis" className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((c) => (
          <button
            key={c}
            role="tab"
            type="button"
            aria-selected={active === c}
            onClick={() => setActive(c)}
            className="shrink-0 rounded-full border border-atoll-200 bg-white px-5 py-2 text-sm font-semibold text-atoll-900 hover:bg-atoll-50 aria-selected:border-atoll-700 aria-selected:bg-atoll-700 aria-selected:text-white"
          >
            {c}
          </button>
        ))}
      </div>
      <ul role="tabpanel" className="mt-4 grid gap-4 sm:grid-cols-2">
        {visibles.map((d) => (
          <li key={d.titre} className="flex flex-col rounded-2xl border border-atoll-100 bg-white p-5 shadow-sm">
            <span className="self-start rounded-full bg-atoll-50 px-2.5 py-0.5 text-xs font-semibold text-atoll-700">
              {d.categorie}
            </span>
            <h3 className="mt-2 text-xl text-atoll-900">{d.titre}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-600">{d.description}</p>
            <Link
              href="/connexion"
              className="mt-4 self-start rounded-full bg-atoll-700 px-4 py-2 text-sm font-semibold text-white hover:bg-atoll-800"
            >
              Se connecter pour participer
            </Link>
          </li>
        ))}
        {visibles.length === 0 && <li className="text-sm text-slate-600">Aucun défi dans cette catégorie pour l&apos;instant.</li>}
      </ul>
    </div>
  );
}
