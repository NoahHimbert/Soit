// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Les pages dessinées case par case, et les mouvements qui vont avec : double saut, élan, accroche, piqué.
//
// Légende d'un plan (une lettre = une case) :
//  # bloc plein   = passerelle (on passe par dessous, Bas pour descendre)   ~ passerelle qui s'effrite
//  ^ v < > piques (posés au sol, au plafond, contre le mur de droite, contre le mur de gauche)
//  o ressort   | courant d'air   B brique à casser (piqué ou élan)   w eau   l lave
//  * étincelle   A enluminure   g goutte d'encre   P bougie   S départ   E lampe
//  R rature   T tache   V virgule   X exclamation   G gomme
const MOUV = { double:'Double saut', elan:'Élan', mur:'Accroche', pique:'Piqué' };
const DUR = '#', MONSTRES = { R:'rature', T:'tache', V:'virgule', X:'point', G:'gomme' };

function blocFixe(w, x0, y0, x1, y1, plus = {}) {
  const b = Bodies.rectangle((x0 + x1) / 2 * U, (y0 + y1) / 2 * U, (x1 - x0) * U, (y1 - y0) * U, { isStatic:true, friction:.8, collisionFilter:{ group:0, category:TERRE, mask:LIBRE | PASSE | CHAIR } });
  Composite.add(w.eng.world, b); return Object.assign(b, plus);
}
// une passerelle ne porte Braise que si ses pieds sont au-dessus
function passerelle(w, x0, x1, y, plus = {}) {
  const b = blocFixe(w, x0, y, x1, y + .36, { mince:1, traverse:1 }); b.collisionFilter.mask = LIBRE | PASSE;
  const u = { x0, x1, y, b, ...plus }; w.unis.push(u); return u;
}
// Regroupe les cases voisines en rectangles : moins de corps, et pas d'accroc sur les joints.
function rectangles(P, test) {
  const vu = new Set(), l = [];
  P.forEach((r, j) => { for (let i = 0; i < r.length; i++) {
    if (vu.has(i + ',' + j) || !test(r[i])) continue; let a = i; while (a < r.length && test(r[a]) && !vu.has(a + ',' + j)) a++;
    let b = j + 1; for (; b < P.length; b++) { let ok = true; for (let k = i; k < a && ok; k++) ok = test(P[b][k]) && !vu.has(k + ',' + b); if (!ok) break; }
    for (let q = j; q < b; q++) for (let k = i; k < a; k++) vu.add(k + ',' + q); l.push([i, j, a, b]);
  } }); return l;
}
const suites = (P, c) => { const l = []; P.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === c) { let a = i; while (r[a] === c) a++; l.push([i, a, j]); i = a; } }); return l; };

function ajouterPlan(w, P, y0) {
  const W = Math.max(...P.map(r => r.length)); P = P.map(r => r.padEnd(W)); const Y = j => j + y0, en = (i, j) => (P[j] || '')[i];
  const plein = (i, j) => { const k = i < 0 || i >= W ? DUR : j < 0 ? ' ' : en(i, Math.min(j, P.length - 1)); return k === DUR; };
  for (const [a, b, c, d] of rectangles(P, k => k === DUR)) {
    const e = { x0:a, x1:c, y0:Y(b), y1:Y(d), hauts:[], bas:[], gau:[], dro:[] };
    const bords = (n0, n1, libre, vers) => { for (let i = n0; i < n1; i++) if (libre(i)) { let k = i; while (k < n1 && libre(k)) k++; vers.push([i, k]); i = k; } };
    bords(a, c, i => !plein(i, b - 1), e.hauts); bords(a, c, i => d < P.length && !plein(i, d), e.bas);
    bords(b, d, j => !plein(a - 1, j), e.gau); bords(b, d, j => !plein(c, j), e.dro); e.gau = e.gau.map(q => q.map(Y)); e.dro = e.dro.map(q => q.map(Y));
    e.b = blocFixe(w, a, Y(b), c, Y(d)); w.blocs.push(e); w.sols.push({ x0:a, x1:c, y:Y(b), flot:d - b, plan:1 });
  }
  for (const [a, b, j] of suites(P, '=')) { const u = passerelle(w, a, b, Y(j)); w.sols.push({ x0:a, x1:b, y:Y(j), flot:.36, plan:1 }); u.sorte = 'bois'; }
  for (const [a, b, j] of suites(P, '~')) passerelle(w, a, b, Y(j), { frag:1, usure:0 });
  for (const [a, b, j] of suites(P, '^')) w.piques.push({ x0:a, x1:b, y0:Y(j) + .5, y:Y(j) + 1, s:'^' });
  for (const [a, b, j] of suites(P, 'v')) w.piques.push({ x0:a, x1:b, y0:Y(j), y:Y(j) + .5, s:'v' });
  for (const s of '<>') for (const [a, b, c, d] of rectangles(P, k => k === s)) w.piques.push({ x0:s === '<' ? a + .5 : a, x1:s === '<' ? c : c - .5, y0:Y(b), y:Y(d), s });
  for (const [a, b, c, d] of rectangles(P, k => k === '|')) w.vents.push({ x0:a, x1:c, y0:Y(b), y:Y(d) });
  for (const [a, b, c, d] of rectangles(P, k => k === 'w')) w.eaux.push({ x0:a, x1:c, y:Y(b) + .35, fond:Y(d), gel:0, plan:1 });
  for (const [a, b, c, d] of rectangles(P, k => k === 'l')) w.laves.push({ x0:a, x1:c, y:Y(b) + .35, fond:Y(d), plan:1 });
  P.forEach((r, j) => { for (let i = 0; i < W; i++) {
    const c = r[i], x = i + .5, y = Y(j) + 1;
    if (c === 'o') w.ressorts.push({ x, y, t:0 });
    else if (c === 'B') { const q = { x0:i, x1:i + 1, y0:y - 1, y, vue:(i * 7 + j * 3) % 4 }; q.b = blocFixe(w, i, y - 1, i + 1, y); w.briques.push(q); }
    else if (c === '*') w.pieces.push({ x, y:y - .5, i:w.pieces.length });
    else if (c === 'A') w.enls.push({ x, y:y - .5, i:w.enls.length });
    else if (c === 'g') w.encres.push({ x, y:y - .5 });
    else if (c === 'P') w.bougies.push({ x, y, on:0 });
    else if (c === 'E') w.lampe = { x, y, on:0 };
    else if (MONSTRES[c]) { let a = i, b = i + 1; const libre = k => k >= 0 && k < W && !plein(k, j) && (plein(k, j + 1) || '=~B'.includes(en(k, j + 1) || ' ')); while (libre(a - 1)) a--; while (libre(b)) b++; creerEnnemi(w, MONSTRES[c], x, { x0:a, x1:b, y, plan:1 }); }
  } });
  return W;
}
function poserMobiles(w, q, y0) {
  for (const [x, y, l, dx, dy, t, ph = 0] of q.mob || []) passerelle(w, x, x + l, y + y0, { mob:{ dx, dy, t:t * 60, ph }, ox:x, oy:y + y0, l, sorte:'mob' });
  for (const [x, y, r, dx, dy, t, ph = 0] of q.scies || []) w.scies.push({ ox:x, oy:y + y0, r, dx, dy, t:t * 60, ph, x, y:y + y0 });
  for (const [a, b, c, d, t, on, ph = 0] of q.traits || []) w.traits.push({ x0:a, y0:b + y0, x1:c, y1:d + y0, t:t * 60, on, ph });
}
function construirePlan(w, page, bloc) {
  const P = page.plan, dep = P.findIndex(r => r.includes('S')), y0 = -dep - 1, W = ajouterPlan(w, P, y0), haut = y0 - 3, bas = y0 + P.length;
  w.haut = haut; w.basP = bas; w.depart = { x:P[dep].indexOf('S') + .5, y:0 }; w.retours.push(w.depart); w.large = W;
  bloc(-3, haut - 60, 0, bas + 30, { lisse:1 }); bloc(W, haut - 60, W + 3, bas + 30, { lisse:1 });
  poserMobiles(w, page, y0);
  for (const [k, ...q] of page.choses || []) {
    if (k === 'ronces') w.ronces.push({ x0:q[0], x1:q[1], y0:q[2] + y0, y:q[3] + y0 });
    else if (k === 'roc') w.rocs.push({ x0:q[0], x1:q[1], y0:q[2] + y0, y:q[3] + y0 });
    else if (k === 'autel') { const [x, y, veut, txt, px0, px1, py0, py1] = q, a = { x, y:y + y0, veut:veut.split(' '), txt, o:0 }; w.autels.push(a); w.portes.push({ x0:px0, x1:px1, y0:py0 + y0, y:py1 + y0, o:0, autel:a }); }
    else if (k === 'dalle') { const [x0, x1, y, besoin, px0, px1, py0, py1] = q, p = { x0, x1, y:y + y0, besoin, poids:0 }; w.plaques.push(p); w.portes.push({ x0:px0, x1:px1, y0:py0 + y0, y:py1 + y0, o:0, plaque:p }); }
    else if (k === 'pluie') w.pluies.push({ x0:q[0], x1:q[1], y:q[2] + y0 });
  }
  if (page.monte) w.maree = { y:bas + 3, v:page.monte, on:0 };
  if (page.tour) w.tour = { haut:y0, max:0, n:0, der:-1 };
  if (!w.lampe) w.lampe = { x:-99, y:99, on:0 }; // la tour n'en a pas
  w.encre = page.encre ?? null; w.encre0 = w.encre;
  return W;
}

/* ---------- une petite étape avant de bouger ---------- */
const va = (m, t) => (1 - Math.cos((t / m.t + m.ph) * Math.PI * 2)) / 2;
const dessusDe = (w, b) => w.obj.filter(o => o !== w.porte && !o.b.isStatic && o.b.bounds.max.y > b.bounds.min.y - 6 && o.b.bounds.max.y < b.bounds.min.y + 14 && o.b.position.x > b.bounds.min.x - 8 && o.b.position.x < b.bounds.max.x + 8);
function avantPlan(w) {
  const h = w.h;
  for (const u of w.unis) {
    if (u.mob) { // les passerelles qui voyagent emportent ce qu'elles portent
      const m = u.mob, k = va(m, w.t), x = (u.ox + u.l / 2 + m.dx * k) * U, y = (u.oy + .18 + m.dy * k) * U, dx = x - u.b.position.x, dy = y - u.b.position.y;
      if (w.t > 1) { if (w.sur === u.b && w.jeu === 'libre' && !w.monture) Body.setPosition(h, { x:h.position.x + dx, y:h.position.y + dy }); for (const o of dessusDe(w, u.b)) Body.setPosition(o.b, { x:o.b.position.x + dx, y:o.b.position.y + dy }); }
      Body.setPosition(u.b, { x, y });
    }
    const pieds = h.bounds.max.y, haut = u.b.bounds.min.y, tenu = !u.b.traverse;
    const porte = !u.casse && !w.chute && (tenu ? pieds < haut + 21 : pieds < haut + 3); if (porte === tenu) continue;
    u.b.traverse = porte ? 0 : 1; u.b.collisionFilter.mask = LIBRE | PASSE | (porte ? CHAIR : 0);
  }
  if (w.chute) w.chute--;
}
// Ce que les mouvements changent. Renvoie vrai quand ils ont décidé de tout.
function elans(w, h, v, dx, sol, l, so) {
  const A = w.apt, saute = w.saut > 0; w.glisse = 0;
  if (w.vElan) w.vElan--; if (w.vPique) w.vPique--; if (w.repos) w.repos--;
  if (sol) { w.sauts = 1; w.elanOk = 1; w.murDernier = 0; w.sur = so.find(b => b.mince) || so[0] || null; } else w.sur = null;
  if (w.vPique && sol && w.sur && w.sur.mince) { w.chute = 12; w.vPique = 0; w.sol = false; w.coyote = 0; Body.setVelocity(h, { x:v.x, y:2 }); return true; }
  // l'élan
  if (w.elan > 0) {
    w.elan--; w.saut0 = 0; const av = h.position.x + w.elanDir * (HW / 2 + 9);
    for (const q of w.briques) if (!q.casse && av > q.x0 * U - 4 && av < q.x1 * U + 4 && h.bounds.max.y > q.y0 * U + 4 && h.bounds.min.y < q.y * U - 4) brique(w, q);
    if (w.t % 2 === 0) w.traces.push({ x:h.position.x, y:h.position.y + HH / 2, t:14, dir:w.dir });
    if (saute && (sol || w.coyote)) { w.elan = 0; w.saut = 0; w.coyote = 0; Body.setVelocity(h, { x:w.elanDir * 7.4, y:-6.6 }); w.verrou = 9; w.vmur = w.elanDir * 7.4; ev.son('saut'); effet(w, 'saut'); return true; }
    if (!w.elan) { Body.setVelocity(h, { x:w.elanDir * 4.6, y:-w.g0 }); return true; }
    Body.setVelocity(h, { x:w.elanDir * 10.4, y:-w.g0 }); return true;
  }
  if (A.has('elan') && w.vElan && w.elanOk && !w.repos) { w.vElan = 0; w.elanOk = 0; w.elan = 11; w.repos = 22; w.elanDir = dx || w.dir; w.pique = 0; w.verrou = 0; w.coyote = Math.min(w.coyote, 3); ev.son('elan'); effet(w, 'elan'); if (!DOUX) w.secousse = Math.max(w.secousse, 3); Body.setVelocity(h, { x:w.elanDir * 10.4, y:-w.g0 }); return true; }
  // le piqué
  if (w.pique) {
    if (sol) { w.pique = 0; onde(w); }
    else { w.pique++; const x = h.position.x, y = h.bounds.max.y; for (const q of w.briques) if (!q.casse && x + HW / 2 > q.x0 * U && x - HW / 2 < q.x1 * U && y + 16 > q.y0 * U && y < q.y * U) brique(w, q); if (w.t % 2 === 0) w.traces.push({ x, y:h.position.y + HH / 2, t:9, dir:w.dir }); Body.setVelocity(h, { x:lerp(v.x, dx * 1.6, .2), y:12.8 }); return true; }
  }
  if (A.has('pique') && w.vPique && !sol && !w.grimpe && !w.coyote) { w.vPique = 0; w.pique = 1; w.verrou = 0; ev.son('pique'); Body.setVelocity(h, { x:0, y:9 }); return true; }
  // l'accroche : on glisse contre un mur, et on peut en repartir, une fois par côté
  if (A.has('mur') && !sol) {
    let c = 0; for (const s of dx ? [dx, -dx] : [1, -1]) if (!c && touche(w, w.flanc, h.position.x + s * (HW / 2 + 3), h.position.y + 2, l).some(k => { const b = (k.bodyA === w.flanc ? k.bodyB : k.bodyA).parent; return b.isStatic && !b.mince && !b.lisse && !b.obj; })) c = s;
    if (c) { w.murC = c; w.murT = 7; } else if (w.murT) w.murT--;
    if (saute && !w.coyote && w.murT && w.murDernier !== w.murC) { const s = w.murC; w.saut = 0; w.murT = 0; w.murDernier = s; w.sauts = 1; w.elanOk = 1; w.verrou = 11; w.vmur = -s * 4.7; w.dir = -s; w.pique = 0; ev.son('saut'); effet(w, 'mur', s); Body.setVelocity(h, { x:w.vmur, y:-6.9 }); return true; }
    if (c && dx === c && v.y > 1.2) { w.glisse = c; w.vy0 = 0; if (w.t % 6 === 0) eclats(w, h.position.x + c * HW / 2, h.position.y, 1, ['#fffaf0'], 1.2); Body.setVelocity(h, { x:dx * 1.5, y:Math.min(v.y, 1.9) }); return true; }
  }
  // le double saut
  if (A.has('double') && saute && !sol && !w.coyote && w.sauts > 0) { w.sauts--; w.saut = 0; w.verrou = 0; ev.succ('double'); ev.son('double'); effet(w, 'saut'); w.vrille = 16; w.ressort = 0; Body.setVelocity(h, { x:lerp(v.x, dx * 3.5, .5), y:-6.7 }); return true; }
  if (w.verrou > 0) { w.verrou--; Body.setVelocity(h, { x:w.vmur, y:!T.h && v.y < -3 ? v.y * .86 : v.y }); return true; }
  return false;
}
function brique(w, q) { q.casse = 1; Composite.remove(w.eng.world, q.b); ev.son('casse'); w.secousse = Math.max(w.secousse, 7); eclats(w, (q.x0 + .5) * U, (q.y - .5) * U, 12, [w.pal.mi, w.pal.loin, ENCRE], 5); }
function onde(w) {
  const h = w.h, x = h.position.x, y = h.bounds.max.y; w.ecrase = .45; w.secousse = Math.max(w.secousse, 9); ev.son('onde'); w.ondes.push({ x, y, t:0 }); effet(w, 'onde');
  for (const e of [...w.enn]) if (!e.mort && Math.abs(e.b.position.x - x) < 2.6 * U && Math.abs(e.b.position.y - y) < 2 * U) coup(w, e, 2, 'choc', null, 20);
  for (const o of w.obj) if (!o.b.isStatic && o.poids < 6 && dist(o.b.position, h.position) < 2.6 * U) Body.setVelocity(o.b, { x:Math.sign(o.b.position.x - x) * 2, y:-4 });
}
// Les petites gerbes au saut, à l'élan, au piqué : leur forme dépend de la tenue
function effet(w, quoi, s = 0) {
  const h = w.h, x = h.position.x + s * HW / 2, y = quoi === 'elan' ? h.position.y : h.bounds.max.y, E = EFFETS[TENUE.e] || EFFETS.rien, n = quoi === 'onde' ? 14 : 8;
  for (let i = 0; i < n; i++) { const a = quoi === 'elan' ? Math.PI + (Math.random() - .5) * 1.1 : quoi === 'onde' ? (i % 2 ? Math.PI : 0) + (Math.random() - .5) * .5 : Math.PI / 2 + (Math.random() - .5) * 2.4, f = 1.5 + Math.random() * 3, k = E.p ? E.p[i % E.p.length] : null, d = quoi === 'elan' ? w.dir : 1;
    w.part.push({ x, y, vx:Math.cos(a) * f * d, vy:Math.sin(a) * f * (quoi === 'onde' ? .4 : .7) - (quoi === 'onde' ? 1 : 0), c:k ? k[1] : ['#fffaf0', '#ffe26a', '#ff9a2b'][i % 3], txt:k ? k[0] : undefined, r:k ? 14 + Math.random() * 10 : 2 + Math.random() * 4, t:k ? 44 : 26, g:.05 }); }
}

/* ---------- la tour : des étages tirés au sort, posés les uns sur les autres ---------- */
const retourne = c => { const W = Math.max(...c.p.map(r => r.length)); return { ...c, p:c.p.map(r => [...r.padEnd(W)].reverse().map(k => k === '<' ? '>' : k === '>' ? '<' : k).join('')), mob:(c.mob || []).map(([x, y, l, dx, dy, t, ph]) => [W - x - l, y, l, -dx, dy, t, ph]), scies:(c.scies || []).map(([x, y, r, dx, dy, t, ph]) => [W - x, y, r, -dx, dy, t, ph]), traits:(c.traits || []).map(([a, b, d, e, t, on, ph]) => [W - a, b, W - d, e, t, on, ph]) }; };
function majTour(w) {
  const q = w.tour, y = w.h.position.y / U; q.max = Math.max(q.max, Math.floor(-y - HH / U / 2));
  while (q.haut > y - 24) {
    const niv = Math.min(3, 1 + q.n / 4), l = ETAGES.filter((e, i) => e.niv <= niv && e.niv >= niv - 2.2 && i !== q.der && i !== q.der2), c = l[Math.floor(Math.random() * l.length)]; q.der2 = q.der; q.der = ETAGES.indexOf(c); const e = Math.random() < .5 ? c : retourne(c); q.haut -= e.p.length; ajouterPlan(w, e.p, q.haut); poserMobiles(w, e, q.haut); q.n++;
    if (q.n % 5 === 0) { w.pal = PALETTES[['foret', 'cime', 'soir', 'glace', 'nuit', 'rubis', 'espace'][(q.n / 5) % 7]]; w.flash = { x:w.h.position.x, y:w.h.position.y, t:10 }; }
  }
  if (w.maree) w.maree.v = Math.min(2.6, .75 + q.max * .0065);
  if (w.t % 60 === 0) { const b = (w.maree ? w.maree.y : 0) + 8, jeter = (l, y) => { for (let i = l.length; i--;) if (y(l[i]) > b) { if (l[i].b) Composite.remove(w.eng.world, l[i].b); l.splice(i, 1); } }; for (const l of [w.blocs, w.unis, w.briques, w.piques, w.vents, w.ressorts, w.pieces, w.encres, w.enls, w.scies, w.traits, w.sols]) jeter(l, q => q.y0 ?? q.y ?? q.oy); for (const e of w.enn) if (!e.mort && e.z.y > b) { e.mort = 1; Composite.remove(w.eng.world, e.b); } w.enn = w.enn.filter(e => !e.mort); }
  if (w.t % 10 === 0) ev.tour?.(w);
}

/* ---------- ce qui se touche ---------- */
const dansRect = (b, r, m = 0) => b.max.x > r.x0 * U + m && b.min.x < r.x1 * U - m && b.max.y > r.y0 * U + m && b.min.y < r.y * U - m;
function apresPlan(w) {
  const h = w.h, B = h.bounds, p = h.position, v = Body.getVelocity(h), libre = w.jeu === 'libre';
  for (const t of w.traces) t.t--; if (w.traces.length && w.traces[0].t <= 0) w.traces.shift();
  for (const o of w.ondes) o.t++; if (w.ondes.length && w.ondes[0].t > 20) w.ondes.shift();
  if (w.vrille) w.vrille--;
  for (const u of w.unis) if (u.frag) { // tremble, tombe, revient
    if (u.casse) { u.tombe += 1; if (--u.casse <= 0) { u.casse = 0; u.usure = 0; } }
    else if (u.usure || (w.sur === u.b && libre && w.sol)) { if (!u.usure) ev.son('craque'); if (++u.usure > 26) { u.casse = 170; u.tombe = 0; u.b.traverse = 1; u.b.collisionFilter.mask = 0; eclats(w, (u.x0 + u.x1) / 2 * U, (u.y + .2) * U, 8, [w.pal.mi, '#fffaf0'], 3); } }
    if (!u.casse && u.b.traverse && u.b.collisionFilter.mask === 0) u.b.collisionFilter.mask = LIBRE | PASSE;
  }
  for (const s of w.scies) { const k = va(s, w.t); s.y0 = s.oy; s.x = s.ox + s.dx * k; s.y = s.oy + s.dy * k; }
  for (const t of w.traits) { const c = (w.t / t.t + t.ph) % 1; t.actif = c < t.on; t.avis = c > .82; }
  for (const r of w.ressorts) if (r.t) r.t *= .9;
  for (const e of w.enn) if (e.saute) e.saute--;
  if (w.boite?.encre !== w.encre) { w.boite = { encre:w.encre }; ev.encre?.(w); }
  if (!libre) return;
  const dedans = (x, y, r) => Math.hypot(x * U - p.x, y * U - p.y) < r * U;
  for (const q of w.pieces) if (!q.pris && dedans(q.x, q.y, .85 + (w.monture ? .6 : 0))) { q.pris = 1; w.serie = w.t - (w.tPiece || -99) < 70 ? (w.serie || 0) + 1 : 0; w.tPiece = w.t; ev.son('piece', w.serie); eclats(w, q.x * U, q.y * U, 6, ['#ffcc2e', '#fffaf0'], 3, .02); ev.piece?.(w, q); }
  for (const q of w.enls) if (!q.pris && dedans(q.x, q.y, 1)) { q.pris = 1; ev.son('enlum'); w.flash = { x:q.x * U, y:q.y * U, t:12 }; eclats(w, q.x * U, q.y * U, 30, ['#ffcc2e', '#e8402f', '#fffaf0'], 7, .03); ev.enlum?.(w, q); }
  for (const q of w.encres) if (!q.pris && w.encre !== null && dedans(q.x, q.y, .9)) { q.pris = 1; w.encre++; ev.son('encre'); eclats(w, q.x * U, q.y * U, 14, ['#2f6fd0', '#8adcec', '#fffaf0'], 5); crier(w, '+1 mot', q.x * U, q.y * U - 20, '#8adcec', 26); }
  for (const q of w.bougies) if (!q.on && Math.abs(q.x * U - p.x) < .8 * U && p.y > (q.y - 2.4) * U && p.y < q.y * U + 4) { q.on = 1; w.retour = q; ev.son('bougie'); eclats(w, q.x * U, (q.y - 1.3) * U, 18, ['#ffcc2e', '#ff9a2b', '#fffaf0'], 4, -.02); ev.bougie?.(w, q); }
  if (!w.monture) {
    for (const r of w.ressorts) if (Math.abs(r.x * U - p.x) < .72 * U && B.max.y > (r.y - .5) * U && B.max.y < r.y * U + 10 && v.y > -1) { const fort = w.pique > 0; w.pique = 0; w.elan = 0; w.verrou = 0; w.sauts = 1; w.elanOk = 1; w.murDernier = 0; r.t = 1; w.ressort = 1; w.coyote = 0; w.sol = false; ev.son('boing'); Body.setPosition(h, { x:p.x, y:(r.y - .55) * U - HH / 2 }); Body.setVelocity(h, { x:v.x, y:fort ? -13.4 : -11.4 }); effet(w, 'saut'); break; }
    for (const r of w.vents) if (dansRect(B, r)) { w.pique = 0; if (!w.elan) Body.setVelocity(h, { x:v.x, y:Math.max(v.y - .62, T.b ? 2 : -5.4) }); w.sauts = 1; w.ressort = 1; w.porteAir = w.t; }
    for (const q of w.piques) if (dansRect(B, q, 7)) return mourir(w, auPif(['Accent mal placé.', 'Ça pique, un circonflexe.', 'Attention aux accents.']));
    for (const t of w.traits) if (t.actif && segment(t, p)) return mourir(w, 'Barré d’un trait.');
  }
  for (const s of w.scies) if (Math.hypot(s.x * U - p.x, s.y * U - p.y) < s.r * U + HW * .36) return mourir(w, 'Renvoyé en note de bas de page.');
  for (const r of w.ressorts) for (const o of w.obj) if (!o.b.isStatic && o !== w.porte && Math.abs(r.x * U - o.b.position.x) < U && o.b.bounds.max.y > (r.y - .5) * U && o.b.bounds.max.y < r.y * U + 12 && Body.getVelocity(o.b).y > .5) { r.t = 1; Body.setVelocity(o.b, { x:Body.getVelocity(o.b).x, y:-9 }); ev.son('boing'); }
  for (const q of w.briques) if (!q.casse) for (const o of w.obj) if (o !== w.porte && boites(gonfle(o.b.bounds, 6), { min:{ x:q.x0 * U, y:q.y0 * U }, max:{ x:q.x1 * U, y:q.y * U } }) && (o.P('perce') || o.choc * Math.max(o.v0 || 0, o.v1 || 0) > 24)) { brique(w, q); break; }
  // un mot posé sur l'autel ouvre la porte
  for (const a of w.autels) { a.o = lerp(a.o, a.ok ? 1 : 0, .06); if (!a.ok) for (const o of w.obj) if (o !== w.porte && o.ne > 12 && Math.abs(o.b.position.x - a.x * U) < 2 * U + o.w / 2 && o.b.bounds.max.y > (a.y - 3.2) * U && o.b.bounds.min.y < a.y * U) { if (a.veut.some(k => o.P(k) || o.s.tags.includes(k) || o.s.mat === k)) { a.ok = 1; ev.son('dalle'); ev.son('coeur'); eclats(w, a.x * U, (a.y - 1.5) * U, 40, ['#ffcc2e', '#fffaf0', '#8adcec'], 7, -.01); crier(w, 'Oui !', a.x * U, (a.y - 3) * U, '#ffcc2e', 40); break; } else if (!o.vuA) { o.vuA = 1; crier(w, 'Pas ça', a.x * U, (a.y - 2.6) * U, '#c9bdd8', 26); ev.son('non'); } } }
  // sauter sur la tête d'une rature
  if (w.apt.size && !w.monture && !w.elan) for (const e of w.enn) if (!e.mort && !e.E.boss && !e.saute && (v.y > 1.5 || w.pique) && B.max.y < e.b.position.y + 8 && boites(gonfle(e.b.bounds, 6), B)) { const f = w.pique > 0; e.saute = 24; w.pique = 0; ev.succ('pietine'); coup(w, e, f ? 3 : 1.4, 'choc', null, 8); w.sauts = 1; w.elanOk = 1; w.ressort = 1; Body.setVelocity(h, { x:v.x, y:T.h ? -8.6 : -6.4 }); return; }
  if (w.maree) { const m = w.maree; if (!m.on && (T.g || T.d || T.h)) m.on = 1; if (m.on) { const ec = m.y - p.y / U; m.y -= m.v / 60 * (1 + clamp((ec - 9) / 7, 0, 3)); } if (B.max.y > m.y * U + 12) { ev.son('plouf'); return mourir(w, 'Bu par l’encre.'); } for (const o of [...w.obj]) if (o.b.bounds.min.y > (m.y + 2) * U) oter(w, o, [ENCRE]); }
  if (p.y > (w.basP + 2) * U) mourir(w, 'Tombé de la page.');
  if (w.tour) majTour(w);
}
const auPif = l => l[Math.floor(Math.random() * l.length)];
const segment = (t, p) => { const ax = t.x0 * U, ay = t.y0 * U, dx = t.x1 * U - ax, dy = t.y1 * U - ay, k = clamp(((p.x - ax) * dx + (p.y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.abs(ax + dx * k - p.x) < HW * .42 && Math.abs(ay + dy * k - p.y) < HH * .42; };
// L'élan et le piqué se demandent au clavier ou au pouce ; on garde l'envie quelques images, comme pour le saut.
const veut = (w, k) => { if (k === 'elan') w.vElan = 8; else w.vPique = 8; };

/* ---------- dessin ---------- */
function terrainPlan(w, vx0, vx1, vy0, vy1) {
  const p = w.pal, voir = q => q.x1 * U > vx0 && q.x0 * U < vx1 && ((q.y1 ?? q.y) + (q.y1 === w.basP ? 24 : 0)) * U > vy0 && q.y0 * U < vy1;
  // hors de la page : la reliure
  g.fillStyle = teinte(w).fonce; if (vx0 < 0) g.fillRect(vx0 - 4, vy0 - 4, -vx0 + 4.6, vy1 - vy0 + 8); if (vx1 > w.large * U) g.fillRect(w.large * U - .6, vy0 - 4, vx1 - w.large * U + 6, vy1 - vy0 + 8);
  for (const s of [0, 1]) { const x = s ? w.large * U : 0; g.fillStyle = p.herbe; g.fillRect(x - (s ? 0 : 5), vy0 - 4, 5, vy1 - vy0 + 8); g.fillStyle = '#ffffff1c'; g.fillRect(x + (s ? 14 : -18), vy0, 4, vy1 - vy0); g.strokeStyle = '#ffffff1c'; g.lineWidth = 3; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(x + (s ? 34 : -34), Math.floor(vy0 / 30) * 30); g.lineTo(x + (s ? 34 : -34), vy1); g.stroke(); g.setLineDash([]); }
  for (const b of w.blocs) if (voir(b)) matiereBloc(w, b.x0 * U, b.y0 * U, b.x1 * U, (b.y1 + (b.y1 === w.basP ? 24 : 0)) * U, vx0, vx1, vy0, vy1);
  for (const b of w.blocs) if (voir(b)) {
    g.fillStyle = '#00000030'; for (const [a, c] of b.dro) g.fillRect(b.x1 * U - 7, a * U, 7, (c - a) * U);
    g.fillStyle = '#ffffff20'; for (const [a, c] of b.gau) g.fillRect(b.x0 * U, a * U, 5, (c - a) * U);
    for (const [a, c] of b.bas) frange(w, a * U, c * U, b.y1 * U);
    for (const [a, c] of b.hauts) herbe(w, a * U, c * U, b.y0 * U, vx0, vx1);
  }
  for (const u of w.unis) {
    const a = u.b.bounds.min.x, l = u.b.bounds.max.x - a; let y = u.b.bounds.min.y; if (a + l < vx0 || a > vx1 || y > vy1 + 60 || y < vy0 - 60) continue;
    if (u.frag) {
      const n = Math.max(1, Math.round(l / 20)), c = l / n; for (let i = 0; i < n; i++) { let q = y, r = 0; if (u.casse) { const t = u.tombe - (i * 7 % 5) * 2; if (t > 60) { if (u.casse < 30) g.globalAlpha = 1 - u.casse / 30; else continue; } else { q += Math.max(0, t) ** 2 * .12; r = t * .03 * (i % 2 ? 1 : -1); g.globalAlpha = clamp(1 - t / 60, 0, 1); } } else if (u.usure) { q += Math.sin(w.t * 1.4 + i * 2) * 1.8; } g.save(); g.translate(a + (i + .5) * c, q + 8); g.rotate(r); g.fillStyle = i % 2 ? p.loin : p.mi; g.strokeStyle = ENCRE; g.lineWidth = 2.5; g.beginPath(); g.roundRect(-c / 2 + 1, -8, c - 2, 15, 3); g.fill(); g.stroke(); g.fillStyle = '#ffffff55'; g.fillRect(-c / 2 + 4, -5, c - 8, 3); g.restore(); g.globalAlpha = 1; }
    } else if (u.sorte === 'mob') {
      const m = u.mob; g.strokeStyle = '#00000038'; g.lineWidth = 4; g.setLineDash([2, 12]); g.lineCap = 'round'; g.beginPath(); g.moveTo((u.ox + u.l / 2) * U, (u.oy + .2) * U); g.lineTo((u.ox + u.l / 2 + m.dx) * U, (u.oy + .2 + m.dy) * U); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#fffaf0'; g.strokeStyle = ENCRE; g.lineWidth = 3; arrondi(a, y, l, 17, 8); g.fill(); g.stroke(); g.fillStyle = p.herbe; arrondi(a + 5, y + 4, l - 10, 5, 2.5); g.fill(); for (const k of [a + 11, a + l - 11]) { g.fillStyle = ENCRE; g.beginPath(); g.arc(k, y + 17, 6, 0, 7); g.fill(); g.fillStyle = p.herbe; g.beginPath(); g.arc(k, y + 17, 2.6, 0, 7); g.fill(); }
    } else { // une règle d'écolier
      g.fillStyle = '#e9b872'; g.strokeStyle = ENCRE; g.lineWidth = 2.5; arrondi(a + 1, y, l - 2, 14, 4); g.fill(); g.stroke(); g.fillStyle = '#fff3'; g.fillRect(a + 4, y + 2, l - 8, 3.5); g.strokeStyle = '#8a4a22'; g.lineWidth = 1.6; g.beginPath(); for (let i = 10, n = 0; i < l - 6; i += 10, n++) { g.moveTo(a + i, y + 13); g.lineTo(a + i, y + (n % 4 ? 9.5 : 6.5)); } g.stroke();
    }
  }
}
function chosesPlan(w, vx0, vx1, vy0, vy1) { // derrière Braise
  const p = w.pal, voir = (x, y, m = 80) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m, t = w.t; g.lineJoin = g.lineCap = 'round';
  for (const r of w.vents) { const a = r.x0 * U, l = (r.x1 - r.x0) * U, y0 = r.y0 * U, h = (r.y - r.y0) * U; if (!voir(a + l / 2, clamp((vy0 + vy1) / 2, y0, y0 + h), l)) continue; const d = g.createLinearGradient(0, y0, 0, y0 + h); d.addColorStop(0, '#ffffff00'); d.addColorStop(1, '#ffffff4a'); g.fillStyle = d; g.fillRect(a, y0, l, h); g.strokeStyle = '#ffffffb0'; g.lineWidth = 3; for (let i = 0; i < l * h / 6500; i++) { const x = a + 10 + (i * 61.7) % (l - 20), q = ((t * (3 + i % 3) + i * 137) % h), y = y0 + h - q; g.globalAlpha = Math.min(1, q / 60, (h - q) / 90) * .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(y * .03) * 4, y - 26); g.stroke(); } g.globalAlpha = 1; }
  for (const q of w.briques) if (!q.casse && voir(q.x0 * U, q.y * U)) { const a = q.x0 * U, y = q.y0 * U; g.fillStyle = p.mi; g.strokeStyle = ENCRE; g.lineWidth = 3; arrondi(a + 1.5, y + 1.5, U - 3, U - 3, 5); g.fill(); g.stroke(); g.fillStyle = '#ffffff40'; g.fillRect(a + 5, y + 5, U - 10, 4); g.lineWidth = 2.4; g.beginPath(); for (const k of [[[.3,.1],[.5,.4],[.35,.6],[.55,.9]],[[.8,.2],[.5,.4],[.9,.7]],[[.1,.5],[.4,.45],[.6,.7],[.5,.95]],[[.6,.08],[.45,.35],[.7,.55],[.3,.9]]][q.vue].entries()) g[k[0] ? 'lineTo' : 'moveTo'](a + k[1][0] * U, y + k[1][1] * U); g.stroke(); }
  for (const q of w.bougies) if (voir(q.x * U, q.y * U)) { const x = q.x * U, y = q.y * U; if (q.on) lueur(x, y - 52, 95 + Math.sin(t * .13) * 6, '#ffcc2e', .5); g.fillStyle = '#fffaf0'; g.strokeStyle = ENCRE; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 15, y); g.lineTo(x - 11, y - 8); g.lineTo(x + 11, y - 8); g.lineTo(x + 15, y); g.closePath(); g.fillStyle = p.herbe; g.fill(); g.stroke(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(x - 8, y - 38, 16, 31, 4); g.fill(); g.stroke(); g.fillStyle = '#e6d9c6'; g.fillRect(x + 2, y - 35, 4, 25); g.beginPath(); g.moveTo(x, y - 38); g.lineTo(x, y - 45); g.stroke(); if (q.on) { const s = Math.sin(t * .2) * 2; for (const [c, e] of [['#ff9a2b', 1], ['#ffe26a', .55]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + s, y - 42 - 24 * e); g.bezierCurveTo(x + 11 * e, y - 48, x + 7 * e, y - 40, x, y - 40); g.bezierCurveTo(x - 7 * e, y - 40, x - 11 * e, y - 48, x + s, y - 42 - 24 * e); g.fill(); if (e === 1) g.stroke(); } } }
  for (const a of w.autels) if (voir(a.x * U, a.y * U, 200)) { const x = a.x * U, y = a.y * U; g.fillStyle = '#fffaf0'; g.strokeStyle = ENCRE; g.lineWidth = 3; arrondi(x - 1.5 * U, y - 12, 3 * U, 12, 3); g.fill(); g.stroke(); arrondi(x - 1.2 * U, y - 20, 2.4 * U, 9, 3); g.fillStyle = a.ok ? '#43a85f' : '#ffcc2e'; g.fill(); g.stroke(); if (!a.ok) { g.globalAlpha = .45 + Math.sin(t * .07) * .2; g.setLineDash([7, 7]); g.lineDashOffset = -t * .3; g.strokeStyle = '#fffaf0'; arrondi(x - 1.1 * U, y - 2.7 * U, 2.2 * U, 2 * U, 10); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.fillStyle = '#fffaf0'; g.font = '400 42px "Abril Fatface",serif'; g.textAlign = 'center'; g.fillText('?', x, y - 1.35 * U); } }
  for (const r of w.ressorts) if (voir(r.x * U, r.y * U)) { const x = r.x * U, y = r.y * U, e = 1 - r.t * .55 * Math.abs(Math.cos(r.t * 14)), hh = 15 * e; g.strokeStyle = ENCRE; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 4; i++) g[i ? 'lineTo' : 'moveTo'](x + (i % 2 ? 11 : -11), y - hh * i / 4); g.stroke(); g.fillStyle = '#e8402f'; g.lineWidth = 3; arrondi(x - 18, y - hh - 9, 36, 9, 4); g.fill(); g.stroke(); g.fillStyle = '#fff6'; g.fillRect(x - 13, y - hh - 7, 26, 2.5); }
  for (const s of w.scies) if (voir(s.x * U, s.y * U)) { if (s.dx || s.dy) { g.strokeStyle = '#00000038'; g.lineWidth = 5; g.beginPath(); g.moveTo(s.ox * U, s.oy * U); g.lineTo((s.ox + s.dx) * U, (s.oy + s.dy) * U); g.stroke(); } g.save(); g.translate(s.x * U, s.y * U); g.rotate(t * .11); const R = s.r * U; g.fillStyle = '#e8402f'; g.strokeStyle = ENCRE; g.lineWidth = 3.5; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, k = i % 2 ? .52 : 1.1; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R * k, Math.sin(a) * R * k); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(0, 0, R * .28, 0, 7); g.fill(); g.stroke(); g.restore(); }
  for (const q of w.pieces) if (!q.pris && voir(q.x * U, q.y * U)) { const x = q.x * U, y = q.y * U + Math.sin(t * .06 + q.x) * 3; etincelle(g, x, y, 10, Math.cos(t * .05 + q.x * .7), q.deja); }
  for (const q of w.enls) if (!q.pris && voir(q.x * U, q.y * U)) { const x = q.x * U, y = q.y * U + Math.sin(t * .045 + q.i) * 5; lueur(x, y, 52, '#ffcc2e', .45); g.save(); g.translate(x, y); g.rotate(Math.sin(t * .03 + q.i) * .08); g.globalAlpha = q.deja ? .5 : 1; g.fillStyle = '#c9301f'; g.strokeStyle = ENCRE; g.lineWidth = 3; arrondi(-17, -19, 34, 38, 5); g.fill(); g.stroke(); g.strokeStyle = '#ffcc2e'; g.lineWidth = 2; arrondi(-13, -15, 26, 30, 3); g.stroke(); g.fillStyle = '#ffcc2e'; g.font = '400 26px "Abril Fatface",serif'; g.textAlign = 'center'; g.fillText('SOI'[q.i] || 'T', 0, 9); g.restore(); }
  for (const q of w.encres) if (!q.pris && w.encre !== null && voir(q.x * U, q.y * U)) { const x = q.x * U, y = q.y * U + Math.sin(t * .07 + q.x) * 4; lueur(x, y, 40, '#8adcec', .4); g.fillStyle = '#2b3f8f'; g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 18); g.bezierCurveTo(x + 6, y - 6, x + 13, y, x + 11, y + 7); g.bezierCurveTo(x + 8, y + 17, x - 8, y + 17, x - 11, y + 7); g.bezierCurveTo(x - 13, y, x - 6, y - 6, x, y - 18); g.stroke(); g.fill(); g.fillStyle = '#8adcec'; g.beginPath(); g.ellipse(x - 4, y + 4, 2.6, 5, .3, 0, 7); g.fill(); }
}
function etincelle(k, x, y, r, sx = 1, deja = 0) { k.save(); k.translate(x, y); k.scale(Math.max(.18, Math.abs(sx)), 1); k.globalAlpha *= deja ? .42 : 1; k.fillStyle = '#ffcc2e'; k.strokeStyle = ENCRE; k.lineWidth = r * .28; k.lineJoin = 'round'; k.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 - 1.5708, q = i % 2 ? r * .46 : r * 1.2; k[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } k.closePath(); k.stroke(); k.fill(); k.fillStyle = '#fff6cf'; k.beginPath(); k.arc(-r * .12, -r * .12, r * .24, 0, 7); k.fill(); k.restore(); }
function devantPlan(w, vx0, vx1, vy0, vy1) { // devant Braise
  const p = w.pal, t = w.t; g.lineJoin = 'round';
  for (const q of w.piques) { const a = q.x0 * U, b = q.x1 * U, y0 = q.y0 * U, y1 = q.y * U; if (b < vx0 || a > vx1 || y1 < vy0 || y0 > vy1) continue; g.fillStyle = '#fffaf0'; g.strokeStyle = ENCRE; g.lineWidth = 2.6; g.beginPath(); const L4 = q.s === '^' || q.s === 'v', n = Math.round((L4 ? b - a : y1 - y0) / 20), pas = 20; for (let i = 0; i < n; i++) { if (q.s === '^') { g.moveTo(a + i * pas + 1, y1 + 2); g.lineTo(a + (i + .5) * pas, y0 - 2); g.lineTo(a + (i + 1) * pas - 1, y1 + 2); } else if (q.s === 'v') { g.moveTo(a + i * pas + 1, y0 - 2); g.lineTo(a + (i + .5) * pas, y1 + 2); g.lineTo(a + (i + 1) * pas - 1, y0 - 2); } else if (q.s === '<') { g.moveTo(b + 2, y0 + i * pas + 1); g.lineTo(a - 2, y0 + (i + .5) * pas); g.lineTo(b + 2, y0 + (i + 1) * pas - 1); } else { g.moveTo(a - 2, y0 + i * pas + 1); g.lineTo(b + 2, y0 + (i + .5) * pas); g.lineTo(a - 2, y0 + (i + 1) * pas - 1); } } g.fill(); g.stroke(); }
  for (const s of w.traits) { const a = s.x0 * U, b = s.y0 * U, c = s.x1 * U, d = s.y1 * U; for (const [x, y] of [[a, b], [c, d]]) { g.fillStyle = '#c9301f'; g.strokeStyle = ENCRE; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.stroke(); } g.lineCap = 'round'; if (s.actif) { g.strokeStyle = '#ff5d4a66'; g.lineWidth = 17 + Math.sin(t * .5) * 3; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.strokeStyle = '#e8402f'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#fff1ea'; g.lineWidth = 2.4; g.stroke(); } else { g.strokeStyle = s.avis ? '#e8402f' : '#e8402f55'; g.lineWidth = 2; g.setLineDash([5, 9]); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.setLineDash([]); } }
  for (const o of w.ondes) { const k = o.t / 20; g.globalAlpha = 1 - k; g.strokeStyle = '#fffaf0'; g.lineWidth = 7 * (1 - k) + 1; g.beginPath(); g.ellipse(o.x, o.y, 20 + k * 95, 7 + k * 20, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
  if (w.maree) { const y = w.maree.y * U; if (y < vy1 + 40) { const d = g.createLinearGradient(0, y, 0, y + 320); d.addColorStop(0, '#2b1a4a'); d.addColorStop(1, '#0c0620'); g.fillStyle = d; const vague1 = (dy, c, k, v) => { g.fillStyle = c; g.beginPath(); g.moveTo(vx0 - 20, vy1 + 60); for (let x = Math.floor(vx0 / 16) * 16 - 16; x <= vx1 + 32; x += 16) g.lineTo(x, y + dy + Math.sin(x * k + t * v) * 9 + Math.sin(x * k * 2.3 - t * v * .7) * 5); g.lineTo(vx1 + 20, vy1 + 60); g.fill(); }; vague1(-9, '#5b3fa0', .02, .05); vague1(0, d, .026, .06); g.fillStyle = '#a582ff'; for (let i = 0; i < 12; i++) { const q = (t * .012 + i * .31) % 1; g.globalAlpha = (1 - q) * .8; g.beginPath(); g.arc(vx0 + ((i * 197 + Math.sin(i) * 80) % (vx1 - vx0)), y + 60 - q * 70, 3 + i % 4 * 2, 0, 7); g.fill(); } g.globalAlpha = 1; } }
  for (const a of w.autels) if (!a.ok && Math.abs(w.h.position.x - a.x * U) < 9 * U && Math.abs(w.h.position.y - a.y * U) < 6 * U) bulle(a.txt, a.x * U, (a.y - 3.4) * U, 210);
}
