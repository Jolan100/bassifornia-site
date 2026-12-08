import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseKey, supabaseUrl } from "./config";

/**
 * Client Supabase côté serveur (pages, Server Actions, routes).
 * Un nouveau client par requête : ne jamais le partager.
 * Renvoie null si les variables d'environnement manquent.
 */
export async function creerClientServeur() {
  if (!supabaseUrl || !supabaseKey) return null;
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Appelé depuis un Server Component : impossible d'écrire les cookies ici,
          // c'est le proxy (src/proxy.ts) qui rafraîchit la session.
        }
      },
    },
  });
}
