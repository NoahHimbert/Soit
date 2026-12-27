// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Créer une page à la main, et la partager par un lien : toute la page tient dans l'adresse, sans serveur.
const SITE = /github\.io$/.test(location.hostname) || /^(localhost|127\.)/.test(location.hostname) ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://noahhimbert.github.io/Soit/';
const enB64 = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
// Ce qu'on garde d'une page : de quoi la reconstruire, rien de plus.
function brut(p) {
  const r = p.regle || {}, g = {}; if (r.lettre) g.lettre = r.lettre; if (r.lmax) g.lmax = r.lmax; if (r.seul) g.seul = r.seul; if (r.pouv) g.sansVol = true;
  return { titre:p.titre, texte:p.texte, indice:p.indice, pal:p.pal, nuit:p.nuit ? 1 : 0, regle:g, m:p.m.filter(k => k[0] !== 'sol').map(k => k[0] === 'perso' && typeof k[1] === 'object' ? ['perso', { corps:k[1].corps, nom:k[1].nom, dit:k[1].dit, envie:k[1].envie, secret:k[1].secret, besoins:k[1].besoins.map(b => b.n) }] : k) };
}
// p : page ; i : son numéro, ou -1 ; s : { n:prénom, w:nombre de mots, t:temps, l:mots écrits }
function lien(p, i, s) { const o = { s }; if (i >= 0) o.g = i; else if (/^jour/.test(p.id || '')) o.j = p.id.slice(4); else o.p = brut(p); return SITE + '#p=' + enB64(o); }
// Un lien vient de n'importe qui : tout est revérifié avant de servir.
function lireLien(t) {
  const m = /#p=([\w-]{8,6000})/.exec(String(t)); if (!m) return null; let o; try { o = deB64(m[1]); } catch { return null; } if (!o || typeof o !== 'object') return null;
  let p = null, i = -1;
  if (Number.isInteger(o.g) && PAGES[o.g]) { i = o.g; p = PAGES[i]; }
  else if (/^20\d{6}$/.test(o.j)) { const d = new Date(+o.j.slice(0, 4), o.j.slice(4, 6) - 1, +o.j.slice(6)); if (!isNaN(d)) p = pageDuJour(d); }
  else p = validerPage(o.p);
  if (!p) return null;
  const s = o.s && typeof o.s === 'object' ? { n:String(o.s.n || '').replace(/[<>]/g, '').trim().slice(0, 20) || 'Un ami', w:Math.max(0, Math.min(99, Math.round(+o.s.w) || 0)), t:Math.max(1, Math.min(360000, Math.round(+o.s.t) || 1)), l:(Array.isArray(o.s.l) ? o.s.l : []).slice(0, 12).map(x => String(x).slice(0, 40)) } : null;
  return { p, i, s };
}
/* ---------- l'éditeur ---------- */
const BRIQUES = {
  gouffre:{ nom:'Trou', aide:'à franchir', a:6, min:4, max:9, unite:'de large' }, mur:{ nom:'Falaise', aide:'à escalader', a:4, min:2, max:6, unite:'de haut' },
  eau:{ nom:'Lac', aide:'à traverser', a:9, min:6, max:13, unite:'de large' }, pluie:{ nom:'Averse', aide:'qui éteint', a:12, min:8, max:18, unite:'de long' },
  ronces:{ nom:'Ronces', aide:'à couper ou brûler' }, roc:{ nom:'Mur fissuré', aide:'à casser' }, plaque:{ nom:'Dalle', aide:'qui ouvre une porte', a:8, min:4, max:14, unite:'de poids' },
  cle:{ nom:'Clé perchée', aide:'et sa porte' }, noyee:{ nom:'Clé noyée', aide:'au fond de l’eau', a:8, min:6, max:10, unite:'de large' },
  chat:{ nom:'Chat endormi', aide:'qui a faim', m:['bete', 'chat', 'mangeable', 'Ronfle… J’ai faim.'] }, geant:{ nom:'Géant triste', aide:'qui veut du doux', m:['bete', 'geant', 'doux musique', 'Je me sens seul.'] },
  lave:{ nom:'Lave', aide:'pas si terrible', a:9, min:6, max:14, unite:'de large' }, combat:{ nom:'Ennemi', aide:'à vaincre', choix:{ rature:'Rature', tache:'Tache', virgule:'Virgule', gomme:'Gomme', point:'Exclamation', grande:'Grande Rature', stylo:'Stylo rouge', final:'Point final' }, a:'rature' },
  cible:{ nom:'Cible', aide:'à toucher en lançant', a:2, min:2, max:4, unite:'de haut' },
  perso:{ nom:'Personnage', aide:'trois envies à deviner', choix:{ roi:'Le roi', fantome:'Le fantôme', robot:'Le robot', dragonnet:'Le petit dragon', nuage:'Le nuage', loup:'La louve', silence:'Le Silence' }, a:'roi' }
};
const REGLES = { aucune:['Aucune', {}], vol:['Rien qui vole', { sansVol:true }], e:['Pas de lettre E', { lettre:'e' }], a:['Pas de lettre A', { lettre:'a' }], l5:['5 lettres maximum', { lmax:5 }], vivant:['Seulement des êtres vivants', { seul:'vivant' }] };
const DECORS = { aube:'Aube', maree:'Marée', jardin:'Jardin', soir:'Soir', nuit:'Nuit', silence:'Silence', cahier:'Cahier', lave:'Lave', espace:'Espace', foret:'Forêt', cime:'Cimes', glace:'Glace', rubis:'Rubis', or:'Or' };
const deBrique = b => { const B = BRIQUES[b.k]; return B.m || (b.k === 'perso' ? ['perso', b.a] : b.k === 'combat' ? ['combat', [b.a]] : B.a ? [b.k, b.a] : [b.k]); };
const versBrique = m => m[0] === 'bete' ? { k:m[1] === 'chat' ? 'chat' : 'geant' } : m[0] === 'combat' ? (m[1].length === 1 ? { k:'combat', a:m[1][0] } : null) : m[0] === 'perso' ? (typeof m[1] === 'string' ? { k:'perso', a:m[1] } : null) : BRIQUES[m[0]] ? { k:m[0], a:m[1] } : null;
// le profil de la page, vu de loin
function apercu(c, page) {
  const w = monde(page), P = w.pal, L = Math.max(300, c.clientWidth || 600), H = 170, R = 2; c.width = L * R; c.height = H * R; const k = c.getContext('2d'); k.scale(R, R); k.fillStyle = P.ciel; k.fillRect(0, 0, L, H); k.fillStyle = P.soleil; k.beginPath(); k.arc(L * .8, 52, 34, 0, 7); k.fill();
  if (page.plan) { const e = Math.min(L / w.large, H / page.plan.length), ox = (L - w.large * e) / 2, oy = (H - page.plan.length * e) / 2 - (w.haut + 3) * e; const boite = (q, y1) => k.fillRect(ox + q.x0 * e, oy + (q.y0 ?? q.y) * e, (q.x1 - q.x0) * e + .5, (y1 - (q.y0 ?? q.y)) * e + .5); k.fillStyle = P.sol; for (const q of w.blocs) boite(q, q.y1); k.fillStyle = P.herbe; for (const q of w.unis) boite(q, q.y + .5); return; }
  const s = w.sols.filter(q => !q.mur), haut = Math.min(-5.5, ...s.map(q => q.y - 5.2)), bas = 2.5, e = Math.min(L / (w.fin + 1), H / (bas - haut)), ox = (L - w.fin * e) / 2, X = x => ox + x * e, Y = y => H - (bas - y) * e;
  for (const q of w.eaux) { k.fillStyle = P.eau; k.fillRect(X(q.x0), Y(q.y), (q.x1 - q.x0) * e, H); }
  for (const q of w.pluies) { k.strokeStyle = P.sol; k.lineWidth = 1.5; for (let x = q.x0 + .4; x < q.x1; x += .9) { k.beginPath(); k.moveTo(X(x), 6 + (x * 37 % 20)); k.lineTo(X(x - .3), Y(q.y) - 6 - (x * 53 % 16)); k.setLineDash([5, 7]); k.stroke(); } k.setLineDash([]); }
  k.fillStyle = P.sol; if (s[0]) k.fillRect(0, Y(-5), X(0), H); k.fillRect(X(w.fin), Y(s.at(-1).y - 5), L, H);
  for (const q of s) { if (q.noye) { k.fillRect(X(q.x0), Y(q.y), (q.x1 - q.x0) * e + .6, H); continue; } k.fillStyle = P.sol; k.fillRect(X(q.x0), Y(q.y), (q.x1 - q.x0) * e + .6, q.flot ? .7 * e : H); k.fillStyle = P.herbe; k.fillRect(X(q.x0), Y(q.y), (q.x1 - q.x0) * e + .6, 2.5); k.fillStyle = P.sol; }
  for (const q of w.plafs) k.fillRect(X(q.x0), 0, (q.x1 - q.x0) * e, Y(q.y));
  k.fillStyle = '#2b8a55'; for (const q of w.ronces) k.fillRect(X(q.x0), Y(q.y0), (q.x1 - q.x0) * e, (q.y - q.y0) * e); k.fillStyle = P.mi; for (const q of w.rocs) k.fillRect(X(q.x0), Y(q.y0), (q.x1 - q.x0) * e, (q.y - q.y0) * e);
  k.fillStyle = P.herbe; for (const q of w.portes) k.fillRect(X(q.x0), Y(q.y0), (q.x1 - q.x0) * e, (q.y - q.y0) * e); k.fillStyle = '#ffcc2e'; for (const q of w.plaques) k.fillRect(X(q.x0), Y(q.y) - 4, (q.x1 - q.x0) * e, 6); for (const q of w.cles) { k.strokeStyle = ENCRE; k.lineWidth = 2; k.beginPath(); k.arc(X(q.x), Y(q.y), 5, 0, 7); k.fill(); k.stroke(); }
  for (const q of w.laves) { k.fillStyle = '#ff5a2a'; k.fillRect(X(q.x0), Y(q.y), (q.x1 - q.x0) * e, (q.fond - q.y) * e); }
  for (const q of w.mires) { k.strokeStyle = ENCRE; k.lineWidth = 2; k.beginPath(); k.moveTo(X(q.x), Y(q.y)); k.lineTo(X(q.x), Y(w.sols.find(s => !s.mur && q.x >= s.x0 && q.x < s.x1).y)); k.stroke(); for (const [c, r] of [['#fffaf0', 1], ['#e8402f', .7], ['#fffaf0', .35]]) { k.fillStyle = c; k.beginPath(); k.ellipse(X(q.x), Y(q.y), q.r * e * r * .7, q.r * e * r, 0, 0, 7); k.fill(); } }
  for (const n of w.enn) { const s = n.E, y = s.vole ? n.z.y - 5 : n.z.y - s.h / 2; k.save(); k.translate(X(n.x0), Y(y)); k.scale(e / 40, e / 40); peindreEnnemi(k, { ...n, b:null }, 40); k.restore(); }
  for (const b of w.betes) { if (b.perso) { const im = sprite((PERSOS[b.perso.corps] || PERSOS.fantome).spec), h = 4.4 * e, l = h * im.width / im.height; k.drawImage(im, X((b.x0 + b.x1) / 2) - l / 2, Y(b.y) - h, l, h); } else { k.fillStyle = b.qui === 'chat' ? '#ff9a3c' : '#7d6bd0'; k.strokeStyle = ENCRE; k.lineWidth = 2; k.beginPath(); k.ellipse(X((b.x0 + b.x1) / 2), Y(b.y), (b.x1 - b.x0) / 2 * e, b.h * .95 * e, 0, Math.PI, 0); k.fill(); k.stroke(); } }
  const lx = X(w.lampe.x), ly = Y(w.lampe.y); k.fillStyle = P.sol; k.fillRect(lx - 1.5, ly - 4 * e, 3, 4 * e); k.fillStyle = '#ffe26a'; k.fillRect(lx - .5 * e, ly - 4.3 * e, e, 1.2 * e); k.save(); k.translate(X(1.8), Y(0)); k.scale(e / 40, e / 40); peindreBraise(k, { t:40, pen:0, dir:1, cl:1 }, TENUE); k.restore();
  if (page.nuit) { k.fillStyle = '#08041899'; k.fillRect(0, 0, L, H); }
}
