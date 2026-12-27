// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Le décor : ciel, soleil, nuages de papier, collines de lettres, sol, herbe, eau, lumière.
// Ce qui ne bouge pas est peint une fois puis gardé.
const versRvb = c => { const n = parseInt(c.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const melange = (a, b, t) => { const p = versRvb(a), q = versRvb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const TEINTES = new WeakMap();
function teinte(w) { // les nuances tirées d'une palette
  const p = w.pal; let t = TEINTES.get(p); if (t) return t;
  const sombre = versRvb(p.ciel).reduce((a, b) => a + b) < 300;
  t = { sombre, haut:p.lignes ? p.ciel : melange(p.ciel, sombre ? '#05020f' : p.mi, sombre ? .45 : .34), bas:p.lignes ? p.ciel : melange(p.ciel, p.soleil, sombre ? .22 : .62), solH:melange(p.sol, p.mi, .3), solM:melange(p.sol, p.mi, .09), fonce:melange(p.sol, '#000000', .28), herbeC:melange(p.herbe, '#ffffff', .34), herbeF:melange(p.herbe, p.sol, .42), eauC:melange(p.eau, '#ffffff', .3), eauF:melange(p.eau, '#080418', .5), nuage:melange(p.ciel, '#ffffff', sombre ? .12 : .6), nuageF:melange(p.ciel, p.loin, .6) };
  TEINTES.set(p, t); return t;
}
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const LUEURS = {};
function lueur(x, y, r, c, a = 1, k = g) { // un halo doux, additif
  let i = LUEURS[c]; if (!i) { i = LUEURS[c] = toile(128, 128); const q = i.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64), [R, V, B] = versRvb(c); d.addColorStop(0, `rgba(${R},${V},${B},1)`); d.addColorStop(.35, `rgba(${R},${V},${B},.42)`); d.addColorStop(1, `rgba(${R},${V},${B},0)`); q.fillStyle = d; q.fillRect(0, 0, 128, 128); }
  const al = k.globalAlpha, co = k.globalCompositeOperation; k.globalAlpha = al * a; k.globalCompositeOperation = 'screen'; k.drawImage(i, x - r, y - r, r * 2, r * 2); k.globalAlpha = al; k.globalCompositeOperation = co;
}

/* ---------- le fond ---------- */
let FOND = { cle:'' };
function preparerFond(w) {
  const p = w.pal, T = teinte(w), cle = [p.ciel, p.mi, p.sol, p.lignes, L, H].join(); if (FOND.cle === cle) return FOND; FOND = { cle, lettres:[{}, {}, {}] };
  const c = FOND.ciel = toile(L / 2, H / 2), k = c.getContext('2d'), d = k.createLinearGradient(0, 0, 0, H / 2); d.addColorStop(0, T.haut); d.addColorStop(.5, p.ciel); d.addColorStop(.95, T.bas); k.fillStyle = d; k.fillRect(0, 0, L, H);
  if (!p.lignes) { // une trame d'imprimerie qui s'efface vers le haut
    k.fillStyle = T.sombre ? '#ffffff' : p.mi; for (let y = 0, n = 0; y < H / 2; y += 5, n++) { const e = Math.max(0, y / (H / 2) - .42) * 1.5; if (!e) continue; k.globalAlpha = T.sombre ? .05 : .13; for (let x = n % 2 ? 2.5 : 0; x < L / 2; x += 5) { k.beginPath(); k.arc(x, y, e * 1.5, 0, 7); k.fill(); } } k.globalAlpha = 1; }
  FOND.nuages = [0, 1, 2].map(n => { const W = 300, Q = 120, i = toile(W, Q), z = i.getContext('2d'), rond = [[[60,78,40],[110,56,46],[168,64,38],[222,80,32]], [[52,84,28],[96,68,36],[150,50,48],[206,72,38],[246,88,24]], [[80,84,28],[128,70,36],[180,82,28]]][n]; const forme = (dx, dy, col) => { z.fillStyle = col; z.beginPath(); for (const [x, y, r] of rond) { z.moveTo(x + dx + r, y + dy); z.arc(x + dx, y + dy, r, 0, 7); } z.fill(); }; z.save(); z.beginPath(); z.rect(0, 0, W, 98); z.clip(); forme(0, 0, T.nuageF); z.globalCompositeOperation = 'source-atop'; forme(-5, -9, T.nuage); z.restore(); return i; });
  const v = FOND.vignette = toile(L / 4, H / 4), q = v.getContext('2d'), r = q.createRadialGradient(L / 8, H / 8, Math.min(L, H) / 11, L / 8, H / 8, Math.hypot(L, H) / 7.4); r.addColorStop(0, '#12062600'); r.addColorStop(1, '#1206268c'); q.fillStyle = r; q.fillRect(0, 0, L, H);
  return FOND;
}
// une lettre de colline : dégradé, arête éclairée côté soleil, base noyée dans la brume
function lettreColline(w, n, ch, t, c1, c2) {
  const F = FOND.lettres[n]; if (F[ch]) return F[ch]; const e = [.4, .5, .62][n], c = toile(t * 1.25 * e, t * 1.35 * e), k = c.getContext('2d'); k.scale(e, e); k.font = `400 ${t}px "Abril Fatface",Didot,Georgia,serif`; k.textAlign = 'center'; const X = t * .625, Y = t * .95, d = k.createLinearGradient(0, t * .15, 0, t * 1.1); d.addColorStop(0, c1); d.addColorStop(1, c2);
  k.fillStyle = melange(c1, '#ffffff', .3); k.fillText(ch, X, Y); k.globalCompositeOperation = 'source-atop'; k.fillStyle = d; k.fillText(ch, X - t * .013, Y + t * .012); return F[ch] = { c, w:t * 1.25, h:t * 1.35, x:X, y:Y };
}
// Sur un appareil qui peine (LENT), le décor se peint en petit, une image sur deux, avec son ombrage.
function fond(w) {
  if (!LENT) return peindreFond(w);
  let P = FOND.petit; if (!P || P.width !== Math.round(L / 2) || P.w !== w || w.t % 2 === 0) {
    P = P && P.width === Math.round(L / 2) ? P : document.createElement('canvas'); if (P.width !== Math.round(L / 2) || P.height !== Math.round(H / 2)) { P.width = Math.round(L / 2); P.height = Math.round(H / 2); } P.w = w;
    const vrai = g, d = D; g = P.getContext('2d', { alpha:false }); D = .5; try { peindreFond(w); g.globalAlpha = 1; g.setTransform(.5, 0, 0, .5, 0, 0); g.drawImage(FOND.vignette, 0, 0, L, H); } finally { g = vrai; D = d; } FOND.petit = P;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(P, 0, 0, can.width, can.height);
}
function peindreFond(w) {
  const p = w.pal, T = teinte(w), F = preparerFond(w), t = w.t; w.page.envers ? g.setTransform(D, 0, 0, -D, 0, D * H) : g.setTransform(D, 0, 0, D, 0, 0);
  g.drawImage(F.ciel, 0, 0, L, H);
  if (T.sombre) { g.fillStyle = '#ffffff'; const n = p.etoiles ? 130 : 70; for (let i = 0; i < n; i++) { g.globalAlpha = (.25 + .75 * Math.abs(Math.sin(t * .018 + i * 1.7))) * (p.etoiles ? 1 : .7); const r = .6 + (i * 7 % 5) * .32; g.beginPath(); g.arc(((i * 197.3 - w.cam.x * (.02 + i % 3 * .012)) % L + L) % L, (i * 91.7) % (H * .85), r, 0, 7); g.fill(); } g.globalAlpha = 1; const f = t % 640; if (f < 34 && !DOUX) { const x = L * (.2 + (t / 640 | 0) % 5 * .15) + f * 13, y = H * .1 + f * 5; g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.globalAlpha = 1 - f / 34; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 70, y - 27); g.stroke(); g.globalAlpha = 1; } }
  if (p.lignes) { g.strokeStyle = p.lignes; g.lineWidth = 1.5; const o = (w.cam.y * E * .2) % 34; for (let y = -o; y < H; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(L, y); g.stroke(); } g.strokeStyle = '#ff8a9a'; g.lineWidth = 2.5; const x = ((L * .16 - w.cam.x * E * .12) % (L * 1.6) + L * 1.6) % (L * 1.6); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  else {
    const sx = L * .74 - w.cam.x * .02, sy = clamp(H * .34 - w.cam.y * .02, H * .18, H * .72), R = Math.min(L, H) * .27;
    lueur(sx, sy, R * 2.5, p.soleil, T.sombre ? .5 : .8);
    if (!T.sombre) { g.save(); g.translate(sx, sy); g.rotate(t * .0007); g.fillStyle = p.soleil; g.globalAlpha = .13; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(R * 1.1, -R * .06); g.lineTo(R * 5, -R * .55); g.lineTo(R * 5, R * .55); g.lineTo(R * 1.1, R * .06); g.fill(); } g.restore(); }
    g.fillStyle = p.soleil; g.beginPath(); g.arc(sx, sy, R, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(sx, sy, R, 0, 7); g.clip();
    if (T.sombre) { g.fillStyle = melange(p.soleil, p.ciel, .2); for (const [a, b, c] of [[-.35, -.3, .2], [.3, .1, .28], [-.2, .4, .14], [.1, -.55, .1]]) { g.beginPath(); g.arc(sx + a * R, sy + b * R, c * R, 0, 7); g.fill(); } }
    else { g.fillStyle = melange(p.ciel, p.soleil, .25); for (let i = 0; i < 9; i++) { const y = sy + R * (.05 + i * .115); g.fillRect(sx - R, y, R * 2, 1.5 + i * 1.5); } } g.restore();
    for (let i = 0; i < 6; i++) { const e = .55 + (i * 37 % 10) / 11, W = 300 * e * 1.15, x = ((i * 331 + t * (.12 + e * .1) - w.cam.x * E * .05 * e) % (L + W) + L + W) % (L + W) - W, y = H * (.04 + (i * 29 % 40) / 100) - w.cam.y * .025 * e; g.globalAlpha = T.sombre ? .5 : .88; g.drawImage(F.nuages[i % 3], x, y, W, 120 * e * 1.15); } g.globalAlpha = 1;
  }
  const u = Math.max(H, 520), dy = clamp((w.cam.y / U + 2) * -3, -u * .2, u * .42);
  const couche = (n, k, c1, c2, t0, y, esp, dec) => { const o = w.cam.x * E * k, i0 = Math.floor((o - t0) / esp); for (let i = i0; i < i0 + L / esp + 4; i++) { const j = ((i * 5 + dec) % 14 + 14) % 14, s = lettreColline(w, n, GLYPHES[j], t0, c1, c2); g.drawImage(s.c, i * esp - o + esp / 2 - s.x, y + (j % 4) * t0 * .09 - s.y, s.w, s.h); } g.fillStyle = c2; g.fillRect(0, y + t0 * .12, L, H); };
  const brume = T.bas; couche(0, .06, melange(p.loin, p.ciel, .52), melange(p.loin, brume, .72), u * .5, H * .68 + dy * .5, u * .3, 9);
  couche(1, .13, p.loin, melange(p.loin, brume, .5), u * .6, H * .83 + dy, u * .34, 0); couche(2, .3, p.mi, melange(p.mi, p.sol, .25), u * .4, H * .97 + dy * 2, u * .3, 5);
  ambiant(w, p, T);
}
// ce qui flotte dans l'air : sans mémoire, tout se déduit du temps
const FLOTTE = { aube:'pollen', maree:'bulle', jardin:'petale', soir:'feuille', nuit:'luciole', lave:'braise', cahier:'signe', silence:'lettre', foret:'luciole', glace:'neige', rubis:'braise', or:'pollen', cime:'petale' };
function ambiant(w, p, T) {
  if (DOUX) return; const q = FLOTTE[Object.keys(PALETTES).find(k => PALETTES[k] === p)]; if (!q) return; const t = w.t, n = L < 700 ? 14 : 26;
  for (let i = 0; i < n; i++) {
    const e = .4 + (i * 53 % 60) / 60, monte = q === 'braise' || q === 'bulle', x = ((i * 173.7 + Math.sin(t * .012 + i) * 40 + t * (monte ? .1 : .35) * e - w.cam.x * E * .18 * e) % (L + 60) + L + 60) % (L + 60) - 30, y0 = (i * 97.3 + t * (monte ? -.8 : q === 'pollen' || q === 'luciole' || q === 'signe' || q === 'lettre' ? .12 : .75) * e - w.cam.y * E * .18 * e) % (H + 60), y = (y0 + H + 60) % (H + 60) - 30, b = .35 + .65 * Math.abs(Math.sin(t * .02 + i * 2.1));
    g.globalAlpha = .75 * e; if (q === 'pollen') { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y, 1.4 + e * 2.2, 0, 7); g.fill(); }
    else if (q === 'bulle') { g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.globalAlpha *= .6; g.beginPath(); g.arc(x, y, 3 + e * 6, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 1.6 + e * 4, 3.6, 4.6); g.stroke(); }
    else if (q === 'petale' || q === 'feuille') { g.save(); g.translate(x, y); g.rotate(t * .02 * (i % 2 ? 1 : -1) + i); g.scale(1, .35 + .65 * Math.abs(Math.sin(t * .025 + i))); g.fillStyle = q === 'petale' ? (i % 3 ? '#fff0f4' : p.herbe) : i % 3 ? '#ffcc2e' : '#c9442f'; g.beginPath(); g.moveTo(-6 * e - 3, 0); g.quadraticCurveTo(0, -7 * e, 6 * e + 3, 0); g.quadraticCurveTo(0, 7 * e, -6 * e - 3, 0); g.fill(); g.restore(); }
    else if (q === 'luciole') { lueur(x, y, 9 + e * 12, '#ffe26a', b * .9); g.fillStyle = '#fff6b0'; g.globalAlpha = b; g.beginPath(); g.arc(x, y, 1.6 + e, 0, 7); g.fill(); }
    else if (q === 'braise') { lueur(x, y, 6 + e * 8, '#ff8a2b', b * .8); g.fillStyle = '#ffe26a'; g.globalAlpha = b; g.fillRect(x - 1, y - 1, 2 + e * 2, 2 + e * 2); }
    else if (q === 'neige') { g.fillStyle = '#ffffff'; g.font = `400 ${12 + e * 14}px "Abril Fatface",serif`; g.textAlign = 'center'; g.fillText('*', x, y); }
    else { g.fillStyle = q === 'signe' ? p.mi : p.loin; g.font = `400 ${14 + e * 18}px "Abril Fatface",serif`; g.textAlign = 'center'; g.globalAlpha *= .7; g.save(); g.translate(x, y); g.rotate(Math.sin(t * .01 + i) * .4); g.fillText(q === 'signe' ? '+=?!×÷'[i % 6] : 'abcdefgh'[i % 8], 0, 0); g.restore(); }
  } g.globalAlpha = 1;
}

/* ---------- le sol ---------- */
let CASSE; // la casse d'imprimeur : une trame de caractères gravés
function motifCasse() {
  if (CASSE) return CASSE; const n = 8, c = toile(n * U, n * U), k = c.getContext('2d'); k.font = '400 30px "Abril Fatface",Georgia,serif'; k.textAlign = 'center';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = (i * 31 + j * 17 + ((i * j) & 7) * 5) & 31; if (q > 23) continue; const l = 'ABCDEFGHJKLMNOPQRSTUVWXY'[q], x = (i + .5) * U, y = (j + .78) * U; k.fillStyle = '#00000038'; k.fillText(l, x + 1.5, y + 2); k.fillStyle = '#ffffff17'; k.fillText(l, x, y); }
  if (!document.fonts?.check?.('400 30px "Abril Fatface"')) return g.createPattern(c, 'repeat'); return CASSE = g.createPattern(c, 'repeat');
}
function matiereBloc(w, a, y, b, y1, vx0, vx1, vy0, vy1) {
  const T = teinte(w), d = g.createLinearGradient(0, y, 0, y + 7 * U); d.addColorStop(0, T.solH); d.addColorStop(.3, T.solM); d.addColorStop(1, w.pal.sol);
  a = Math.max(a, vx0 - 10); b = Math.min(b, vx1 + 10); y = Math.max(y, vy0 - 10); y1 = Math.min(y1, vy1 + 10); if (b <= a || y1 <= y) return;
  g.fillStyle = d; g.fillRect(a, y, b - a, y1 - y); g.fillStyle = motifCasse(); g.fillRect(a, y, b - a, y1 - y);
}
const hasard = n => { const x = Math.sin(n * 91.345) * 43758.5453; return x - Math.floor(x); };
function herbe(w, a, b, y, vx0, vx1) {
  const p = w.pal, T = teinte(w), t = w.t, x0 = Math.max(a, vx0 - 30), x1 = Math.min(b, vx1 + 30); if (x1 <= x0) return;
  const h = w.h.position, pres = w.h.bounds.max.y > y - 30 && w.h.bounds.max.y < y + 12;
  g.fillStyle = T.herbeF; for (let i = Math.floor(x0 / 17); i * 17 < x1; i++) { const x = i * 17, r = 7 + hasard(i) * 6, l = Math.max(a, x), q = Math.min(b, x + 18); if (q > l) { g.beginPath(); g.moveTo(l, y + 5); g.lineTo(l, y + 7); g.quadraticCurveTo((l + q) / 2, y + 9 + r, q, y + 7); g.lineTo(q, y + 5); g.fill(); } }
  g.fillStyle = p.herbe; g.beginPath(); g.roundRect(a - 1, y - 1, b - a + 2, 10, 5); g.fill(); g.fillStyle = T.herbeC; g.fillRect(x0 + (x0 === a ? 4 : 0), y + .5, x1 - x0 - (x1 === b ? 4 : 0) - (x0 === a ? 4 : 0), 2.4);
  for (let i = Math.ceil((x0 + 4) / 13); i * 13 < x1 - 6; i++) { const r = hasard(i + y); if (r > .62) continue; const x = i * 13, hh = 6 + r * 17, dx = x - h.x, pousse = pres && Math.abs(dx) < 34 ? Math.sign(dx || 1) * (34 - Math.abs(dx)) * .35 : 0, s = Math.sin(t * .035 + x * .04) * 2.4 + pousse + 3; g.fillStyle = r < .2 ? T.herbeC : p.herbe; g.beginPath(); g.moveTo(x - 2.5, y + 2); g.quadraticCurveTo(x - 1.5, y - hh * .5, x + s, y - hh); g.quadraticCurveTo(x + 2.5, y - hh * .4, x + 3.5, y + 2); g.fill(); }
  // de petites choses poussent çà et là
  for (let i = Math.ceil((x0 + 20) / 94); i * 94 < x1 - 20; i++) { const r = hasard(i * 3.7 + y * .13), x = i * 94 + r * 40; if (r > .55 || x > b - 14) continue; const s = Math.sin(t * .03 + i) * 2, q = Math.floor(r * 22) % 4; g.lineCap = 'round'; g.strokeStyle = T.herbeF; g.lineWidth = 3;
    if (q === 0) { g.beginPath(); g.moveTo(x, y + 2); g.quadraticCurveTo(x, y - 12, x + s, y - 22); g.stroke(); g.fillStyle = T.herbeC; g.font = '400 30px "Abril Fatface",serif'; g.textAlign = 'center'; g.fillText('*', x + s, y - 8); g.fillStyle = '#ffcc2e'; g.beginPath(); g.arc(x + s, y - 23, 2.6, 0, 7); g.fill(); }
    else if (q === 1) { g.fillStyle = '#fffaf0'; g.fillRect(x - 3, y - 8, 6, 10); g.fillStyle = p.herbe; g.beginPath(); g.arc(x, y - 8, 9, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; for (const [a1, b1] of [[-4, -11], [3, -13], [5, -10]]) { g.beginPath(); g.arc(x + a1, y + b1, 1.5, 0, 7); g.fill(); } }
    else if (q === 2) { g.fillStyle = T.solH; g.beginPath(); g.ellipse(x, y + 1, 12, 8, 0, Math.PI, 0); g.ellipse(x + 13, y + 1, 7, 5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#ffffff30'; g.beginPath(); g.ellipse(x - 3, y - 3, 5, 2, -.3, 0, 7); g.fill(); }
    else { g.fillStyle = T.herbeF; g.font = '400 40px "Abril Fatface",serif'; g.textAlign = 'center'; g.save(); g.translate(x, y + 2); g.rotate(s * .02); g.fillText('”', 0, 18); g.restore(); } }
}
function frange(w, a, b, y) { g.fillStyle = teinte(w).fonce; for (let i = Math.ceil((a + 5) / 15); i * 15 < b - 5; i++) { const r = hasard(i * 1.9 + y); if (r > .7) continue; const x = i * 15; g.beginPath(); g.moveTo(x - 6, y - 1); g.lineTo(x + 6, y - 1); g.lineTo(x + 1, y + 5 + r * 14); g.fill(); } }
function terrain(w) {
  const p = w.pal, T = teinte(w), vx0 = w.cam.x - L / E / 2 - 40, vx1 = w.cam.x + L / E / 2 + 40, vy0 = w.cam.y - H / E - 40, vy1 = w.cam.y + H / E + 40;
  if (w.page.plan) return terrainPlan(w, vx0 + 30, vx1 - 30, w.cam.y - H * w.cam.f / E - 10, w.cam.y + H * (1 - w.cam.f) / E + 10);
  for (const s of w.sols) {
    const a = s.x0 * U, b = s.x1 * U, y = s.y * U, y1 = y + (s.flot || 40) * U; if (b < vx0 || a > vx1) continue;
    if (s.flot) { g.save(); arrondi(a, y, b - a, s.flot * U, 9); g.clip(); } matiereBloc(w, a - .6, y, b + .6, y1, vx0, vx1, vy0, vy1); if (s.flot) g.restore();
    const cote = (x, d) => { const v = w.sols.find(q => q !== s && (d < 0 ? Math.abs(q.x1 - x) < .01 : Math.abs(q.x0 - x) < .01)); return v ? Math.min(y1, v.y * U) : y1; };
    if (!s.flot) { const f = cote(s.x0, -1), e = cote(s.x1, 1); g.fillStyle = '#ffffff1e'; if (f > y) g.fillRect(a, y, 5, f - y); g.fillStyle = '#0000002e'; if (e > y) g.fillRect(b - 8, y, 8, e - y); }
    if (s.noye) { g.fillStyle = '#ffffff14'; g.fillRect(a, y, b - a, 5); continue; }
    herbe(w, a, b, y, vx0, vx1);
  }
  for (const c of w.plafs) { const a = c.x0 * U, b = c.x1 * U, y = c.y * U; if (b < vx0 || a > vx1) continue; matiereBloc(w, a, y - 40 * U, b, y, vx0, vx1, vy0, vy1); g.fillStyle = '#ffffff1e'; g.fillRect(a, vy0, 5, y - vy0); g.fillStyle = '#0000002e'; g.fillRect(b - 8, vy0, 8, y - vy0); g.fillStyle = p.herbe; g.fillRect(a, y - 5, b - a, 5); g.fillStyle = T.herbeF; for (let i = a + 12; i < b - 10; i += 17) { const s = Math.sin(w.t * .03 + i) * 1.5; g.beginPath(); g.moveTo(i - 5, y - 1); g.lineTo(i + 5, y - 1); g.lineTo(i + s, y + 6 + (i * 13 % 11)); g.fill(); } }
}

/* ---------- l'eau : une corde de petits ressorts ---------- */
const PASV = 12;
function vagues(w, e) {
  const n = Math.ceil((e.x1 - e.x0) * U / PASV) + 1; e.hv ??= new Float32Array(n); e.vv ??= new Float32Array(n); if (e.tv === w.t) return; e.tv = w.t; const { hv, vv } = e, y = e.y * U, a = e.x0 * U;
  for (const o of w.obj) { const b = o.b.bounds; if (b.max.x < a || b.min.x > e.x1 * U || b.min.y > y || b.max.y < y) continue; const v = Body.getVelocity(o.b), f = clamp(v.y * .35 + Math.abs(v.x) * .12, -4, 4); if (Math.abs(f) < .15) continue; for (let x = b.min.x; x < b.max.x; x += PASV) { const i = Math.round((x - a) / PASV); if (i >= 0 && i < n) vv[i] += f * .5; } }
  for (let i = 0; i < n; i++) vv[i] = (vv[i] - hv[i] * .03) * .965; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) vv[i] += ((hv[i - 1] ?? hv[i]) + (hv[i + 1] ?? hv[i]) - 2 * hv[i]) * .11; for (let i = 0; i < n; i++) hv[i] = clamp(hv[i] + vv[i], -22, 22);
}
const surface = (w, e, x) => { const q = (x - e.x0 * U) / PASV, i = Math.floor(q), h = e.hv; return e.y * U + (h ? lerp(h[i] || 0, h[i + 1] || 0, q - i) : 0) + Math.sin(x * .045 + w.t * .05) * 3 + Math.sin(x * .021 - w.t * .031) * 2; };
function traceEau(w, e, k = 0) { const a = e.x0 * U, b = e.x1 * U; for (let x = a; x < b; x += PASV) g[x > a || k ? 'lineTo' : 'moveTo'](x, e.gel ? e.y * U : surface(w, e, x)); g.lineTo(b, e.gel ? e.y * U : surface(w, e, b)); }
function eauFond(w, e) {
  const T = teinte(w), a = e.x0 * U, b = e.x1 * U, y = e.y * U, f = e.fond * U, d = g.createLinearGradient(0, y, 0, Math.max(f, y + 60)); if (!e.gel) vagues(w, e); d.addColorStop(0, T.eauC); d.addColorStop(.2, w.pal.eau); d.addColorStop(1, T.eauF); g.globalAlpha = .9; g.fillStyle = d; g.beginPath(); traceEau(w, e); g.lineTo(b, f); g.lineTo(a, f); g.fill();
  g.save(); g.clip(); g.globalAlpha = .1; g.fillStyle = '#fff'; for (let i = 0; i < (b - a) / 90; i++) { const x = a + i * 97 + Math.sin(w.t * .008 + i * 2) * 26, l = 16 + i % 3 * 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.lineTo(x + l - 46, f); g.lineTo(x - 70, f); g.fill(); } g.restore(); g.globalAlpha = 1;
}
function eauDevant(w, e) {
  const a = e.x0 * U, b = e.x1 * U, y = e.y * U, f = e.fond * U; g.fillStyle = w.pal.eau; g.globalAlpha = .34; g.beginPath(); traceEau(w, e); g.lineTo(b, f); g.lineTo(a, f); g.fill(); g.globalAlpha = 1;
  if (e.gel) { g.fillStyle = '#d6f6fb'; g.strokeStyle = ENCRE; g.lineWidth = 3; arrondi(a, y, b - a, .6 * U, 4); g.fill(); g.stroke(); g.fillStyle = '#ffffffa0'; g.fillRect(a + 5, y + 3, b - a - 10, 4); g.strokeStyle = '#fff'; g.beginPath(); for (let x = a + 30; x < b - 20; x += 64) { g.moveTo(x, y + 18); g.lineTo(x + 12, y + 10); } g.stroke(); return; }
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#fffaf0'; g.lineWidth = 4; g.beginPath(); traceEau(w, e); g.stroke(); g.lineWidth = 2.5; for (let j = 1; j < Math.min(4, (f - y) / 34); j++) { g.globalAlpha = .3; for (let x = a + 24 + j * 19; x < b - 50; x += 104) { const yy = y + j * 34 + 6; g.beginPath(); for (let k = 0; k <= 30; k += 6) { const X = x + k + Math.sin(w.t * .02 + j) * 8; g[k ? 'lineTo' : 'moveTo'](X, yy + Math.sin(X * .1 + w.t * .05) * 3); } g.stroke(); } } g.globalAlpha = 1;
}
function laveDevant(w, l) {
  const a = l.x0 * U, b = l.x1 * U, y = l.y * U, f = l.fond * U, Y = x => y + Math.sin(x * .03 + w.t * .03) * 5, d = g.createLinearGradient(0, y, 0, f); d.addColorStop(0, '#ff8a2b'); d.addColorStop(.35, '#ff5a2a'); d.addColorStop(1, '#a8202a'); g.fillStyle = d; g.beginPath(); g.moveTo(a, f); for (let x = a; x < b; x += 10) g.lineTo(x, Y(x)); g.lineTo(b, Y(b)); g.lineTo(b, f); g.globalAlpha = .93; g.fill(); g.globalAlpha = 1;
  g.fillStyle = '#ffcc2e'; for (let i = 0; i < (b - a) / 46 - .4; i++) { const q = (w.t * .006 + i * .37) % 1; g.globalAlpha = (1 - q) * .9; g.beginPath(); g.arc(a + 20 + i * 46, f - 10 - q * (f - y) * .9, 4 + i % 3 * 3, 0, 7); g.fill(); } g.globalAlpha = 1; g.strokeStyle = '#ffe26a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let x = a; x < b; x += 10) g[x > a ? 'lineTo' : 'moveTo'](x, Y(x)); g.lineTo(b, Y(b)); g.stroke();
  for (let x = a + 60; x < b; x += 190) lueur(x, y, 130, '#ff8a2b', .4 + Math.sin(w.t * .04 + x) * .1);
}

/* ---------- ombres et lumières ---------- */
function ombreAuSol(w, x, y, l) { let s = Infinity; for (const q of w.sols) if (!q.mur && x > q.x0 * U && x < q.x1 * U && q.y * U > y - 8) s = Math.min(s, q.y * U); const d = s - y; if (d > 7 * U) return; const k = 1 - d / (7 * U); g.fillStyle = ENCRE; g.globalAlpha = .26 * k; g.beginPath(); g.ellipse(x, s + 2, l * (.35 + .2 * k), 5 * k + 1, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
function ombres(w) { for (const o of w.obj) if (!o.P('fixe') && !o.b.isStatic) ombreAuSol(w, o.b.position.x, o.b.bounds.max.y, Math.min(o.b.bounds.max.x - o.b.bounds.min.x, 6 * U)); if (w.jeu !== 'mort' && !w.monture && !w.lettres) ombreAuSol(w, w.h.position.x, w.h.bounds.max.y, 40); }
function lumieres(w) {
  const p = w.h.position, b = 1 + Math.sin(w.t * .17) * .04 + Math.sin(w.t * .41) * .02, T = teinte(w), k = T.sombre ? 1 : .55;
  if (w.jeu !== 'mort' && !w.lettres) { lueur(p.x, p.y - 4, 135 * b, lueurDe(TENUE), .55 * k); }
  for (const o of w.obj) if (o.P('lumiere') || o.P('feu') || o.feu) lueur(o.b.position.x, o.b.position.y, (110 + Math.max(o.w, o.h) * .7) * b, '#ffb347', .6 * k); else if (o.s.tags.includes('brillant')) lueur(o.b.position.x, o.b.position.y, 60 + o.w * .5, '#ffe9a0', .35 * k);
}
function vignette() { if (LENT) return; g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(FOND.vignette, 0, 0, L, H); }
// des lettres floues passent tout près de l'objectif
function premierPlan(w) {
  if (LENT || w.page.vitrine || H < 520) return; w.page.envers ? g.setTransform(D, 0, 0, -D, 0, D * H) : g.setTransform(D, 0, 0, D, 0, 0); const o = w.cam.x * E * 1.35, esp = 760; g.fillStyle = teinte(w).fonce; g.globalAlpha = .9; g.textAlign = 'center';
  for (let i = Math.floor((o - 200) / esp); i * esp - o < L + 200; i++) { const x = i * esp - o + hasard(i) * 300, s = Math.sin(w.t * .02 + i) * .04; g.save(); g.translate(x, H + 40); g.rotate(s + (hasard(i + 9) - .5) * .5); g.font = `400 ${150 + hasard(i + 3) * 70}px "Abril Fatface",serif`; g.fillText('”(&{?'[((i % 5) + 5) % 5], 0, 34); g.restore(); } g.globalAlpha = 1;
}
