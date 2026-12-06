import Image from "next/image";
import Link from "next/link";
import { Card, DemoBadge, Section } from "@/components/ui";
import { goodies, menuDuJour, partenaires, programmeDuJour } from "@/data/demo";

export default function Accueil() {
  return (
    <>
      {/* Bandeau d'accueil */}
      <section className="relative overflow-hidden bg-gradient-to-br from-atoll via-atoll-600 to-atoll-800 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-12 text-center sm:py-16 md:flex-row md:text-left">
          <Image
            src="/logo-bassifornia.jpg"
            alt="Logo BASSIFORNIA : un van dans une boussole"
            width={220}
            height={220}
            className="h-44 w-44 rounded-full object-cover shadow-xl ring-4 ring-white/70 sm:h-56 sm:w-56"
            priority
          />
          <div>
            <h1 className="text-5xl sm:text-6xl">BASSIFORNIA</h1>
            {/* Slogan provisoire, à remplacer par le vrai slogan. */}
            <p className="mt-2 font-deco text-3xl text-atoll-50 sm:text-4xl">Ton slogan ici</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link
                href="/presentation"
                className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-atoll-800 hover:bg-atoll-50"
              >
                Découvrir la liste
              </Link>
              <Link
                href="/defis"
                className="rounded-full border-2 border-white px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Voir les défis
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-0 md:grid-cols-2">
        <Section title="Programme du jour" aside={<DemoBadge />}>
          <Card>
            <ol className="relative space-y-4 border-l-2 border-atoll-200 pl-5">
              {programmeDuJour.map((ev) => (
                <li key={ev.heure + ev.titre} className="relative">
                  <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-atoll" aria-hidden="true" />
                  <p className="text-sm font-bold text-atoll-700">{ev.heure}</p>
                  <p className="font-semibold">{ev.titre}</p>
                  {ev.lieu && <p className="text-sm text-slate-600">{ev.lieu}</p>}
                </li>
              ))}
            </ol>
          </Card>
        </Section>

        <Section title="Menu du jour" aside={<DemoBadge />}>
          <Card>
            <ul className="divide-y divide-atoll-100">
              {menuDuJour.map((r) => (
                <li key={r.moment} className="flex flex-col py-3 first:pt-0 last:pb-0 sm:flex-row sm:justify-between">
                  <span className="text-sm font-bold text-atoll-700">{r.moment}</span>
                  <span>{r.plat}</span>
                </li>
              ))}
            </ul>
          </Card>
        </Section>
      </div>

      <Section title="Goodies" aside={<DemoBadge />}>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {goodies.map((g) => (
            <li key={g.nom}>
              <Card className="p-0">
                <div className="flex aspect-square items-center justify-center rounded-t-2xl bg-atoll-50 text-sm text-atoll-700">
                  Photo à venir
                </div>
                <div className="flex items-center justify-between p-4">
                  <span className="font-semibold">{g.nom}</span>
                  {g.prix && <span className="text-sm text-atoll-700">{g.prix}</span>}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Partenaires" aside={<DemoBadge />}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {partenaires.map((p) => (
            <li key={p.nom}>
              <Card className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-atoll-50 text-xs text-atoll-700">
                  Logo
                </div>
                <div>
                  <p className="font-semibold">{p.nom}</p>
                  <p className="text-sm text-slate-600">{p.description}</p>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
