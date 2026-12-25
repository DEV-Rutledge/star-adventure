/* Keeps a copy of the game on the device so it opens with no internet.
   When any file changes, raise VERSION here and in package.json. */
const VERSION = '1.0.0', CACHE = 'star-adventure-' + VERSION;
const FILES = ['./', 'index.html', 'privacy.html', 'privacy.css', 'style.css', 'manifest.webmanifest', 'fonts/ComicRelief-Regular.woff', 'fonts/ComicRelief-Bold.woff',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'js/data.js', 'js/art.js', 'js/sound.js', 'js/save.js', 'js/ui.js', 'js/learn.js', 'js/shop.js', 'js/flight.js', 'js/screens.js', 'js/main.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('star-adventure-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
