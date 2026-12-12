/* SEMT20003 Study Hub — Service Worker (subpath-safe, network-first) */
var CACHE_VERSION = 'semt20003-study-hub-v10';
var CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './config.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './data/days_1_to_5.js',
  './data/days_6_to_10.js',
  './data/tldr_1_to_5.js',
  './data/tldr_6_to_8.js',
  './data/day_plans.js',
  './data/notebook_hints.js',
  './data/section_enrichment.js',
  './js/markdown.js',
  './js/runner.js',
  './js/storage.js',
  './js/quiz.js',
  './js/visualizers.js',
  './js/review.js',
  './js/mock.js',
  './js/flashcards.js',
  './js/sync.js',
  './js/app.js',
  './py_shims/torch/__init__.py',
  './py_shims/torch/linalg.py',
  './py_shims/torch/nn/__init__.py',
  './py_shims/torch/nn/functional.py',
  './py_shims/torch/optim/__init__.py'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      return Promise.all(
        CORE_ASSETS.map(function (url) {
          return cache.add(url).catch(function () { return null; });
        })
      );
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_VERSION; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  // Never cache local Python runner API calls
  if (url.pathname.indexOf('/api/') !== -1) return;
  // Only handle same-origin requests
  if (url.origin !== self.location.origin) return;

  // Network-first with cache fallback
  event.respondWith(
    fetch(req).then(function (resp) {
      if (resp && resp.ok) {
        var clone = resp.clone();
        caches.open(CACHE_VERSION).then(function (cache) {
          cache.put(req, clone);
        });
      }
      return resp;
    }).catch(function () {
      return caches.match(req).then(function (cached) {
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('Offline: asset unavailable', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain' }
        });
      });
    })
  );
});
