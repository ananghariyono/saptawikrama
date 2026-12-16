/* =====================================================================
   Service Worker - Kitab Wirid Serat Saptawikrama (LESBUMI PBNU)
   Strategi:
   - Navigasi      : network-first, fallback ke cache (offline siap)
   - Same-origin   : stale-while-revalidate
   - CDN/font/API  : cache-first lalu revalidate (offline setelah sekali buka)
   ===================================================================== */
const VERSION = 'saptawikrama-v1';
const CORE_CACHE = VERSION + '-core';
const RUNTIME_CACHE = VERSION + '-runtime';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './pwa.js',
  './sw.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-96.png'
];

const CACHEABLE_HOSTS = [
  'cdn.tailwindcss.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'drive.google.com',
  'lh3.googleusercontent.com',
  'api.alquran.cloud'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CORE_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

async function putRuntime(request, response) {
  try {
    const cache = await caches.open(RUNTIME_CACHE);
    cache.put(request, response);
  } catch (e) { /* kuota penuh, abaikan */ }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request).then((response) => {
    if (response && (response.ok || response.type === 'opaque')) {
      putRuntime(request, response.clone());
    }
    return response;
  }).catch(() => cached);
  return cached || network;
}

async function cacheFirstRevalidate(request) {
  const cached = await caches.match(request);
  if (cached) {
    // perbarui di latar belakang
    fetch(request).then((response) => {
      if (response && (response.ok || response.type === 'opaque')) putRuntime(request, response.clone());
    }).catch(() => {});
    return cached;
  }
  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) putRuntime(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Navigasi dokumen: network-first agar konten segar, cache saat offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CORE_CACHE).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match('./index.html');
          return cached || Response.error();
        })
    );
    return;
  }

  // Aset aplikasi sendiri
  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // CDN, font, gambar, dan API eksternal yang dipakai aplikasi
  if (CACHEABLE_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirstRevalidate(request));
    return;
  }
});
