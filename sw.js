/* ==========================================================
   Kalish Shiferaw — service worker
   Goal: fast repeat visits and a readable offline page.
   The 33 MB dashboard video is deliberately never cached.
   Bump CACHE_VERSION when you change the shell files.
   ========================================================== */

var CACHE_VERSION = "ks-v6";
var SHELL_CACHE = CACHE_VERSION + "-shell";
var ASSET_CACHE = CACHE_VERSION + "-assets";

var SHELL = [
  "./",
  "./index.html",
  "./offline.html",
  "./404.html",
  "./manifest.webmanifest",
  "./assets/css/styles.css",
  "./assets/js/config.js",
  "./assets/js/main.js",
  "./assets/fonts/bricolage-grotesque-latin-wght-normal.woff2",
  "./assets/fonts/source-serif-4-latin-wght-normal.woff2",
  "./assets/fonts/source-serif-4-latin-wght-italic.woff2",
  "./assets/img/favicon.svg",
  "./assets/img/apple-touch-icon.png",
  "./assets/img/pwa-192.png",
  "./assets/img/pwa-512.png",
  "./assets/img/kalish.webp",
  "./assets/img/badge-data-analytics.webp",
  "./assets/img/badge-power-bi.webp",
  "./assets/img/cert-colaberry-intro-data-analytics.webp",
  "./assets/img/cert-google-ai-fundamentals.webp",
  "./assets/img/cert-linkedin-powerbi-dataviz.webp",
  "./assets/img/cert-linkedin-powerbi-ai.webp",
  "./assets/img/olist-dashboard.webp",
  "./assets/img/olist-detail-categories-map.webp",
  "./assets/img/mortgage-ssrs-dashboard.webp",
  "./assets/img/mortgage-ssis-pipeline.webp",
  "./assets/img/linkedin-qr.svg",
  "./assets/video/olist-dashboard-poster.webp",
  "./projects/olist-retention-analysis.html",
  "./projects/mortgage-loan-analytics.html"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      /* addAll fails the whole install if one file is missing, so add one by one. */
      return Promise.all(
        SHELL.map(function (url) {
          return cache.add(new Request(url, { cache: "reload" })).catch(function () {});
        })
      );
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== SHELL_CACHE && key !== ASSET_CACHE) return caches.delete(key);
        })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

function isVideo(request, url) {
  return /\.(mp4|webm|mov)$/i.test(url.pathname) || request.destination === "video";
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  /* Never cache the large demo video: let the browser range-request it. */
  if (isVideo(request, url)) return;

  /* HTML: network first, cache second, offline page last. */
  if (request.mode === "navigate" || (request.headers.get("accept") || "").indexOf("text/html") !== -1) {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          if (response && response.ok) {
            var copy = response.clone();
            caches.open(SHELL_CACHE).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        })
        .catch(function () {
          return caches.match(request).then(function (cached) {
            return cached || caches.match("./offline.html") || caches.match("./index.html");
          });
        })
    );
    return;
  }

  /* Static assets: cache first, then update quietly in the background. */
  event.respondWith(
    caches.match(request).then(function (cached) {
      var network = fetch(request)
        .then(function (response) {
          if (response && response.ok && response.type === "basic") {
            var copy = response.clone();
            caches.open(ASSET_CACHE).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        })
        .catch(function () { return cached; });
      return cached || network;
    })
  );
});
