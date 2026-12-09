"use client";

import { useState, type ReactNode } from "react";
import { DemoBadge } from "@/components/ui";

type Onglet = "general" | "spe";

/** Deux boutons pour passer du classement général au classement par spé, comme sur la page Jeux. */
export function ClassementsDefis({ general, spes }: { general: ReactNode; spes: ReactNode }) {
  const [onglet, setOnglet] = useState<Onglet>("general");
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        {(["general", "spe"] as const).map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={onglet === o}
            onClick={() => setOnglet(o)}
            className="min-h-9 rounded-full border border-atoll-200 bg-white px-4 text-sm font-semibold text-atoll-900 aria-pressed:border-nuit aria-pressed:bg-nuit aria-pressed:text-white"
          >
            {o === "general" ? "Général" : "Par spé"}
          </button>
        ))}
        {onglet === "spe" && (
          <span className="ml-auto">
            <DemoBadge />
          </span>
        )}
      </div>
      {onglet === "general" ? general : spes}
    </div>
  );
}
