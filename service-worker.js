/* ============================================================
   SERVICE WORKER — offline-first cache-then-network strategy
   ============================================================ */

const CACHE_NAME = "elds-cache-v5";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./css/print.css",
  "./css/profile-print.css",
  "./css/ecce-print.css",
  "./css/timetable-print.css",
  "./js/checklist-data.js",
  "./js/ecce-kit-data.js",
  "./js/db.js",
  "./js/photo-editor.js",
  "./js/app.js",
  "./js/students.js",
  "./js/assessment.js",
  "./js/reports.js",
  "./js/print.js",
  "./js/settings.js",
  "./js/ecce-kit.js",
  "./js/timetable.js",
  "./js/firebase-config.js",
  "./js/activation-gate.js",
  "./icons/icon-72.png",
  "./icons/icon-96.png",
  "./icons/icon-128.png",
  "./icons/icon-144.png",
  "./icons/icon-152.png",
  "./icons/icon-192.png",
  "./icons/icon-384.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/avatar-placeholder.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
