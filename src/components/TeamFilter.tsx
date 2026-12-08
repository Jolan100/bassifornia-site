"use client";

import Image from "next/image";
import { useState } from "react";
import type { Membre, Pole, PoleId } from "@/data/equipe";

type Filtre = PoleId | "tous";

function CarteMembre({ membre, pole }: { membre: Membre; pole: PoleId }) {
  const estResponsable = membre.responsable === pole;
  const initiales = `${membre.prenom[0]}${membre.nom[0]}`.toUpperCase();
  return (
    <li className="flex items-center gap-4 carte rounded-2xl p-3">
      <div className="relative flex h-[88px] w-[88px] flex-none items-center justify-center overflow-hidden rounded-xl bg-white/60 font-titre text-3xl text-teinte">
        {membre.photo ? (
          <Image src={membre.photo} alt="" fill sizes="88px" className="object-cover" />
        ) : (
          <span aria-hidden="true">{initiales}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-base leading-snug font-bold">
          {membre.prenom} {membre.nom}
        </p>
        {membre.surnom && <p className="font-deco text-[22px] leading-tight text-teinte">{membre.surnom}</p>}
        {(membre.role || estResponsable) && (
          <p className="mt-1">
            <span className="inline-block rounded bg-nuit px-1.5 py-0.5 text-[11px] font-bold tracking-[0.3px] text-white uppercase">
              {pole === "bureau" ? membre.role : "Responsable"}
            </span>
          </p>
        )}
      </div>
    </li>
  );
}

export function TeamFilter({ poles, membres }: { poles: Pole[]; membres: Membre[] }) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const visibles = filtre === "tous" ? poles : poles.filter((p) => p.id === filtre);
  const boutons: { id: Filtre; nom: string; nombre: number }[] = [
    { id: "tous", nom: "Tous", nombre: membres.length },
    ...poles.map((p) => ({ id: p.id, nom: p.nom, nombre: membres.filter((m) => m.poles.includes(p.id)).length })),
  ];

  return (
    <div>
      {/* Tous les pôles visibles d'un coup : les pastilles passent à la ligne. */}
      <div role="group" aria-label="Filtrer par pôle" className="flex flex-wrap justify-center gap-2">
        {boutons.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={filtre === b.id}
            onClick={() => setFiltre(b.id)}
            className="min-h-9 rounded-full border-2 border-white bg-white px-3 text-sm font-semibold whitespace-nowrap text-nuit hover:bg-ciel aria-pressed:border-nuit aria-pressed:bg-nuit aria-pressed:text-white sm:min-h-10 sm:px-4"
          >
            {b.nom} <span className="opacity-70">({b.nombre})</span>
            <span className="sr-only"> membres</span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-7">
        {visibles.map((pole) => {
          const duPole = membres
            .filter((m) => m.poles.includes(pole.id))
            // Le ou la responsable en premier.
            .sort((a, b) => Number(b.responsable === pole.id) - Number(a.responsable === pole.id));
          return (
            <section key={pole.id} aria-labelledby={`pole-${pole.id}`} className="flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <h3 id={`pole-${pole.id}`} className="text-[26px] tracking-[1px]">
                  {pole.nom}
                </h3>
                <span className="rounded-full bg-nuit px-2 py-0.5 text-[11px] font-bold text-white">
                  {duPole.length}
                  <span className="sr-only"> membres</span>
                </span>
              </div>
              {/* Une seule photo par ligne : les membres sont listés les uns sous les autres. */}
              <ul className="flex flex-col gap-2.5">
                {duPole.map((m) => (
                  <CarteMembre key={`${m.prenom}-${m.nom}`} membre={m} pole={pole.id} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
