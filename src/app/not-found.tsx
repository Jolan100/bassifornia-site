import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="font-deco text-4xl text-atoll-700">Oups…</p>
      <h1 className="mt-2 text-3xl text-atoll-900">Page introuvable</h1>
      <p className="mt-2 text-slate-600">Le van a pris une mauvaise route.</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-atoll-700 px-5 py-3 font-semibold text-white">
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
