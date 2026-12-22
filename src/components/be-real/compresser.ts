const COTE_MAX = 1080;
const POIDS_VISE = 120_000;

/**
 * Réduit la photo sur le téléphone avant l'envoi (plusieurs Mo → environ 100 Ko).
 * La redessiner efface aussi les infos cachées du fichier, comme la position GPS.
 */
export async function compresser(fichier: File): Promise<Blob> {
  const image = await createImageBitmap(fichier, { imageOrientation: "from-image" });
  const echelle = Math.min(1, COTE_MAX / Math.max(image.width, image.height));
  const toile = document.createElement("canvas");
  toile.width = Math.round(image.width * echelle);
  toile.height = Math.round(image.height * echelle);
  const ctx = toile.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible");
  ctx.drawImage(image, 0, 0, toile.width, toile.height);
  image.close();

  let photo: Blob | null = null;
  for (const qualite of [0.8, 0.65, 0.5, 0.35]) {
    photo = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/jpeg", qualite));
    if (photo && photo.size <= POIDS_VISE) break;
  }
  if (!photo) throw new Error("Compression impossible");
  return photo;
}
