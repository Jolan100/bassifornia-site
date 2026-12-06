import Link from "next/link";
import { navItems } from "@/lib/navigation";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-atoll-950 text-atoll-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2">
        <div>
          <p className="font-titre text-2xl text-white">BASSIFORNIA</p>
          <p className="mt-1 font-deco text-2xl text-atoll-300">Liste BDE · INSA Strasbourg</p>
        </div>
        <nav aria-label="Liens du pied de page">
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-atoll-900 py-4 text-center text-xs text-atoll-300">
        © {2026} BASSIFORNIA · Site de campagne
      </p>
    </footer>
  );
}
