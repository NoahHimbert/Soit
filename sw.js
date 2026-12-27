// Garde le jeu sur l'appareil. En ligne, il prend toujours la dernière version ; hors ligne, la copie gardée.
const V = 'soit-14', F = ['./', 'index.html', 'manifest.webmanifest', 'matter.min.js', 'mots.js', 'mots2.js', 'mots3.js', 'melanges.js', 'betes.js', 'skins.js', 'plans.js', 'pages.js', 'trois.js', 'titre3d.webp', 'flamme3d.webp', 'figurine3d.webp', 'couverture.jpg', 'moteur.js', 'decor.js', 'elan.js', 'garde.js', 'ennemis.js', 'magie.js', 'chaudron.js', 'partage.js', 'jeu.js', 'icone-192.png', 'icone-512.png', 'icone-180.png', 'abril-fatface-latin-400-normal.woff2', 'familjen-grotesk-latin-500-normal.woff2', 'familjen-grotesk-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache:'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('soit-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope) || e.request.url.includes('.mp4')) return; // la vidéo passe directement par le réseau
  const garde = () => caches.match(e.request, { ignoreSearch:true });
  e.respondWith((async () => { const net = fetch(e.request, { cache:'no-cache' }).then(async r => { if (r.ok) { const c = await caches.open(V); await c.put(e.request, r.clone()); } return r; }); net.catch(() => {}); try { return await Promise.race([net, new Promise((_, n) => setTimeout(n, 3000))]); } catch { return (await garde()) || net; } })());
});
