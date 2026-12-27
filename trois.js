// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Les images en 3D, calculées dans Blender : le titre et la flamme de l'accueil, la figurine, la bande-annonce.
// Sans ces images (hors ligne, vieux navigateur), l'accueil garde ses dessins d'avant.
const TROIS = {
  titre:null, flamme:null, figurine:null, attente:0,
  // chaque lettre dans titre3d.webp : x, largeur, hauteur (px), puis largeur et hauteur de la face, marges gauche et haute (unités Blender)
  L:{ S:[0,374,479,1.954,2.742,.417,.329], o:[384,373,354,1.949,1.908,.417,.329], 'ı':[767,258,342,1.186,1.834,.417,.329], t:[1035,308,447,1.516,2.53,.417,.329] }, PX:150,
  F:{ n:48, co:8, w:200, h:290 }, G:{ n:36, co:9, w:300, h:400 }
};
const image3d = (src, cle) => { const i = new Image(); i.src = src; return i.decode().then(() => TROIS[cle] = i).catch(() => {}); };
Promise.all([image3d('titre3d.webp', 'titre'), image3d('flamme3d.webp', 'flamme')]).finally(() => TROIS.attente = 99);

// l : une lettre posée par lettres(), déjà placée à son centre et au sol
function lettre3d(k, l) {
  const [x, w, h, fl, fh, mg, mh] = TROIS.L[l.c], s = (l.d - l.g) / fl, e = s / TROIS.PX;
  k.drawImage(TROIS.titre, x, 0, w, h, l.x + l.g - l.cx - mg * s, l.bas - (fh + mh) * s, w * e, h * e);
}
// la flamme en 3D tourne la tête, cligne et ondule ; seulement avec la tenue de départ
const flamme3d = () => TROIS.flamme && TENUE.c === 'braise' && TENUE.h === 'rien';
function dessFlamme3d(k, t) {
  const F = TROIS.F, i = DOUX ? 0 : Math.floor(t / 4) % F.n, e = 46 / (F.h / 1.62);
  k.drawImage(TROIS.flamme, i % F.co * F.w, Math.floor(i / F.co) * F.h, F.w, F.h, -F.w * e / 2, -(.70 + .81) * 46, F.w * e, F.h * e);
}

/* ---------- la figurine : on la fait tourner du doigt ---------- */
{
  const c = document.getElementById('figurine'), k = c.getContext('2d'), G = TROIS.G; let a = 0, v = .1, pris = null, vu = -1, dem = false;
  c.width = G.w; c.height = G.h;
  const tour = () => {
    if (!c.offsetParent) { dem = false; return; } requestAnimationFrame(tour);
    if (!pris) { a += v; v += ((DOUX ? 0 : .1) - v) * .04; }
    const i = ((Math.round(a) % G.n) + G.n) % G.n; if (!TROIS.figurine || i === vu) return; vu = i;
    k.clearRect(0, 0, G.w, G.h); k.drawImage(TROIS.figurine, i % G.co * G.w, Math.floor(i / G.co) * G.h, G.w, G.h, 0, 0, G.w, G.h);
  };
  new IntersectionObserver(l => { if (l.at(-1).isIntersecting && !dem) { dem = true; if (!TROIS.figurine) image3d('figurine3d.webp', 'figurine'); tour(); } }).observe(c);
  c.onpointerdown = e => { pris = e.clientX; try { c.setPointerCapture(e.pointerId); } catch {} };
  c.onpointermove = e => { if (pris === null) return; const d = (e.clientX - pris) / 9; pris = e.clientX; a += d; v = d; };
  c.onpointerup = c.onpointercancel = () => pris = null;
  c.onkeydown = e => { const d = { ArrowLeft:-1, ArrowRight:1 }[e.key]; if (d) { e.preventDefault(); a = Math.round(a) + d; v = 0; } };
}

/* ---------- la bande-annonce ---------- */
{
  const f = document.getElementById('film'), v = document.getElementById('video'), b = document.getElementById('bFilm'), m = document.getElementById('etatFilm');
  const fermer = () => { if (f.hidden) return; v.pause(); f.hidden = true; b.focus({ preventScroll:true }); };
  b.onclick = () => { f.hidden = false; m.textContent = ''; if (!v.src) v.src = 'bande-annonce.mp4'; v.muted = !window.SOIT?.son(); v.currentTime = 0; v.play().catch(() => {}); document.getElementById('bFermer').focus({ preventScroll:true }); };
  document.getElementById('bFermer').onclick = fermer; v.onended = () => setTimeout(() => { if (v.ended) fermer(); }, 900);
  v.onerror = () => { m.textContent = 'La bande-annonce a besoin du réseau. Réessaie une fois connecté.'; v.removeAttribute('src'); };
  f.onclick = e => { if (e.target === f) fermer(); }; addEventListener('keydown', e => { if (e.key === 'Escape' && !f.hidden) { e.stopImmediatePropagation(); fermer(); } }, true);
}
