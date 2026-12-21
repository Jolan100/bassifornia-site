/*
 * Service worker de l'appli BASSIFORNIA : petit script que le téléphone garde
 * en mémoire. Il fait deux choses :
 *  1. afficher une page propre quand il n'y a pas de réseau ;
 *  2. recevoir les notifications, même quand l'appli est fermée.
 * Les pages du site ne sont volontairement PAS mises en cache : le programme et
 * les défis affichés sont toujours à jour.
 */
const CACHE = "bassifornia-v1"; // à incrémenter si hors-ligne.html ou le logo changent
const HORS_LIGNE = "/hors-ligne.html";
const LOGO = "/icones/icone-192.png";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([HORS_LIGNE, LOGO]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cles = await caches.keys();
      await Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(HORS_LIGNE)));
  } else if (new URL(request.url).pathname === LOGO) {
    event.respondWith(caches.match(LOGO).then((r) => r ?? fetch(request)));
  }
});

self.addEventListener("push", (event) => {
  let notif = {};
  try {
    notif = event.data?.json() ?? {};
  } catch {
    // Message illisible : on affiche quand même quelque chose (obligatoire sur iPhone).
  }
  event.waitUntil(
    self.registration.showNotification(notif.titre || "BASSIFORNIA", {
      body: notif.message || "",
      icon: LOGO,
      badge: "/icones/badge-96.png",
      lang: "fr",
      data: { lien: notif.lien || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.lien || "/", self.location.origin);
  // Uniquement des pages de notre site.
  const cible = url.origin === self.location.origin ? url.href : self.location.origin;
  event.waitUntil(
    (async () => {
      const fenetres = await self.clients.matchAll({ type: "window" });
      for (const fenetre of fenetres) {
        try {
          await fenetre.focus();
          await fenetre.navigate(cible);
          return;
        } catch {
          // Fenêtre non pilotable : on essaie la suivante, sinon on en ouvre une.
        }
      }
      await self.clients.openWindow(cible);
    })(),
  );
});
