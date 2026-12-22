import type { ReactNode } from "react";

/** En-tête commun des pages intérieures : grand titre blanc centré et accroche en Damion. */
export function PageHeader({ title, accroche, intro }: { title: string; accroche?: string; intro?: string }) {
  return (
    <section className="border-b border-white/45 px-5 pb-6 pt-8 text-center">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-1">
        <h1 className="text-[46px] leading-none tracking-[2px] text-white uppercase [text-shadow:0_2px_0_rgba(11,42,60,0.35)] sm:text-6xl">
          {title}
        </h1>
        {accroche && <p className="font-deco text-[28px] text-nuit">{accroche}</p>}
        {intro && <p className="mt-2 max-w-[320px] text-sm font-medium sm:max-w-xl sm:text-base">{intro}</p>}
      </div>
    </section>
  );
}

/** `id` : ancre pour un lien direct (la marge évite que l'en-tête fixe cache le titre). */
export function Section({
  id,
  title,
  children,
  aside,
  className = "",
}: {
  id?: string;
  title?: string;
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`mx-auto w-full scroll-mt-[60px] max-w-3xl px-5 pt-7 pb-1 ${className}`}>
      {title && (
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 className="text-[34px] leading-tight tracking-[1px] text-nuit">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`carte rounded-2xl p-5 ${className}`}>{children}</div>;
}

/**
 * Étiquette affichée sur tout contenu fictif. Le cahier des charges interdit de
 * présenter du contenu de démo comme réel : elle disparaîtra avec la base de données.
 */
export function DemoBadge() {
  return (
    <span className="shrink-0 rounded bg-white px-[7px] py-[3px] text-[10px] font-bold tracking-[0.5px] text-nuit">
      EXEMPLE
    </span>
  );
}

/** Encart « fonctionnalité à venir ». */
export function ComingSoon({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-white/70 bg-white/85 p-6 text-center">
      <p className="font-titre text-xl text-nuit">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-xl text-sm text-nuit">{children}</div>}
    </div>
  );
}

export function DisabledButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      disabled
      className="w-full cursor-not-allowed rounded-full bg-ciel px-5 py-3 text-sm font-semibold text-nuit-700 sm:w-auto"
    >
      {children}
    </button>
  );
}
