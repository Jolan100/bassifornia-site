import { cheminSelfie, DOSSIER_PHOTOS } from "@/lib/be-real";
import { creerClientServeur } from "@/lib/supabase/server";

const INTROUVABLE = { status: 404, headers: { "Cache-Control": "no-store" } };

/**
 * Sert une photo (ou son selfie avec « ?selfie »), seulement à ceux qui ont le droit de la voir : la base répond
 * « rien » aux autres. L'adresse reste la même, donc chaque téléphone ne télécharge
 * la photo qu'une fois (c'est ce qui économise le quota gratuit de Supabase).
 * Pour changer de stockage (Cloudflare R2), c'est ici et dans actions-be-real.ts.
 */
export async function GET(requete: Request, { params }: RouteContext<"/be-real/photo/[id]">) {
  const { id } = await params;
  const supabase = await creerClientServeur();
  if (!supabase) return new Response(null, INTROUVABLE);

  const { data: chemin } = await supabase.rpc("be_real_chemin", { p_photo: id });
  if (!chemin) return new Response(null, INTROUVABLE);
  const selfie = new URL(requete.url).searchParams.has("selfie");
  const { data: photo } = await supabase.storage.from(DOSSIER_PHOTOS).download(selfie ? cheminSelfie(chemin) : chemin);
  if (!photo) return new Response(null, INTROUVABLE);

  return new Response(photo, {
    headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      // « private » : gardée par le téléphone, jamais par un cache partagé.
      "Cache-Control": "private, max-age=86400, immutable",
    },
  });
}
