// Service worker : met en cache l'APPLICATION (pages, styles, scripts, icônes, manuel numérique) — jamais les données personnelles.
// Les réponses de l'API ne passent pas par ce cache ; seule la fiche de l'enfant connecté
// (ou des enfants du parent) est gardée hors ligne, par js/api/index.js, et effacée à la déconnexion.

const VERSION = 'esquisse-v6';
const COQUILLE = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js', 'js/ui.js', 'js/api/index.js', 'js/api/mock/server.js', 'js/api/mock/db.js',
  'js/data/referentiel.js', 'js/data/manuel.js', 'js/data/lieux.js',
  'js/views/connexion.js', 'js/views/invitation.js', 'js/views/fiche.js', 'js/views/parent.js',
  'js/views/animateur.js', 'js/views/admin.js', 'js/views/manuel.js', 'js/views/notice.js', 'js/views/compte.js',
  'img/manuel/linges.svg', 'img/manuel/calice.svg', 'img/manuel/autel-offertoire.svg',
  'img/manuel/credence.svg', 'img/manuel/chapelet.svg', 'img/manuel/plan-eglise.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((cles) => Promise.all(cles.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  // Réseau d'abord (pour avoir la dernière version), cache en secours hors ligne.
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) { const copie = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copie)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});
