import type { ReactNode } from "react";

/** En-tête commun des pages intérieures. */
export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <section className="bg-gradient-to-b from-atoll to-atoll-600 text-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-base text-white/95 sm:text-lg">{intro}</p>}
      </div>
    </section>
  );
}

export function Section({
  title,
  children,
  aside,
}: {
  title?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8">
      {title && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl text-atoll-900 sm:text-3xl">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-atoll-100 bg-white p-5 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

/**
 * Badge affiché sur tout contenu fictif. Le cahier des charges interdit de
 * présenter du contenu de démo comme réel : il disparaîtra avec la base de données.
 */
export function DemoBadge() {
  return (
    <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
      Contenu de démo
    </span>
  );
}

/** Encart « fonctionnalité à venir ». */
export function ComingSoon({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-atoll-200 bg-atoll-50 p-6 text-center">
      <p className="font-titre text-xl text-atoll-800">{title}</p>
      <div className="mx-auto mt-2 max-w-xl text-sm text-atoll-900">{children}</div>
    </div>
  );
}

export function DisabledButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      disabled
      className="w-full cursor-not-allowed rounded-full bg-atoll-100 px-5 py-3 text-sm font-semibold text-atoll-800 sm:w-auto"
    >
      {children}
    </button>
  );
}
