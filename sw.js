// Garde le jeu sur l'appareil pour y jouer sans connexion. Change le numéro à chaque mise à jour.
const V = 'soit-1', F = ['./', 'index.html', 'manifest.webmanifest', 'matter.min.js', 'mots.js', 'betes.js', 'skins.js', 'pages.js', 'moteur.js', 'jeu.js', 'icone-192.png', 'icone-512.png', 'icone-180.png', 'abril-fatface-latin-400-normal.woff2', 'familjen-grotesk-latin-500-normal.woff2', 'familjen-grotesk-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('soit-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch:true }).then(r => r || fetch(e.request))); });
