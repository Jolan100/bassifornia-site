import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { creerClientServeur } from "@/lib/supabase/server";

/**
 * Page d'arrivée des liens envoyés par e-mail (confirmation d'inscription,
 * mot de passe oublié). Gère les deux formats de lien Supabase :
 * - « ?code=… » : modèle d'e-mail par défaut ;
 * - « ?token_hash=…&type=… » : modèle personnalisé (possible avec un SMTP perso).
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const suiteBrute = params.get("suite") ?? "/espace";
  const suite = suiteBrute.startsWith("/") && !suiteBrute.startsWith("//") ? suiteBrute : "/espace";
  const versConnexion = (message: string) =>
    NextResponse.redirect(new URL(`/connexion?message=${message}`, request.url));

  // Supabase renvoie ici avec ?error=… quand le lien est expiré ou déjà utilisé.
  if (params.get("error")) return versConnexion("lien-invalide");

  const supabase = await creerClientServeur();
  if (!supabase) return versConnexion("lien-invalide");

  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(suite, request.url));
    if (error.code === "pkce_code_verifier_not_found") {
      // Lien ouvert dans un autre navigateur que celui de l'inscription : l'adresse
      // est quand même confirmée par Supabase, mais pas de connexion automatique.
      return versConnexion(suite === "/nouveau-mot-de-passe" ? "lien-autre-navigateur" : "confirme");
    }
    return versConnexion("lien-invalide");
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(suite, request.url));
  }

  return versConnexion("lien-invalide");
}
