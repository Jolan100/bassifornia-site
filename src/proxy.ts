import type { NextRequest } from "next/server";
import { rafraichirSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return rafraichirSession(request);
}

export const config = {
  // Toutes les pages, sauf les fichiers statiques et les images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|manifest.webmanifest|sw.js|hors-ligne.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ttf|woff2?)$).*)"],
};
