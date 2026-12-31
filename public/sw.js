// De service worker zit tussen de app en het internet in.
// Hij bewaart een kopie van alle bestanden, zodat de app ook offline opent.

const CACHE = "gezondheid-v3";
const BESTANDEN = [
  "./",
  "style.css",
  "talen.js",
  "opslag.js",
  "rekenen.js",
  "app.js",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
];

// Stap 1: bij het eerste bezoek alle bestanden in de cache zetten
self.addEventListener("install", (event) => {
  self.skipWaiting(); // een nieuwe versie meteen gebruiken
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(BESTANDEN)));
});

// Stap 2: caches van oude versies opruimen
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((namen) =>
      Promise.all(namen.filter((naam) => naam !== CACHE).map((naam) => caches.delete(naam)))
    )
  );
});

// Stap 3: bij elke aanvraag eerst internet proberen.
// Lukt dat niet (offline)? Dan de kopie uit de cache gebruiken.
self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
