// Garde le jeu sur l'appareil. En ligne, il prend toujours la dernière version ; hors ligne, la copie gardée.
const V = 'soit-6', F = ['./', 'index.html', 'manifest.webmanifest', 'matter.min.js', 'mots.js', 'mots2.js', 'betes.js', 'skins.js', 'pages.js', 'moteur.js', 'ennemis.js','partage.js', 'jeu.js', 'icone-192.png', 'icone-512.png', 'icone-180.png', 'abril-fatface-latin-400-normal.woff2', 'familjen-grotesk-latin-500-normal.woff2', 'familjen-grotesk-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache:'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('soit-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const garde = () => caches.match(e.request, { ignoreSearch:true });
  e.respondWith((async () => { const net = fetch(e.request, { cache:'no-cache' }).then(async r => { if (r.ok) { const c = await caches.open(V); await c.put(e.request, r.clone()); } return r; }); net.catch(() => {}); try { return await Promise.race([net, new Promise((_, n) => setTimeout(n, 3000))]); } catch { return (await garde()) || net; } })());
});
