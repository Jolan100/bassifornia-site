export type Reglage = { cote: number; poids: number };

/** Photo de devant : environ 100 Ko. */
export const PHOTO: Reglage = { cote: 1080, poids: 120_000 };
/** Selfie, plus petit : il s'affiche surtout en vignette. */
export const SELFIE: Reglage = { cote: 800, poids: 70_000 };

type Zone = { x: number; y: number; largeur: number; hauteur: number };

/** Redessine la zone choisie en plus petit, puis baisse la qualité jusqu'au poids visé. */
async function enJpeg(source: CanvasImageSource, zone: Zone, { cote, poids }: Reglage): Promise<Blob> {
  const echelle = Math.min(1, cote / Math.max(zone.largeur, zone.hauteur));
  const toile = document.createElement("canvas");
  toile.width = Math.round(zone.largeur * echelle);
  toile.height = Math.round(zone.hauteur * echelle);
  const ctx = toile.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible");
  // Dessinée tout de suite : la vidéo continue de défiler pendant la compression.
  ctx.drawImage(source, zone.x, zone.y, zone.largeur, zone.hauteur, 0, 0, toile.width, toile.height);

  let photo: Blob | null = null;
  for (const qualite of [0.8, 0.65, 0.5, 0.35]) {
    photo = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/jpeg", qualite));
    if (photo && photo.size <= poids) break;
  }
  if (!photo) throw new Error("Compression impossible");
  return photo;
}

/**
 * Réduit une photo prise avec l'appli photo du téléphone (plusieurs Mo → environ 100 Ko).
 * La redessiner efface aussi les infos cachées du fichier, comme la position GPS.
 */
export async function compresserFichier(fichier: File): Promise<Blob> {
  const image = await createImageBitmap(fichier, { imageOrientation: "from-image" });
  try {
    return await enJpeg(image, { x: 0, y: 0, largeur: image.width, hauteur: image.height }, PHOTO);
  } finally {
    image.close();
  }
}

/** Photographie ce que montre la vidéo, recadré en 3:4 comme à l'écran. */
export function capturer(video: HTMLVideoElement, reglage: Reglage): Promise<Blob> {
  const { videoWidth: l, videoHeight: h } = video;
  const largeur = Math.min(l, (h * 3) / 4);
  const hauteur = Math.min(h, (l * 4) / 3);
  return enJpeg(video, { x: (l - largeur) / 2, y: (h - hauteur) / 2, largeur, hauteur }, reglage);
}
