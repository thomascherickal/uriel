const CACHE_NAME = 'uriel-my-digital-assistant-v5';
// The app may live under a sub-path (GitHub Pages), so every path starts at the worker's own scope.
const BASE = new URL(self.registration.scope).pathname;
const INDEX = BASE + 'index.html';
const CORE_ASSETS = ['index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'splash/splash-dark.svg', 'splash/splash-light.svg'].map((f) => BASE + f);

// The build's hashed script and style files are only known from index.html.
async function precache() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(CORE_ASSETS);
  const html = await (await cache.match(INDEX)).text();
  const assets = [...html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+)"/g)].map((m) => m[1]);
  await cache.addAll(assets);
  // Fonts are only named inside the stylesheets.
  for (const css of assets.filter((url) => url.endsWith('.css'))) {
    const text = await (await cache.match(css)).text();
    await cache.addAll([...new Set([...text.matchAll(/url\(([^)"']*assets\/[^)"']+)\)/g)].map((m) => m[1]))]);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

function keep(key, res) {
  if (res && res.status === 200 && res.type === 'basic') {
    const copy = res.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(key, copy));
  }
  return res;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith(BASE + 'api/')) return;
  const isPage = request.mode === 'navigate' || url.pathname.endsWith('.html');
  event.respondWith(
    fetch(request)
      .then((res) => keep(isPage ? INDEX : request, res))
      .catch(() => caches.match(isPage ? INDEX : request, { ignoreVary: true }))
  );
});
