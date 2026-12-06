"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { loginItem, navItems } from "@/lib/navigation";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname();
  // On mémorise la page sur laquelle le menu a été ouvert : il se referme
  // tout seul dès qu'on change de page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  return (
    <header className="sticky top-0 z-40 border-b border-atoll-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2" aria-label="Accueil BASSIFORNIA">
          <Image
            src="/logo-bassifornia.jpg"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-cover"
            priority
          />
          <span className="font-titre text-2xl tracking-wide text-atoll-800">BASSIFORNIA</span>
        </Link>

        {/* Navigation ordinateur */}
        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="rounded-full px-3 py-2 text-sm font-medium text-atoll-900 transition-colors hover:bg-atoll-50 aria-[current=page]:bg-atoll-50 aria-[current=page]:text-atoll-700"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={loginItem.href}
                className="ml-2 rounded-full bg-atoll-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-atoll-800"
              >
                {loginItem.label}
              </Link>
            </li>
          </ul>
        </nav>

        {/* Bouton menu mobile */}
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-atoll-900 hover:bg-atoll-50 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {/* Menu mobile */}
      {open && (
        <nav id="menu-mobile" aria-label="Navigation principale" className="border-t border-atoll-100 bg-white lg:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col px-4 py-3">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="block rounded-xl px-3 py-3 text-base font-medium text-atoll-900 hover:bg-atoll-50 aria-[current=page]:bg-atoll-50 aria-[current=page]:text-atoll-700"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link
                href={loginItem.href}
                className="block rounded-xl bg-atoll-700 px-3 py-3 text-center text-base font-semibold text-white hover:bg-atoll-800"
              >
                {loginItem.label}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
