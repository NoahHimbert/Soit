// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Les ratures : ce que deviennent les mots qui tournent mal. On les combat en écrivant.
// m : ce qui leur fait plus ou moins mal (choc, feu, coupe, boum, eau, froid, ami, perce, vent)
const ENN = {
  rature:{ nom:'Rature', pv:3, w:1.5, h:1.5, v:1.45, m:{}, dit:'Un mot qui a mal tourné. Craint à peu près tout, surtout ce qui lui tombe dessus.' },
  tache:{ nom:'Tache', pv:3, w:1.7, h:1.1, v:2.2, m:{ eau:2.6, froid:2, feu:.35, vent:.3 }, dit:'Coupe-la en deux et tu en auras deux. L’eau la nettoie, le froid la fige.' },
  mini:{ nom:'Tachette', pv:1, w:.9, h:.7, v:2.6, m:{ eau:3, feu:.6 }, dit:'Le résultat d’une mauvaise décision.' },
  virgule:{ nom:'Virgule', pv:2, w:1, h:1.2, v:1.7, vole:1, m:{ vent:1.6, feu:1.4 }, dit:'Vole, pique, et ne sait pas s’arrêter. Le vent la décoiffe.' },
  gomme:{ nom:'Gomme', pv:6, w:2.2, h:1.5, v:.75, m:{ choc:.7, feu:.4, coupe:.3, ami:.25, boum:2.2, perce:1.3, eau:.2, vent:0 }, dit:'Efface tes objets d’un simple contact. Sa bague en métal est son point faible.' },
  point:{ nom:'Exclamation', pv:3, w:1, h:2.1, v:0, m:{}, dit:'Crie des points. Mets-toi derrière quelque chose de solide.' },
  grande:{ nom:'La Grande Rature', pv:16, w:3.4, h:3.2, v:1.2, boss:1, m:{ froid:.5, vent:0 }, dit:'Toute une page de ratures. Quand elle a foncé, elle est sonnée : c’est le moment.' },
  stylo:{ nom:'Le Stylo rouge', pv:9, w:1.3, h:4.4, v:2.6, vole:1, boss:1, masc:1, m:{}, dit:'Il corrige le monde entier et refuse les répétitions.' },
  final:{ nom:'Le Point final', pv:5, w:2.5, h:2.5, v:1.15, boss:1, masc:1, m:{}, dit:'Il avale tout ce qui dépasse. Il n’a jamais su s’arrêter à temps.' }
};
const PEURS = [['feu', 'ce qui brûle'], ['choc', 'ce qui est lourd et qui tombe'], ['ami', 'ce qui est vivant']];
function crier(w, txt, x, y, c = '#fffaf0', r = 30) { w.part.push({ x, y, vx:(Math.random() - .5), vy:-1.5, c, txt, r, t:50, g:.01 }); }
function creerEnnemi(w, t, x, z) {
  const E = ENN[t], b = Bodies.rectangle(x * U, (E.vole ? z.y - 5 : z.y - E.h / 2 - .1) * U, E.w * U * .86, E.h * U * .92, { inertia:Infinity, friction:.1, frictionAir:.02, density:.0012, restitution:0, collisionFilter:{ group:0, category:LIBRE, mask:TERRE | LIBRE | PASSE } });
  const e = { t, E, pv:E.pv, b, z, x0:x, ne:Math.floor(Math.random() * 60), dir:-1, gel:0, charme:0, mal:0, cd:new Map(), etat:'', te:0, vus:new Map() }; b.ennemi = e; if (t === 'stylo') b.collisionFilter.mask = 0; Composite.add(w.eng.world, b); w.enn.push(e); return e;
}
function vague(w, z, liste) { liste.forEach((t, i) => creerEnnemi(w, t, z.x0 + (z.x1 - z.x0) * (.42 + .5 * (i + .5) / liste.length), z)); }
// Le Point final ne craint pas les coups : il faut lui faire avaler ce qui ne passe pas.
function avaler(w, e, o) {
  if (e.etat === 'digere') return; const p = e.b.position, id = o.s.dessin.join('|'), a = k => o.P(k), v = e.vus.has(id), haut = p.y - e.E.h * U / 2 - 14; e.vus.set(id, 1);
  const d = v ? 0 : a('explose') ? 2 : ['coupe', 'perce', 'feu', 'froid'].some(a) || o.s.tags.includes('effrayant') || o.choc >= 8 ? 1 : 0, bon = !v && !d && o.s.tags.includes('mangeable');
  oter(w, o, [ENCRE, '#fffaf0']); ev.son('avale'); e.gonfle = 1; e.etat = 'digere'; e.te = 0; e.mal = d ? 40 : 0;
  if (d) { crier(w, d > 1 ? 'BOUM !' : a('feu') ? 'Ça brûle !' : a('froid') ? 'Brrr !' : a('coupe') || a('perce') ? 'Ça pique !' : o.choc >= 8 ? 'Trop lourd !' : 'Il me mord !', p.x, haut, '#ffcc2e', 34); if (d > 1) { ev.son('boum'); w.secousse = 14; } coup(w, e, d, 'repas'); }
  else if (bon) { e.pv = Math.min(e.E.pv, e.pv + 1); crier(w, 'Délicieux', p.x, haut, '#7ee0a0', 34); } else crier(w, v ? 'Déjà goûté' : 'Fade.', p.x, haut, '#c9bdd8', 30);
}
const phase = e => Math.min(2, 3 - Math.ceil(e.pv / 3));

// Un coup : d = force, c = cause, o = l'objet qui frappe
function coup(w, e, d, c, o, repos = 40) {
  if (e.mort || (e.cd.get(o || c) || 0) > w.t) return; e.cd.set(o || c, w.t + repos); const p = e.b.position, haut = p.y - e.E.h * U / 2 - 12;
  if (e.t === 'final') {
    if (c === 'boum' && !e.vus.has('boum')) { e.vus.set('boum', 1); d = 1; } else if (c !== 'repas') { e.cd.set(o || c, w.t + 150); crier(w, 'Fais-le-moi avaler', p.x, haut, '#c9bdd8', 22); return; }
  } else if (e.t === 'stylo') {
    const id = o ? o.s.dessin.join('|') : c, ph = phase(e);
    if (c !== PEURS[ph][0] && !(c === 'boum' && PEURS[ph][0] === 'feu')) { crier(w, 'Faux !', p.x, haut, '#ff5d6e'); ev.son('non'); return; }
    if (e.vus.has(id) && e.vus.get(id) !== ph) { crier(w, 'Déjà vu !', p.x, haut, '#ff5d6e'); ev.son('non'); return; }
    e.vus.set(id, ph); d = Math.max(1, Math.min(3, d)); d = Math.min(d, e.pv - (2 - ph) * 3);
  } else {
    d *= e.E.m[c] ?? 1; if (e.gel && c === 'choc') d *= 2; if (e.colle && c !== 'ami') d *= 1.6; if (e.etat === 'sonnee') d *= 1.6; if (e.E.boss) d = Math.min(d, 4);
    if (d < .3) { crier(w, 'Même pas mal', p.x, haut, '#c9bdd8', 22); return; }
  }
  e.pv -= d; e.mal = 12; ev.son('coup'); eclats(w, p.x, p.y, 10 + d * 4, [ENCRE, '#fffaf0', '#ff5d6e'], 4 + d);
  if (c !== 'repas') crier(w, { choc:d > 2.5 ? 'PAF !' : 'Paf', feu:'Pschh', coupe:'Tchac', boum:'BOUM', eau:'Splash', froid:'Brrr', ami:'Croc', perce:'Tac', vent:'Fiou' }[c] || 'Aïe', p.x, haut, '#ffcc2e');
  if (e.t === 'stylo' && e.pv > 0 && e.pv % 3 === 0) { e.etat = 'monte'; e.te = 0; w.secousse = 14; ev.son('casse'); }
  if (e.pv > 0.01) return;
  e.mort = 1; Composite.remove(w.eng.world, e.b); eclats(w, p.x, p.y, e.E.boss ? 120 : 34, [ENCRE, '#fffaf0', '#ffcc2e'], e.E.boss ? 13 : 7); w.secousse = e.E.boss ? 26 : 6; ev.son(e.E.boss ? 'boum' : 'vaincu'); ev.vaincu(w, e, c);
  if (e.t === 'final') for (const [i, l] of [...'ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJ'].entries()) { const a = i / 36 * 6.283, v = 4 + Math.random() * 6; w.part.push({ x:p.x, y:p.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 3, c:['#ffcc2e', '#fffaf0', '#ff8fb0'][i % 3], txt:l, r:26 + Math.random() * 26, t:120, g:.12 }); }
  if (e.t === 'tache' && (c === 'coupe' || c === 'perce')) for (const k of [-1, 1]) { const n = creerEnnemi(w, 'mini', p.x / U + k * .7, e.z); Body.setVelocity(n.b, { x:k * 4, y:-5 }); n.cd.set(o, w.t + 60); }
}
const viser = (w, e) => { // un repas détourne, sinon Braise
  const r = w.obj.find(o => o.s.tags.includes('mangeable') && !o.s.tags.includes('vivant') && o !== w.porte && o.ne > 20 && o.b.position.x > (e.z.x0 - 1) * U && o.b.position.x < (e.z.x1 + 1) * U);
  if (r && !e.E.boss && e.t !== 'point') return { p:r.b.position, r }; const h = w.h.position; return h.x > (e.z.x0 - 4) * U && h.x < (e.z.x1 + 3) * U && w.jeu === 'libre' ? { p:h } : null;
};
function tirer(w, x, y, vx, vy, o) { w.proj.push({ x, y, vx, vy, t:150, g:0, ...o }); }

function majEnnemis(w) {
  const h = w.h, viv = w.enn.filter(e => !e.mort);
  for (const e of viv) {
    const b = e.b, p = b.position, E = e.E, v = Body.getVelocity(b), c = viser(w, e); e.ne++; if (e.mal) e.mal--; if (e.gel) e.gel--; if (e.charme) e.charme--; e.colle = 0;
    let vx = 0, vy = v.y; const dx = c ? c.p.x - p.x : 0, dir = Math.sign(dx) || 1, sol = p.y + E.h * U * .46 > e.z.y * U - 6; if (c && !e.etat) e.dir = dir;
    // l'aimant retient la gomme par sa bague
    if (e.t === 'gomme') { const a = w.obj.find(o => o.P('aimant') && dist(o.b.position, p) < 9 * U); if (a) { e.colle = 1; vx = clamp((a.b.position.x - p.x) * .03, -2.5, 2.5); } }
    if (e.gel) vx = 0;
    else if (e.charme) { vx = 0; if (sol && e.ne % 34 === 0) vy = -4; }
    else if (e.colle) ;
    else if (e.t === 'rature') vx = c ? dir * E.v : Math.sin(e.ne * .02) * .8;
    else if (e.t === 'gomme') vx = c ? dir * E.v : 0;
    else if (e.t === 'tache' || e.t === 'mini') { vx = sol ? v.x * .8 : v.x; if (sol && c && e.ne % 70 === 0) { vy = e.t === 'mini' ? -5.4 : -6.4; vx = dir * E.v * 1.5; } }
    else if (e.t === 'virgule') { const cy = c ? (e.ne % 260 > 190 ? c.p.y : e.z.y * U - 4.2 * U) : e.z.y * U - 4.2 * U; vx = lerp(v.x, c ? clamp(dx * .03, -E.v, E.v) + Math.cos(e.ne * .06) : Math.cos(e.ne * .03) * 1.4, .08); vy = lerp(v.y, clamp((cy - p.y) * .04, -3, 3.4) + Math.sin(e.ne * .09), .1) - w.g0; }
    else if (e.t === 'point') { if (c && !c.r && Math.abs(dx) < 13 * U && e.ne % 115 === 0) { const l = Math.hypot(dx, c.p.y - p.y) || 1; tirer(w, p.x + dir * 22, p.y - 14, dx / l * 4.6, (c.p.y - p.y) / l * 4.6, { d:1, txt:'•', r:52, c:'#e8402f' }); ev.son('tir'); } }
    else if (e.t === 'grande') {
      e.te++; if (e.etat === '' ) { vx = c ? dir * E.v : 0; if (c && e.te > 150) { e.etat = 'tremble'; e.te = 0; e.dir = dir; crier(w, '!', p.x, p.y - 90, '#e8402f', 60); } }
      else if (e.etat === 'tremble') { if (e.te > 48) { e.etat = 'fonce'; e.te = 0; ev.son('charge'); } }
      else if (e.etat === 'fonce') { vx = e.dir * 7; const bord = e.dir < 0 ? p.x < (e.z.x0 + 1.4) * U : p.x > (e.z.x1 - 1.4) * U; if (bord || e.te > 95 || (e.te > 8 && Math.abs(v.x) < 1)) { e.etat = 'sonnee'; e.te = 0; w.secousse = 12; ev.son('casse'); } }
      else if (e.te > 120) { e.etat = ''; e.te = 0; }
      if (e.pv < E.pv / 2 && !e.renfort) { e.renfort = 1; crier(w, 'À moi !', p.x, p.y - 90, '#e8402f', 40); vague(w, e.z, ['rature', 'rature']); }
    }
    else if (e.t === 'final') {
      e.te++; e.gonfle = (e.gonfle || 0) * .95; e.roule = (e.roule || 0) + v.x * .02;
      if (e.etat === '') { vx = c ? dir * E.v * (e.pv <= 2 ? 1.5 : 1) : 0; if (c && e.te > 170) { e.etat = 'aspire'; e.te = 0; ev.son('aspire'); } }
      else if (e.etat === 'aspire') { // il ouvre grand la bouche : tout ce qui n'est pas trop loin y passe
        e.dir = dir; for (const o of w.obj) if (o !== w.porte && !o.b.isStatic) { const q = o.b.position, d = dist(q, p); if (d < 10 * U && (q.x - p.x) * dir > 0) { const k = Body.getVelocity(o.b); Body.setVelocity(o.b, { x:lerp(k.x, (p.x - q.x) / d * 6, .16), y:lerp(k.y, (p.y - q.y) / d * 5, .1) }); } }
        if (c && !c.r && Math.abs(dx) < 9 * U && !w.monture) { const k = Body.getVelocity(h); Body.setVelocity(h, { x:k.x - dir * .16, y:k.y }); }
        if (w.t % 2 === 0) { const r = 3 + Math.random() * 5, y = (Math.random() - .5) * 3.4; w.part.push({ x:p.x + dir * r * U, y:p.y + y * U, vx:-dir * r * 1.9, vy:-y * 1.7, c:'#fffaf0', r:3, t:20, g:0 }); }
        if (e.te > 130) { e.etat = ''; e.te = 0; } }
      else if (e.te > 55) { e.etat = ''; e.te = 60; ev.son('rot'); }
    }
    else if (e.t === 'stylo') {
      e.te++; const bas = (e.z.y - E.h / 2 + .35) * U, hautY = (e.z.y - 6.6) * U; let x = p.x, y = p.y;
      if (e.etat === '' || e.etat === 'monte') { if (c) x += clamp(dx * .04, -E.v, E.v); y = lerp(y, hautY + Math.sin(e.ne * .05) * 14, .06); if (e.etat === 'monte') { if (e.te > 60) { e.etat = ''; e.te = 0; } } else if (c) { if (e.te % 62 === 40) { tirer(w, x, y + E.h * U * .45, clamp(dx * .012, -2.4, 2.4), 4, { d:1, txt:'×', r:58, c:'#e8402f' }); ev.son('tir'); } if (e.te > 230) { e.etat = 'vise'; e.te = 0; crier(w, '!', x, y - 100, '#e8402f', 60); } } }
      else if (e.etat === 'vise') { y -= .5; if (e.te > 38) { e.etat = 'tombe'; e.te = 0; } }
      else if (e.etat === 'tombe') { y += 15; if (y >= bas) { y = bas; e.etat = 'plante'; e.te = 0; w.secousse = 16; ev.son('casse'); eclats(w, x, e.z.y * U, 24, ['#e8402f', w.pal.sol], 7); } }
      else if (e.te > 170) { e.etat = 'monte'; e.te = 0; }
      Body.setPosition(b, { x:clamp(x, (e.z.x0 + 1) * U, (e.z.x1 - 1) * U), y }); vx = 0; vy = -w.g0;
    }
    if (e.t !== 'stylo') { if ((p.x < (e.z.x0 + E.w / 2) * U && vx < 0) || (p.x > (e.z.x1 - E.w / 2) * U && vx > 0)) vx = 0; if (p.x < (e.z.x0 - 2) * U || p.x > (e.z.x1 + 2) * U || p.y > (e.z.y + 4) * U) Body.setPosition(b, { x:clamp(p.x, (e.z.x0 + 1) * U, (e.z.x1 - 1) * U), y:(e.z.y - 3) * U }); Body.setVelocity(b, { x:e.t === 'virgule' || e.t.startsWith('m') || e.t === 'tache' ? vx : lerp(v.x, vx, .16), y:vy }); }
    if (c && c.r && Math.abs(dx) < (E.w * U + c.r.w) / 2 + 14) { e.mange = (e.mange || 0) + 1; if (e.mange > 130 && w.obj.includes(c.r)) { oter(w, c.r); crier(w, 'Miam', p.x, p.y - 40); e.mange = 0; } }
    // les objets frappent
    for (const o of [...w.obj]) {
      if (o === w.porte || !boites(gonfle(o.b.bounds, 7), b.bounds)) continue; if (e.t === 'final') { if (o !== w.monture && o.ne > 8) avaler(w, e, o); if (e.mort) break; continue; } const vit = Math.max(o.v0 || 0, o.v1 || 0);
      if (vit > 3 && o.choc > .7 && !o.b.isStatic && o.ne > 2) coup(w, e, Math.min(6, o.choc * vit / 17), 'choc', o, 34);
      if (e.mort) break;
      if (o.P('explose')) { o.meche = Math.min(o.meche, 14); continue; }
      if (o.P('froid') && !e.gel) { coup(w, e, .5, 'froid', o, 260); if (!E.boss) { e.gel = 240; ev.son('gel'); } }
      if (o.P('feu') || o.feu) coup(w, e, 1.1, 'feu', o, 42); if (o.P('eau')) coup(w, e, 1, 'eau', o, 40); if (o.P('coupe')) coup(w, e, 1.3, 'coupe', o, 38); if (o.P('perce')) coup(w, e, 1.1, 'perce', o, 40);
      if (e.mort) break;
      if (e.t === 'gomme' && !e.gel && !e.charme && !o.P('aimant') && o !== w.monture) { o.gomme = (o.gomme || 0) + 1; if (o.gomme > 26) { crier(w, 'Effacé', o.b.position.x, o.b.position.y - 20, '#ffb9da'); ev.son('coupe'); oter(w, o, ['#ffb9da', '#ffffff']); } }
    }
    if (e.mort) continue;
    // Braise
    if (w.jeu === 'libre' && !w.monture && !e.gel && !e.charme && !e.colle && e.etat !== 'sonnee' && e.etat !== 'plante' && boites(gonfle(b.bounds, -7), h.bounds)) mourir(w, e.t === 'stylo' ? 'Corrigé.' : e.t === 'gomme' ? 'Effacé.' : 'Raturé.');
  }
  // l'arme tenue
  const a = w.porte; if (a && a.P && w.jeu === 'libre') for (const e of viv) if (!e.mort && Math.hypot(Math.max(0, Math.abs(e.b.position.x - h.position.x) - e.E.w * U / 2), Math.max(0, Math.abs(e.b.position.y - h.position.y) - e.E.h * U / 2)) < 1.7 * U) for (const [k, d] of [['coupe', 1.6], ['feu', 1.2], ['perce', 1.3], ['eau', 1]]) if (a.P(k)) { coup(w, e, d, k, a, 26); a.gigue = .6; break; }
  // les alliés
  for (const o of [...w.obj]) {
    const p = o.b.position, z = viv.find(e => !e.mort && p.x > (e.z.x0 - 4) * U && p.x < (e.z.x1 + 3) * U); if (!z || o === w.porte || o.ne < 26) continue;
    let e = null, d = 1e9; for (const k of viv) if (!k.mort) { const q = dist(k.b.position, p); if (q < d) { d = q; e = k; } } if (!e) continue; const q = e.b.position, dx = q.x - p.x, eff = o.s.tags.includes('effrayant');
    if (o.s.tags.includes('musique') && !o.air) { o.air = 1; ev.son('coeur'); for (const k of viv) if (!k.E.boss) { k.charme = 300; crier(w, '♪', k.b.position.x, k.b.position.y - 40, '#ffb9da', 40); } }
    if (o.P('vent') && Math.abs(q.y - p.y) < 3 * U && dx > 0 && dx < 9 * U && w.t % 20 === 0 && !e.E.boss) { Body.setVelocity(e.b, { x:4, y:-1 }); coup(w, e, .6, 'vent', o, 36); }
    if (o.P('feu') && eff && d < 7.5 * U && w.t % 52 === 0) { tirer(w, p.x + Math.sign(dx) * o.w * .45, p.y - o.h * .15, dx / d * 7, (q.y - p.y) / d * 7, { ami:1, d:1.1, cause:'feu', o, c:'#ff8a2b', rond:9, t:70 }); ev.son('feu2'); if (o.monte) o.face = Math.sign(dx); }
    else if (o.P('perce') && eff && d < 14 * U && w.t % 96 === 0) { tirer(w, p.x + Math.sign(dx) * o.w * .5, p.y - o.h * .4, Math.sign(dx) * 11, (q.y - p.y) / d * 6 - 2, { ami:1, d:2.6, cause:'choc', o, c:'#3a3f50', rond:12, g:.12 }); ev.son('tir'); }
    if (!o.s.tags.includes('vivant') || o === w.monture || o.b.isStatic) continue;
    const pres = Math.abs(dx) < (o.w + e.E.w * U) / 2 + 8 && Math.abs(q.y - p.y) < (o.h + e.E.h * U) / 2 + 10, v = Body.getVelocity(o.b); if (o.s.tags.includes('vivant')) o.face = Math.sign(dx) || 1;
    if (!pres && d < 13 * U) Body.setVelocity(o.b, { x:lerp(v.x, Math.sign(dx) * 2.7, .12), y:o.P('vole') ? lerp(v.y, clamp((q.y - p.y) * .05, -3.2, 3.2), .12) - w.g0 : v.y });
    if (Math.abs(Math.sin(o.b.angle)) > .5 && w.t % 60 === 0) { Body.setAngle(o.b, 0); Body.setAngularVelocity(o.b, 0); }
    if (pres) { coup(w, e, eff ? 1.5 : .75, 'ami', o, 46); o.vie ??= clamp(1.5 + o.poids * .4, 2, 8); if (!e.mort && !e.gel && !e.charme && w.t % 54 === 0) { o.vie--; o.gigue = 1; if (o.vie <= 0) { crier(w, 'Ouille', p.x, p.y - 30); oter(w, o); } } }
  }
  // ce qui vole
  for (let i = w.proj.length; i--;) {
    const q = w.proj[i], P = { min:{ x:q.x - 7, y:q.y - 7 }, max:{ x:q.x + 7, y:q.y + 7 } }; q.x += q.vx; q.y += q.vy; q.vy += q.g; let fin = --q.t <= 0;
    if (!fin && w.sols.some(s => !s.mur && q.x > s.x0 * U && q.x < s.x1 * U && q.y > s.y * U && q.y < (s.y + (s.flot || 24)) * U)) fin = true;
    if (!fin && q.ami) { for (const e of w.enn) if (!e.mort && boites(P, e.b.bounds)) { coup(w, e, q.d, q.cause, q.o, 10); fin = true; break; } }
    else if (!fin) {
      const m = w.obj.find(o => boites(P, o.b.bounds) && o !== w.porte); if (m) { fin = true; m.gigue = .7; if (MATIERES[m.s.mat].fragile) oter(w, m); }
      else if (w.jeu === 'libre' && Math.hypot(q.x - h.position.x, q.y - h.position.y) < 24) { fin = true; if (w.porte && w.porte.P && w.porte.P('abri')) { w.porte.gigue = 1; ev.son('non'); } else if (!w.monture) mourir(w, 'Touché !'); }
    }
    if (fin) { eclats(w, q.x, q.y, 7, [q.c, '#fffaf0'], 4); w.proj.splice(i, 1); }
  }
  for (const z of w.arenes) if (!z.fini && !w.enn.some(e => !e.mort && e.z === z)) { if (w.page.arene) { if (!z.attend) z.attend = w.t + 90; else if (w.t > z.attend) { z.attend = 0; ev.vagueFinie(w, z); } } else { z.fini = 1; const p = w.portes.find(q => q.arene === z); if (p) p.ouverte = true; ev.son('dalle'); } }
}
function reposerEnnemis(w) { w.proj.length = 0; for (const e of w.enn) if (!e.mort) { e.etat = ''; e.te = 0; Body.setPosition(e.b, { x:Math.max(e.x0, e.z.x0 + 4) * U, y:(e.E.vole ? e.z.y - 5.5 : e.z.y - e.E.h / 2 - .2) * U }); Body.setVelocity(e.b, { x:0, y:0 }); } }
function boumEnnemis(w, p, R) { for (const e of [...w.enn]) if (!e.mort && dist(p, e.b.position) < R * 1.25) { coup(w, e, 3, 'boum', null, 20); } }

/* ---------- dessin ---------- */
const bruitF = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
function yeux(k, x, y, r, dir, mal, colere = 1) {
  for (const s of [-1, 1]) { k.fillStyle = '#fffaf0'; k.strokeStyle = ENCRE; k.lineWidth = 2.5; k.beginPath(); k.ellipse(x + s * r * 1.15, y, r, r * (mal ? .35 : 1.1), 0, 0, 7); k.fill(); k.stroke(); if (!mal) { k.fillStyle = '#e8402f'; k.beginPath(); k.arc(x + s * r * 1.15 + dir * r * .35, y + r * .15, r * .45, 0, 7); k.fill(); } if (colere) { k.lineWidth = 3.5; k.beginPath(); k.moveTo(x + s * r * 2.1, y - r * 1.55); k.lineTo(x + s * r * .25, y - r * .75); k.stroke(); } }
}
function peindreEnnemi(k, e, t) { // centré en (0,0)
  const E = e.E, W = E.w * U, Hh = E.h * U, s = Math.floor(t / 8), mal = e.mal > 0; k.lineCap = k.lineJoin = 'round';
  if (e.t === 'rature' || e.t === 'grande') {
    const n = e.t === 'grande' ? 46 : 26; if (e.etat === 'tremble') k.translate((bruitF(t, 1) - .5) * 8, 0);
    for (const [c, l] of [['#fffaf0', e.t === 'grande' ? 13 : 9], [mal ? '#e8402f' : ENCRE, e.t === 'grande' ? 7 : 4.5]]) { k.strokeStyle = c; k.lineWidth = l; k.beginPath(); for (let i = 0; i <= n; i++) { const a = i * 2.55 + bruitF(i, s) * .5, q = .62 + bruitF(i, s + 9) * .42, x = Math.cos(a) * W * .5 * q, y = Math.sin(a) * Hh * .5 * q; i ? k.quadraticCurveTo(x * .4 + (bruitF(i, 3) - .5) * W * .5, y * 1.1, x, y) : k.moveTo(x, y); } k.stroke(); }
    k.strokeStyle = mal ? '#e8402f' : ENCRE; k.lineWidth = e.t === 'grande' ? 7 : 4.5; const pa = Math.sin(t * .22) * 5; for (const q of [-1, 1]) { k.beginPath(); k.moveTo(q * W * .2, Hh * .36); k.lineTo(q * W * .24 + pa * q, Hh * .5); k.stroke(); }
    if (e.t === 'grande') { yeux(k, e.dir * 8, -Hh * .12, 15, e.dir, e.etat === 'sonnee' || mal); k.fillStyle = '#fffaf0'; k.strokeStyle = ENCRE; k.lineWidth = 3; k.beginPath(); for (let i = 0; i <= 8; i++) k[i ? 'lineTo' : 'moveTo'](e.dir * 8 - 28 + i * 7, Hh * .16 + (i % 2 ? 8 : -3)); k.stroke(); if (e.etat === 'sonnee') { k.fillStyle = '#ffcc2e'; k.font = '400 26px "Segoe UI Symbol",serif'; k.textAlign = 'center'; for (let i = 0; i < 3; i++) k.fillText('★', Math.cos(t * .08 + i * 2.1) * 48, -Hh * .56 + Math.sin(t * .08 + i * 2.1) * 9); } }
    else yeux(k, e.dir * 4, -3, 8, e.dir, mal);
  } else if (e.t === 'tache' || e.t === 'mini') {
    const v = e.b ? Body.getVelocity(e.b).y : 0, et = clamp(1 - v * .04, .75, 1.3); k.scale(1 / Math.sqrt(et), et); k.fillStyle = mal ? '#e8402f' : '#2b3f8f'; k.strokeStyle = ENCRE; k.lineWidth = 4; k.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * Math.PI * 2, q = 1 + Math.sin(a * 5 + t * .06) * .07 + (Math.sin(a) > .4 ? .04 : 0); k[i ? 'lineTo' : 'moveTo'](Math.cos(a) * W * .5 * q, Math.sin(a) * Hh * .52 * q); } k.closePath(); k.fill(); k.stroke();
    k.fillStyle = '#6f86dc'; k.beginPath(); k.ellipse(-W * .2, -Hh * .24, W * .11, Hh * .1, -.4, 0, 7); k.fill(); yeux(k, e.dir * 4, -Hh * .06, e.t === 'mini' ? 5 : 8, e.dir, mal, 0); k.strokeStyle = '#fffaf0'; k.lineWidth = 2.5; k.beginPath(); k.arc(e.dir * 4, Hh * .16, W * .1, .2, Math.PI - .2); k.stroke();
  } else if (e.t === 'virgule') {
    const ba = Math.sin(t * .5) * .7; for (const q of [-1, 1]) { k.save(); k.translate(q * 8, -8); k.rotate(q * (ba - .3)); k.fillStyle = '#dff3ff'; k.strokeStyle = ENCRE; k.lineWidth = 2.5; k.beginPath(); k.ellipse(q * 18, -6, 18, 8, 0, 0, 7); k.fill(); k.stroke(); k.restore(); }
    k.fillStyle = mal ? '#e8402f' : ENCRE; k.strokeStyle = '#fffaf0'; k.lineWidth = 5; k.beginPath(); k.moveTo(16, -6); k.bezierCurveTo(17, 14, 4, 28, -14, 34); k.bezierCurveTo(-2, 24, 2, 16, -2, 10); k.bezierCurveTo(-22, 10, -22, -24, 0, -24); k.bezierCurveTo(12, -24, 16, -14, 16, -6); k.closePath(); k.stroke(); k.fill(); yeux(k, -1, -7, 5.5, e.dir, mal);
  } else if (e.t === 'gomme') {
    k.rotate(Math.sin(t * .12) * .04); k.strokeStyle = ENCRE; k.lineWidth = 4; k.fillStyle = mal ? '#ff6a7a' : '#ff9fc0'; k.beginPath(); k.roundRect(-W * .5, -Hh * .48, W * .62, Hh * .96, 14); k.fill(); k.stroke(); k.fillStyle = '#c9cfdd'; k.beginPath(); k.roundRect(W * .08, -Hh * .5, W * .2, Hh, 3); k.fill(); k.stroke(); k.lineWidth = 2; k.beginPath(); for (const q of [.14, .21]) { k.moveTo(W * q, -Hh * .45); k.lineTo(W * q, Hh * .45); } k.stroke(); k.lineWidth = 4; k.fillStyle = '#ffcc2e'; k.beginPath(); k.roundRect(W * .28, -Hh * .42, W * .22, Hh * .84, 4); k.fill(); k.stroke(); yeux(k, -W * .2, -5, 8, e.dir, mal); k.beginPath(); k.lineWidth = 3; k.moveTo(-W * .3, Hh * .24); k.lineTo(-W * .1, Hh * .2); k.stroke();
  } else if (e.t === 'point') {
    const g2 = Math.max(0, 12 - (e.ne % 115)) / 12; k.scale(1 + g2 * .15, 1 - g2 * .12); k.fillStyle = mal ? '#ffcc2e' : '#e8402f'; k.strokeStyle = ENCRE; k.lineWidth = 4; k.beginPath(); k.moveTo(-17, -Hh * .5); k.quadraticCurveTo(0, -Hh * .58, 17, -Hh * .5); k.lineTo(10, Hh * .2); k.quadraticCurveTo(0, Hh * .26, -10, Hh * .2); k.closePath(); k.fill(); k.stroke(); k.beginPath(); k.arc(0, Hh * .4, 9.5, 0, 7); k.fill(); k.stroke(); yeux(k, 0, -Hh * .24, 6.5, e.dir, mal);
  } else if (e.t === 'final') { // une grosse bille d'encre, avec beaucoup de dents
    const go = 1 + (e.gonfle || 0) * .28 * Math.abs(Math.sin(t * .3)) + .1 * (1 - (e.pv ?? 5) / 5), R = W * .5, ou = e.etat === 'aspire' ? 1 : e.etat === 'digere' ? .06 : .32 + Math.sin(t * .1) * .1; k.scale(go, go); k.save(); k.rotate(e.roule || 0);
    k.fillStyle = mal ? '#7a1f2e' : '#17101f'; k.strokeStyle = '#fffaf0'; k.lineWidth = 5; k.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.2832, q = 1 + Math.sin(a * 6 + t * .05) * .018; k[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R * q, Math.sin(a) * R * q); } k.closePath(); k.stroke(); k.fill(); k.globalAlpha *= .4; k.fillStyle = '#6a5a8c'; k.beginPath(); k.ellipse(-R * .42, -R * .52, R * .2, R * .11, -.6, 0, 7); k.fill(); k.restore();
    const x = e.dir * R * .22, by = R * .34, bh = R * (.1 + .4 * ou), bl = R * .58; k.fillStyle = '#e8402f'; k.strokeStyle = ENCRE; k.lineWidth = 3; k.beginPath(); k.ellipse(x, by, bl, bh, 0, 0, 7); k.fill(); k.stroke(); if (ou > .2) { k.save(); k.beginPath(); k.ellipse(x, by, bl, bh, 0, 0, 7); k.clip(); k.fillStyle = '#fffaf0'; for (let i = -3; i < 4; i++) { const q = x + i * bl * .3; k.beginPath(); k.moveTo(q - bl * .15, by - bh - 2); k.lineTo(q + bl * .15, by - bh - 2); k.lineTo(q, by - bh * .35); k.fill(); k.beginPath(); k.moveTo(q - bl * .15, by + bh + 2); k.lineTo(q + bl * .15, by + bh + 2); k.lineTo(q, by + bh * .4); k.fill(); } k.restore(); }
    yeux(k, x, -R * .34, R * .23, e.dir, mal || e.etat === 'digere');
  } else if (e.t === 'stylo') {
    const c = mal ? '#ff8a9a' : '#d8261c'; k.strokeStyle = ENCRE; k.lineWidth = 4; k.fillStyle = '#fffaf0'; k.beginPath(); k.moveTo(-17, Hh * .26); k.lineTo(17, Hh * .26); k.lineTo(3, Hh * .5); k.lineTo(-3, Hh * .5); k.closePath(); k.fill(); k.stroke(); k.fillStyle = c; k.beginPath(); k.moveTo(-6, Hh * .43); k.lineTo(6, Hh * .43); k.lineTo(2, Hh * .52); k.lineTo(-2, Hh * .52); k.closePath(); k.fill(); k.beginPath(); k.roundRect(-20, -Hh * .5, 40, Hh * .78, [14, 14, 3, 3]); k.fill(); k.stroke(); k.fillStyle = '#8f120b'; k.fillRect(-18, Hh * .12, 36, 9); k.fillStyle = '#c9cfdd'; k.beginPath(); k.roundRect(20, -Hh * .42, 8, Hh * .34, 4); k.fill(); k.stroke(); k.fillStyle = '#ffffff55'; k.fillRect(-14, -Hh * .42, 5, Hh * .5); yeux(k, 0, -Hh * .2, 9, e.dir, mal || e.etat === 'plante'); k.strokeStyle = ENCRE; k.lineWidth = 3; k.beginPath(); k.moveTo(-9, -Hh * .04); k.lineTo(9, -Hh * .07); k.stroke();
  }
  if (e.gel) { k.globalAlpha = .55; k.fillStyle = '#b5ecf7'; k.strokeStyle = '#ffffff'; k.lineWidth = 3; k.beginPath(); k.roundRect(-W * .62, -Hh * .62, W * 1.24, Hh * 1.24, 8); k.fill(); k.stroke(); k.globalAlpha = 1; }
}
function dessEnnemis(w) {
  for (const e of w.enn) if (!e.mort) { g.save(); g.translate(e.b.position.x, e.b.position.y); if (e.charme) g.rotate(Math.sin(w.t * .15) * .2); peindreEnnemi(g, e, w.t + e.x0 * 9); g.restore(); if (!e.E.boss && e.pv < e.E.pv) { const x = e.b.position.x - 20, y = e.b.position.y - e.E.h * U / 2 - 16; g.fillStyle = ENCRE; arrondi(x - 2, y - 2, 44, 9, 4); g.fill(); g.fillStyle = '#ff5d6e'; arrondi(x, y, Math.max(3, 40 * e.pv / e.E.pv), 5, 2.5); g.fill(); } }
  for (const q of w.proj) { if (q.rond) { g.fillStyle = q.c; g.strokeStyle = ENCRE; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, q.rond, 0, 7); g.fill(); g.stroke(); } else { g.save(); g.translate(q.x, q.y); if (q.txt === '×') g.rotate(w.t * .15); g.font = `400 ${q.r}px "Abril Fatface",Georgia,serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#fffaf0'; g.lineWidth = 7; g.strokeText(q.txt, 0, q.r * .32); g.fillStyle = q.c; g.fillText(q.txt, 0, q.r * .32); g.restore(); } }
}
function barreBoss(w) { // en coordonnées d'écran
  const e = w.enn.find(k => k.E.boss && !k.mort); if (!e || Math.abs(w.h.position.x - e.b.position.x) > 16 * U) return; const large = L >= 900, l = large ? Math.min(420, L - 760) : Math.min(420, L - 48), x = large ? 470 : (L - l) / 2, y = large ? 26 : H < 520 ? 74 : 190; g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = ENCRE; arrondi(x - 5, y - 5, l + 10, 24, 8); g.fill(); g.fillStyle = '#e8402f'; arrondi(x, y, Math.max(6, l * e.pv / e.E.pv), 14, 5); g.fill(); g.font = '400 20px "Abril Fatface",Georgia,serif'; g.textAlign = 'center'; g.lineJoin = 'round'; const t = e.t === 'final' ? (e.etat === 'aspire' ? 'Il aspire ! Mets-lui un mauvais plat sous le nez.' : 'Le Point final avale tout') : e.t === 'stylo' ? `${e.E.nom} craint ${PEURS[phase(e)][1]}` : e.E.nom; if (e.t === 'stylo') { g.strokeStyle = ENCRE; g.fillStyle = '#fffaf0'; g.lineWidth = 6; for (const k of [1, 2]) g.fillRect(x + l * k / 3 - 1.5, y, 3, 14); } g.strokeStyle = '#fffaf0'; g.lineWidth = 6; g.strokeText(t, x + l / 2, y + 42); g.fillStyle = ENCRE; g.fillText(t, x + l / 2, y + 42);
}
