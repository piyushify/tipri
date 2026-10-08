// Tipri service worker: built for slow / flaky connections.
//  - static files (JS, CSS, fonts, icons, map code): cache-first, never re-downloaded
//  - map tiles, style, fonts: cache-first with a size cap
//  - photos (/_next/image): cache-first with a size cap
//  - /api/nearby: instant from cache, refreshed quietly in the background
//  - pages: network first, but fall back to the saved copy after a few seconds
const VERSION = "v4";
const STATIC = `tipri-static-${VERSION}`;
const PAGES = `tipri-pages-${VERSION}`;
const IMAGES = `tipri-images-${VERSION}`;
const TILES = `tipri-tiles-${VERSION}`;
const API = `tipri-api-${VERSION}`;
const ALL = [STATIC, PAGES, IMAGES, TILES, API];

const PRECACHE = ["/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];
const PAGE_TIMEOUT_MS = 2500;
const API_MAX_AGE_MS = 5 * 60 * 1000; // public API data can be briefly stale while refreshing
const LIMITS = { [IMAGES]: 160, [TILES]: 800, [PAGES]: 40, [API]: 40 };
const MAP_HOSTS = ["tiles.openfreemap.org"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC).then((cache) => cache.addAll(PRECACHE).catch(() => undefined)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !ALL.includes(key)).map((key) => caches.delete(key)))),
  );
  self.clients.claim();
});

// Called on log out so the next person on this device never sees saved pages or data.
self.addEventListener("message", (event) => {
  if (event.data === "CLEAR_USER_CACHES") {
    event.waitUntil(Promise.all([caches.delete(PAGES), caches.delete(API)]));
  }
});

async function trim(cacheName) {
  const limit = LIMITS[cacheName];
  if (!limit) return;
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - limit; i++) await cache.delete(keys[i]);
}

async function put(cacheName, request, response) {
  if (!response || response.status !== 200 || response.redirected) return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
  trim(cacheName);
}

function cacheFirst(cacheName, request) {
  return caches.open(cacheName).then((cache) =>
    cache.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok) cache.put(request, response.clone()).then(() => trim(cacheName));
          return response;
        }),
    ),
  );
}

function staleWhileRevalidate(cacheName, request, maxAgeMs) {
  return caches.open(cacheName).then(async (cache) => {
    const cached = await cache.match(request);
    const refresh = fetch(request).then((response) => {
      if (response.ok) {
        const headers = new Headers(response.headers);
        headers.set("x-tipri-cached-at", String(Date.now()));
        response
          .clone()
          .blob()
          .then((body) => cache.put(request, new Response(body, { status: 200, headers })))
          .then(() => trim(cacheName));
      }
      return response;
    });

    if (cached) {
      const age = Date.now() - Number(cached.headers.get("x-tipri-cached-at") || 0);
      if (age < maxAgeMs) {
        refresh.catch(() => undefined); // update quietly, ignore errors
        return cached;
      }
    }
    return refresh.catch(() => cached || Response.error());
  });
}

function networkFirstWithTimeout(request) {
  return new Promise((resolve) => {
    let settled = false;
    const useCache = () =>
      caches.match(request).then((cached) => {
        if (cached && !settled) {
          settled = true;
          resolve(cached);
        }
        return cached;
      });

    const timer = setTimeout(useCache, PAGE_TIMEOUT_MS);

    fetch(request)
      .then((response) => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          resolve(response);
        }
        put(PAGES, request, response.clone());
      })
      .catch(async () => {
        clearTimeout(timer);
        const cached = await useCache();
        if (!cached && !settled) {
          settled = true;
          resolve(Response.error());
        }
      });
  });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Map tiles / style / glyphs from OpenFreeMap
  if (MAP_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(TILES, request));
    return;
  }

  if (url.origin !== self.location.origin) return;
  const path = url.pathname;

  if (path.includes("/_next/webpack-hmr") || path.startsWith("/auth/")) return;

  // Never cache account/auth/contribution pages. These may contain personal data.
  const privatePath =
    path === "/profile" || path.startsWith("/profile/") ||
    path === "/contribute" || path.startsWith("/contribute/") ||
    path === "/signin" || path === "/signup" ||
    path === "/forgot-password" || path === "/reset-password";
  if (privatePath) return;

  // Fingerprinted build files never change, so keep them forever
  if (path.startsWith("/_next/static/") || path.startsWith("/maplibre/") || /^\/icon-\d+\.png$/.test(path)) {
    event.respondWith(cacheFirst(STATIC, request));
    return;
  }

  // Resized photos
  if (path.startsWith("/_next/image")) {
    event.respondWith(cacheFirst(IMAGES, request));
    return;
  }

  // Never cache AI, auth, profile, contribution, or other API responses that may contain user data.
  if (path.startsWith("/api/")) return;

  // Public document navigations: cached copy first, refresh quietly in the background.
  // This makes repeat visits effectively instant on slow mobile connections.
  if (request.mode === "navigate") {
    event.respondWith(staleWhileRevalidate(PAGES, request, API_MAX_AGE_MS));
    return;
  }

  // Next.js RSC/data requests for public pages can be reused briefly.
  if (path.startsWith("/_next/")) {
    event.respondWith(staleWhileRevalidate(PAGES, request, API_MAX_AGE_MS));
  }
});
