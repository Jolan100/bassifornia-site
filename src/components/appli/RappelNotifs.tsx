"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { NOM_BE_REAL } from "@/lib/be-real";
import { appliItem } from "@/lib/navigation";
import { useContexte } from "./etat";

const sansAbonnement = () => () => {};

/** Invitation à activer les notifs, invisible dès qu'elles sont autorisées sur l'appareil. */
export function RappelNotifs() {
  const contexte = useContexte();
  const autorisees = useSyncExternalStore(
    sansAbonnement,
    () => "Notification" in window && Notification.permission === "granted",
    () => true,
  );
  if (autorisees) return null;

  // Sur iPhone, les notifs n'existent que dans l'appli installée.
  const aInstaller = contexte === "ios" || contexte === "integre";
  return (
    <aside
      aria-label="Notifications"
      className="mx-auto mt-5 flex w-[calc(100%-2.5rem)] max-w-[728px] items-center gap-3 rounded-2xl bg-nuit p-3 pl-4 text-white"
    >
      <p className="min-w-0 flex-1 text-sm leading-snug font-semibold">
        {aInstaller
          ? `Installe l'appli pour recevoir la notif du prochain ${NOM_BE_REAL}.`
          : `Active les notifs pour ne pas manquer le prochain ${NOM_BE_REAL}.`}
      </p>
      <Link
        href={appliItem.href}
        className="flex min-h-11 flex-none items-center rounded-xl bg-white px-3.5 text-sm font-semibold text-nuit hover:bg-ciel"
      >
        {aInstaller ? "Installer" : "Activer"}
      </Link>
    </aside>
  );
}
