import Link from "next/link";
import { appliItem } from "@/lib/navigation";

export function SiteFooter() {
  return (
    <footer className="bg-nuit px-5 pt-7 pb-9 text-center text-white">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-2.5">
        <span className="font-titre text-[30px] tracking-[2px]">BASSIFORNIA</span>
        <span className="text-[13px] text-[#B9CCD6]">Liste candidate au BDE · INSA Strasbourg - 2027</span>
        {/* Lien Instagram à ajouter dès qu'on a l'adresse du compte. */}
        <div className="flex gap-[18px] text-[13px]">
          <Link href="/programme" className="text-[#7FDDF0] underline hover:text-white">
            Programme PDF
          </Link>
          <Link href={appliItem.href} className="text-[#7FDDF0] underline hover:text-white">
            L&apos;appli et les notifs
          </Link>
          <Link href="/connexion" className="text-[#7FDDF0] underline hover:text-white">
            Connexion
          </Link>
        </div>
      </div>
    </footer>
  );
}
