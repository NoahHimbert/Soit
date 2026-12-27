// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Le monde : construction d'une page, physique, pouvoirs, dessin.
const { Engine, Bodies, Body, Composite, Query, Vertices } = Matter;
const U = 40, HW = .74 * U, HH = .92 * U, MAXOBJ = 6, CHAIR = 0x0002, TERRE = 0x0001, LIBRE = 0x0004, PASSE = 0x0008;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const DOUX = matchMedia('(prefers-reduced-motion:reduce)').matches;
let M = null;                       // le monde courant
const T = { g:0, d:0, h:0, b:0 };   // touches tenues
const ev = { vaincu(){}, vagueFinie(){}, lettre(){}, perso(){}, succ(){}, son(){}, dire(){}, fin(){}, mort(){} };

/* ---------- objets ---------- */
function chemin(p, w, h) {
  const q = new Path2D(), X = v => v / 100 * w, Y = v => v / 100 * h;
  if (p.f === 'r') { const [x, y, a, b] = p.v, r = Math.min(p.rad / 100 * Math.min(w, h), X(a) / 2, Y(b) / 2); q.roundRect(X(x), Y(y), X(a), Y(b), r); }
  else if (p.f === 'o') q.ellipse(X(p.v[0]), Y(p.v[1]), X(p.v[2]), Y(p.v[3]), 0, 0, 7);
  else if (p.f === 'c' || p.f === 'k') { // courbe lisse passant par tous les points
    const P = p.pts.map(a => [X(a[0]), Y(a[1])]), n = P.length, fer = p.f === 'c', at = i => fer ? P[(i + n) % n] : P[clamp(i, 0, n - 1)];
    q.moveTo(...P[0]); for (let i = 0; i < (fer ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = b[0] === c[0] && b[1] === c[1] ? 0 : 1 / 6, kb = a[0] === b[0] && a[1] === b[1] ? 0 : k, kc = c[0] === d[0] && c[1] === d[1] ? 0 : k; q.bezierCurveTo(b[0] + (c[0] - a[0]) * kb, b[1] + (c[1] - a[1]) * kb, c[0] - (d[0] - b[0]) * kc, c[1] - (d[1] - b[1]) * kc, c[0], c[1]); }
    if (fer) q.closePath();
  }
  else p.pts.forEach((a, i) => q[i ? 'lineTo' : 'moveTo'](X(a[0]), Y(a[1])));
  if (p.f === 'p') q.closePath();
  return q;
}
const ENCRE = '#241229';
let trame;
function motifTrame(g) {
  if (!trame) { const t = document.createElement('canvas'); t.width = t.height = 10; const k = t.getContext('2d'); k.fillStyle = ENCRE; for (const [x, y] of [[2.5,2.5],[7.5,7.5]]) { k.beginPath(); k.arc(x, y, 1.75, 0, 7); k.fill(); } trame = t; }
  return g.createPattern(trame, 'repeat');
}
function sprite(s) {
  if (s.img) return s.img;
  const R = 2, m = 14, w = s.w * U, h = s.h * U, c = document.createElement('canvas');
  c.width = Math.ceil((w + m * 2) * R); c.height = Math.ceil((h + m * 2) * R);
  const g = c.getContext('2d'); g.scale(R, R); g.translate(m, m); g.lineJoin = g.lineCap = 'round';
  const parts = s.dessin.map(lirePart).filter(Boolean), tr = motifTrame(g);
  // les êtres vivants : une seule silhouette, un seul contour, une seule ombre
  if (s.tags.includes('vivant')) {
    const corp = parts.filter(p => p.f !== 'l' && p.f !== 'k' && (!p.decor || p.bord)), det = parts.filter(p => !corp.includes(p)), teint = p => { if (s.teinte && !(p.c === COUL.n || p.c === COUL.w)) { g.save(); g.globalAlpha = p.decor && !p.bord ? .55 : .8; g.fillStyle = s.teinte; g.fill(chemin(p, w, h)); g.restore(); } };
    for (const p of corp) { g.strokeStyle = ENCRE; g.lineWidth = 6; g.stroke(chemin(p, w, h)); }
    for (const p of det) if (p.f === 'k' && p.bord) { g.strokeStyle = ENCRE; g.lineWidth = p.ep / 100 * Math.min(w, h) + 5; g.stroke(chemin(p, w, h)); g.strokeStyle = p.c; g.lineWidth -= 5; g.stroke(chemin(p, w, h)); p.fait = 1; }
    let av = null;
    for (const p of corp) { const q = chemin(p, w, h); if (av && (p.bord || av !== p.c)) { g.strokeStyle = ENCRE; g.lineWidth = 2; g.stroke(q); } g.fillStyle = p.c; g.fill(q); teint(p); av = p.c; }
    const calque = (dx, col) => { const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const k = t.getContext('2d'); k.setTransform(R, 0, 0, R, m * R, m * R); k.fillStyle = '#000'; for (const p of corp) k.fill(chemin(p, w, h)); const u = document.createElement('canvas'); u.width = c.width; u.height = c.height; u.getContext('2d').drawImage(t, 0, 0); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'destination-out'; k.drawImage(u, dx * R, dx * R); k.globalCompositeOperation = 'source-in'; k.setTransform(R, 0, 0, R, 0, 0); k.fillStyle = col === 't' ? motifTrame(k) : col; k.fillRect(0, 0, t.width, t.height); return t; };
    const pose = (t, a) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(t, 0, 0); g.restore(); };
    for (const p of det) if (!p.fait) { const q = chemin(p, w, h); if (p.f === 'l' || p.f === 'k') { g.strokeStyle = p.c; g.lineWidth = Math.max(1.4, p.ep / 100 * Math.min(w, h)); g.stroke(q); } else { g.fillStyle = p.c; g.fill(q); teint(p); } }
    pose(calque(-Math.min(w, h) * .09, 't'), .3); pose(calque(2.6, '#fff'), .45);
    c.m = m; c.R = R; return s.img = c;
  }
  for (const p of parts) if (p.f === 'k' && p.bord) { g.strokeStyle = ENCRE; g.lineWidth = Math.max(1.6, p.ep / 100 * Math.min(w, h)) + 5; g.stroke(chemin(p, w, h)); }
  for (const p of parts) if (p.f !== 'l' && p.f !== 'k' && (!p.decor || p.bord)) { const q = chemin(p, w, h); g.strokeStyle = ENCRE; g.lineWidth = 6; g.stroke(q); }
  for (const p of parts) {
    const q = chemin(p, w, h);
    if (p.f === 'l' || p.f === 'k') { g.strokeStyle = p.c; g.lineWidth = Math.max(1.6, p.ep / 100 * Math.min(w, h)); g.stroke(q); continue; }
    g.fillStyle = p.c; g.fill(q);
    if (s.teinte && !(p.decor && (p.c === COUL.n || p.c === COUL.w))) { g.save(); g.globalAlpha = p.decor ? .55 : .85; g.fillStyle = s.teinte; g.fill(q); g.restore(); }
    if (!p.decor) {
      g.save(); g.clip(q);
      const o = new Path2D(); o.rect(-w, -h, w * 3, h * 3); const dx = Math.min(w, h) * .13, dec = new Path2D(); dec.addPath(q, new DOMMatrix().translate(-dx, -dx)); o.addPath(dec);
      g.globalAlpha = .34; g.fillStyle = tr; g.fill(o, 'evenodd');
      const l = new Path2D(); l.rect(-w, -h, w * 3, h * 3); const cl = new Path2D(); cl.addPath(q, new DOMMatrix().translate(3.5, 3.5)); l.addPath(cl);
      g.globalAlpha = .5; g.fillStyle = '#fff'; g.fill(l, 'evenodd'); g.restore();
      if (s.mat !== 'nuage') { g.strokeStyle = ENCRE; g.lineWidth = 2.4; g.stroke(q); }
    }
  }
  c.m = m; c.R = R; return s.img = c;
}
function corps(s, x, y, a = 0) {
  const w = s.w * U, h = s.h * U, mt = MATIERES[s.mat], parts = [];
  const opt = { friction:mt.f, frictionStatic:mt.f * 1.4, restitution:mt.rebond || .05, density:.001 * mt.d, frictionAir:.012, slop:.04, collisionFilter:{ group:0, category:LIBRE, mask:TERRE | LIBRE | PASSE | CHAIR } };
  for (const t of s.dessin) {
    const p = lirePart(t); if (!p || p.decor) continue;
    if (p.f === 'r') { const [a1, b, c, d] = p.v; parts.push(Bodies.rectangle((a1 + c / 2) / 100 * w, (b + d / 2) / 100 * h, Math.max(4, c / 100 * w), Math.max(4, d / 100 * h))); continue; }
    let v;
    if (p.f === 'o') { v = []; for (let i = 0; i < 16; i++) { const k = i / 16 * Math.PI * 2; v.push({ x:(p.v[0] + Math.cos(k) * p.v[2]) / 100 * w, y:(p.v[1] + Math.sin(k) * p.v[3]) / 100 * h }); } }
    else v = Vertices.hull(p.pts.map(q => ({ x:q[0] / 100 * w, y:q[1] / 100 * h })));
    if (v.length < 3 || Math.abs(Vertices.area(v, true)) < 12) continue;
    parts.push(Bodies.fromVertices ? Body.create({ position:Vertices.centre(v), vertices:v }) : null);
  }
  if (!parts.length) parts.push(Bodies.rectangle(w / 2, h / 2, w, h));
  if (s.dessin === MOTS['arc en ciel'].dessin) { // concave : on le découpe en arche
    parts.length = 0; for (let i = 0; i < 14; i++) { const k = Math.PI * (i + .5) / 14; parts.push(Bodies.rectangle(w / 2 - Math.cos(k) * w * .47, h - Math.sin(k) * h * .93, w * .13, h * .1, { angle:Math.atan2(-Math.cos(k) * h * .93, Math.sin(k) * w * .47) })); }
  }
  const b = parts.length === 1 ? parts[0] : Body.create({ parts });
  for (const k of b.parts) Object.assign(k, { friction:opt.friction, frictionStatic:opt.frictionStatic, restitution:opt.restitution });
  Body.set(b, { density:opt.density }); Object.assign(b, { frictionAir:opt.frictionAir, slop:opt.slop, collisionFilter:opt.collisionFilter, friction:opt.friction, frictionStatic:opt.frictionStatic, restitution:opt.restitution });
  for (const k of b.parts) k.collisionFilter = opt.collisionFilter;
  const com = { x:b.position.x, y:b.position.y };
  Body.setPosition(b, { x:x + com.x - w / 2, y:y + com.y - h / 2 });
  if (a) Body.rotate(b, a, { x, y });
  const P = p => s.pouv.includes(p);
  const brut = clamp(b.area / U / U * mt.d, .1, 99), poids = s.kg ? clamp(Math.sqrt(s.kg) / 2, .1, 99) : brut;
  const o = { s, b, com, w, h, P, ne:0, carb:320, poids, choc:Math.max(poids, brut) }; // choc : ce que ça fait quand ça tombe dessus
  b.obj = o;
  if (P('portail')) { Body.setInertia(b, Infinity); for (const k of b.parts) k.collisionFilter = { group:0, category:LIBRE, mask:TERRE | PASSE | LIBRE }; }
  if (P('grimpe')) { Body.setInertia(b, Infinity); b.friction = 1; for (const k of b.parts) k.collisionFilter = { group:0, category:LIBRE, mask:TERRE | LIBRE | PASSE }; }
  if (P('glisse')) { Body.setStatic(b, true); o.monte = true; for (const k of b.parts) k.collisionFilter = { group:0, category:LIBRE, mask:LIBRE | PASSE }; }
  if (P('fixe') && !['vole', 'nage', 'roule', 'ballon'].some(P)) Body.setStatic(b, true);
  if (P('roule') || P('nage') || P('vole')) o.monte = true;
  if (P('explose')) o.meche = 150;
  return o;
}

/* ---------- construction ---------- */
function monde(page) {
  const eng = Engine.create({ positionIterations:12, velocityIterations:10 });
  eng.gravity.y = page.gravite || 1;
  const w = { page, eng, pal:PALETTES[page.pal], mires:[], obj:[], sols:[], eaux:[], pluies:[], plaques:[], portes:[], ronces:[], rocs:[], betes:[], cles:[], retours:[], plafs:[], lampe:null, feux:[], part:[], t:0, morts:0, mots:[], cam:{ x:0, y:0 }, secousse:0, chaleur:1, silence:null, tint:0, jeu:'libre', enn:[], proj:[], arenes:[], laves:[], g0:.278 * (page.gravite || 1), souffle:0 };
  let x = 0, y = 0;
  const bloc = (x0, y0, x1, y1, o = {}) => { const b = Bodies.rectangle((x0 + x1) / 2 * U, (y0 + y1) / 2 * U, (x1 - x0) * U, (y1 - y0) * U, { isStatic:true, friction:.8, collisionFilter:{ group:0, category:TERRE, mask:LIBRE | PASSE | CHAIR } }); Composite.add(eng.world, b); return Object.assign(b, o); };
  const sol = n => { const d = w.sols.at(-1); if (d && d.x1 === x && d.y === y) d.x1 += n; else w.sols.push({ x0:x, x1:x + n, y }); x += n; };
  const plafond = (x0, x1, yb) => { w.plafs.push({ x0, x1, y:yb }); };
  bloc(-3, -60, 0, 30); w.sols.push({ x0:-14, x1:0, y:-5, mur:true });
  for (const [t, a, b, c] of page.m) {
    const x0 = x;
    if (t === 'sol') { w.retours.push({ x:x + 1.6, y }); sol(a); }
    else if (t === 'gouffre') x += a;
    else if (t === 'mur') y -= a;
    else if (t === 'eau') { w.eaux.push({ x0:x, x1:x + a, y:y + .55, fond:y + 5, gel:0 }); const y1 = y; y += 5; sol(a); w.sols.at(-1).noye = 1; y = y1; }
    else if (t === 'pluie') { w.pluies.push({ x0:x, x1:x + a, y }); sol(a); }
    else if (t === 'ronces') { sol(1); w.ronces.push({ x0:x, x1:x + 2.4, y0:y - 3.4, y }); plafond(x - .6, x + 3, y - 3.4); sol(2.4); sol(1); }
    else if (t === 'roc') { sol(1); w.rocs.push({ x0:x, x1:x + 1.8, y0:y - 3.6, y }); plafond(x - .8, x + 2.6, y - 3.6); sol(1.8); sol(1); }
    else if (t === 'plaque') { sol(2); const p = { x0:x, x1:x + 3.6, y, besoin:a, poids:0 }; w.plaques.push(p); sol(3.6); sol(3); w.portes.push({ x0:x, x1:x + .9, y0:y - 3.6, y, o:0, plaque:p }); plafond(x - .8, x + 1.7, y - 3.6); sol(.9); sol(1); }
    else if (t === 'cle') { sol(4); w.sols.push({ x0:x, x1:x + 2.6, y:y - 5.2, flot:.7 }); w.cles.push({ x:x + 1.3, y:y - 5.9 }); sol(9); const p = { x0:x, x1:x + .9, y0:y - 3.6, y, o:0, serrure:true }; w.portes.push(p); plafond(x - .8, x + 1.7, y - 3.6); sol(.9); sol(1); }
    else if (t === 'noyee') { w.eaux.push({ x0:x, x1:x + a, y:y + .55, fond:y + 5, gel:0 }); w.cles.push({ x:x + a / 2, y:y + 4.6 }); const y1 = y; y += 5; sol(a); w.sols.at(-1).noye = 1; y = y1; sol(5); w.portes.push({ x0:x, x1:x + .9, y0:y - 3.6, y, o:0, serrure:true }); plafond(x - .8, x + 1.7, y - 3.6); sol(.9); sol(1); }
    else if (t === 'bete') { sol(2); w.betes.push({ qui:a, veut:b.split(' '), dit:c, x0:x, x1:x + (a === 'chat' ? 4.6 : 3.8), y, h:a === 'chat' ? 3 : 4.6, part:0 }); const B = w.betes.at(-1); plafond(x, B.x1, y - B.h - .1); sol(B.x1 - x); sol(1); }
    else if (t === 'lave') { w.laves.push({ x0:x, x1:x + a, y:y + .5, fond:y + 2.6 }); const y1 = y; y += 2.6; sol(a); w.sols.at(-1).noye = 1; y = y1; }
    else if (t === 'combat') { const la = page.arene ? 20 : 13, z = { x0:x + 1.2, x1:x + la - .8, y }; w.arenes.push(z); sol(la); sol(1); w.portes.push({ x0:x, x1:x + .9, y0:y - 3.6, y, o:0, arene:z }); plafond(x - .8, x + 1.7, y - 3.6); sol(.9); sol(1); vague(w, z, a); }
    else if (t === 'cible') { // une cible à toucher avec un objet lancé, sous un plafond : rien ne sert de lâcher quelque chose au-dessus
      const ht = a || 2; sol(7); const c = { x:x, y:y - ht - .4, r:.95 }; w.mires.push(c); plafond(x - 2.6, x + 4.6, y - ht - 2); sol(3); w.portes.push({ x0:x, x1:x + .9, y0:y - ht - 2, y, o:0, mire:c }); sol(.9); sol(1); }
    else if (t === 'perso') { sol(2); const d = typeof a === 'string' ? HISTOIRES[a] : a; w.betes.push({ qui:'perso', perso:d, veut:[], dit:d.dit, bulle:d.dit, touche:[], rate:0, x0:x, x1:x + 4, y, h:4.7, part:0, conf:0, emo:d.emo || 'triste', hist:[] }); plafond(x, x + 4, y - 4.8); sol(4); sol(1); }
    if (t !== 'sol' && t !== 'mur') w.retours.at(-1).fin = x0;
  }
  if (page.lettre) { // une lettre perdue, en hauteur, loin des plafonds
    let px = 0, py = 0; const c = []; for (const [t, a] of page.m) { const l = t === 'mur' ? 0 : typeof a === 'number' ? a : { ronces:4.4, roc:3.8, cle:16.5 }[t] || (t === 'bete' ? 7 : 7); if (t === 'mur') py -= a; if (['sol','gouffre','eau','pluie'].includes(t)) c.push([px + l / 2, py]); px += t === 'plaque' ? 10.5 : t === 'noyee' ? a + 6.9 : l; }
    const q = c.filter(([k]) => k > 3 && !w.plafs.some(p => k > p.x0 - 1.8 && k < p.x1 + 1.8)), [lx, ly] = q[page.lettre.i % q.length] || c[0]; w.perdue = { x:lx * U, y:(ly - (page.silence ? 4.6 : 6.2 + page.lettre.i % 3 * .9)) * U, c:page.lettre.c };
  }
  w.chrono = 0; w.trace = [];
  w.lampe = { x:x - 2.6, y, on:0 }; w.fin = x; bloc(x, -60, x + 3, 30); w.sols.push({ x0:x, x1:x + 16, y:y - 6, mur:true });
  for (const s of w.sols) if (!s.mur) s.b = bloc(s.x0, s.y, s.x1, s.y + (s.flot || 24));
  for (const p of w.plafs) p.b = bloc(p.x0, p.y - 40, p.x1, p.y);
  for (const p of w.portes) p.b = bloc(p.x0, p.y0, p.x1, p.y);
  for (const r of w.rocs) r.b = bloc(r.x0, r.y0, r.x1, r.y);
  for (const r of w.ronces) r.b = bloc(r.x0, r.y0, r.x1, r.y);
  for (const b of w.betes) b.b = bloc(b.x0, b.y - b.h, b.x1, b.y);
  for (const k of w.cles) { k.b = Bodies.rectangle(k.x * U, k.y * U, 1.1 * U, .5 * U, { density:.0012, friction:.6, collisionFilter:{ group:0, category:LIBRE, mask:TERRE | LIBRE | PASSE } }); k.b.cle = k; k.poids = .6; Composite.add(eng.world, k.b); }
  const h = w.h = Bodies.rectangle(1.8 * U, -HH / 2 - 2, HW, HH, { chamfer:{ radius:7 }, friction:0, frictionStatic:0, frictionAir:.004, density:.0006, inertia:Infinity, restitution:0, collisionFilter:{ group:0, category:CHAIR, mask:TERRE | LIBRE } });
  Composite.add(eng.world, h);
  Object.assign(w, { dir:1, sol:0, porte:null, monture:null, grimpe:false, coyote:0, saut:0, retour:w.retours[0], marche:0, ecrase:0 });
  if (page.silence) w.silence = { x:-9, v:page.silence, on:false };
  w.pied = Bodies.rectangle(0, 0, HW * .8, 5); w.bas = Bodies.rectangle(0, 0, 6, 12); w.genou = Bodies.rectangle(0, 0, 8, HH * .62);
  w.cam.x = w.h.position.x; w.cam.y = w.h.position.y;
  return w;
}
const solides = w => w.eng.world.bodies.filter(b => b !== w.h && !b.ennemi && b.parts && !(w.porte && w.porte.b === b) && !b.cle && !(b.obj && (b.obj.P('grimpe') || b.obj.P('portail') || b.obj.P('glisse') || b.obj.passe)));
const touche = (w, sonde, x, y, l) => { Body.setPosition(sonde, { x, y }); return Query.collides(sonde, l || solides(w)); };
const boites = (a, b) => a.min.x < b.max.x && a.max.x > b.min.x && a.min.y < b.max.y && a.max.y > b.min.y;
const zone = (r, m = 0) => ({ min:{ x:(r.x0 - m) * U, y:((r.y0 ?? r.y - r.h) - m) * U }, max:{ x:(r.x1 + m) * U, y:(r.y + m) * U } });
const gonfle = (b, m) => ({ min:{ x:b.min.x - m, y:b.min.y - m }, max:{ x:b.max.x + m, y:b.max.y + m } });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function eclats(w, x, y, n, c, v = 4, g = .12) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = Math.random() * v; w.part.push({ x, y, vx:Math.cos(a) * s, vy:Math.sin(a) * s - 1, c:c[i % c.length], r:2 + Math.random() * 5, t:30 + Math.random() * 35, g }); } if (w.part.length > 420) w.part.splice(0, w.part.length - 420); }
function oter(w, o, c) {
  const i = w.obj.indexOf(o); if (i < 0) return;
  w.obj.splice(i, 1); Composite.remove(w.eng.world, o.b);
  if (w.porte === o) w.porte = null; if (w.monture === o) descendre(w);
  eclats(w, o.b.position.x, o.b.position.y, 14, c || [ENCRE, '#fffaf0']);
}
function poser(w, s, x, y, a) {
  const o = corps(s, x, y, a); Composite.add(w.eng.world, o.b); w.obj.push(o);
  o.lettres = [...s.nom].slice(0, 24).map((c, i, l) => ({ c, dx:(i - l.length / 2) * 22, dy:-o.h / 2 - 60 - Math.random() * 40 }));
  if (w.obj.filter(k => !k.tir).length > MAXOBJ) oter(w, w.obj.find(k => !k.tir && k !== w.monture && k !== w.porte) || w.obj[0]);
  ev.son('pose', o.poids); return o;
}
function placeLibre(w, s, x, y, a) { const o = corps(s, x, y, a); return !Query.collides(o.b, w.eng.world.bodies.filter(b => b.isStatic || b === w.h)).some(c => c.depth > 3); }

/* ---------- Braise ---------- */
function mourir(w, pourquoi) {
  if (w.jeu !== 'libre') return;
  w.jeu = 'mort'; w.vol = null; w.tm = 45; w.morts++; descendre(w); w.porte = null;
  eclats(w, w.h.position.x, w.h.position.y, 26, ['#ff6a2b', '#ffcc2e', '#fffaf0'], 6); ev.son('mort'); ev.mort(pourquoi);
}
function renaitre(w) {
  const r = w.silence ? w.retours[0] : w.retour;
  if (w.silence) { w.silence.x = -9; w.silence.on = false; }
  let y = r.y * U - HH / 2 - 3;
  Body.setPosition(w.h, { x:r.x * U, y }); Body.setVelocity(w.h, { x:0, y:0 });
  for (const o of [...w.obj]) if (o.b.isStatic !== true && boites(o.b.bounds, w.h.bounds)) oter(w, o);
  for (const k of w.cles) if (!k.prise && k.b.position.y > (w.retours[0].y + 14) * U) { Body.setPosition(k.b, { x:k.x * U, y:k.y * U }); Body.setVelocity(k.b, { x:0, y:0 }); }
  reposerEnnemis(w); w.chaleur = 1; w.jeu = 'libre'; eclats(w, r.x * U, y, 12, ['#ffcc2e', '#fffaf0'], 3);
}
const selle = o => { const y = dessus(o.b, o.b.position.x); return (y < Infinity ? y : o.b.bounds.min.y) + Math.min(10, o.h * .15); }; // là où l'on s'assoit
function descendre(w) {
  const o = w.monture; if (!o) return; w.monture = null; w.h.collisionFilter.mask = TERRE | LIBRE;
  for (const k of w.cles) if (k.sur) { k.sur = null; k.b.isSensor = false; if (!w.porte) w.porte = k; } o.immerge = false;
  Body.setPosition(w.h, { x:o.b.position.x, y:selle(o) - HH / 2 - 12 }); Body.setVelocity(w.h, { x:Body.getVelocity(o.b).x, y:-3 });
  if (o.inertie) { Body.setInertia(o.b, o.inertie); o.inertie = 0; }
}
// Les deux bouts d'un câble, du plus haut au plus bas.
function cable(o) {
  const loc = o.s.cable || [[2, 6], [98, 57]], c = Math.cos(o.b.angle), s = Math.sin(o.b.angle);
  const [A, B] = loc.map(([x, y]) => { const u = x / 100 * o.w - o.com.x, v = y / 100 * o.h - o.com.y; return { x:o.b.position.x + u * c - v * s, y:o.b.position.y + u * s + v * c }; });
  return A.y <= B.y ? [A, B] : [B, A];
}
function lacher(w, vx, vy) { w.monture = null; w.h.collisionFilter.mask = TERRE | LIBRE; Body.setVelocity(w.h, { x:vx, y:vy }); }
function glisser(w, o) {
  const [A, B] = cable(o), l = dist(A, B), h = w.h, dx = (B.x - A.x) / l, dy = (B.y - A.y) / l; o.gv = Math.min(o.gv + .16, 9); o.gt += o.gv / l; w.dir = Math.sign(dx) || 1;
  const p = { x:lerp(A.x, B.x, Math.min(1, o.gt)), y:lerp(A.y, B.y, Math.min(1, o.gt)) + HH / 2 + 6 }, av = { ...h.position };
  Body.setPosition(h, p); if (w.t % 3 === 0) eclats(w, p.x, p.y - HH / 2 - 6, 1, ['#ffcc2e'], 2);
  if (Query.collides(h, w.eng.world.bodies.filter(b => b.isStatic && !b.obj)).length) { Body.setPosition(h, av); return lacher(w, 0, 0); }
  Body.setVelocity(h, { x:0, y:0 }); if (w.saut > 0) { w.saut = 0; ev.succ('zip'); return lacher(w, dx * o.gv, -5); }
  if (o.gt >= 1) { ev.succ('zip'); lacher(w, dx * o.gv, dy * o.gv - 2); }
}
function cible(w) { // ce que E ferait
  const p = w.h.position; let m = null, md = 1e9;
  for (const o of [...w.obj, ...w.cles.filter(k => !k.prise)]) {
    if (o.tir) continue; const engin = o.s && (o.P('tire') || o.P('lance'));
    const b = o.b.bounds, d = Math.hypot(Math.max(b.min.x - p.x, 0, p.x - b.max.x), Math.max(b.min.y - p.y, 0, p.y - b.max.y));
    if (d > U * (o.s && !o.monte && !engin ? 1.1 : o.s && o.P('nage') ? 2.8 : 1.9) || (!o.monte && !engin && (o.poids > 5.5 || (o.s && o.b.isStatic)))) continue;
    if (d - (o.monte ? 0 : 4) < md) { md = d; m = o; }
  }
  return m;
}
// ce que E ferait, en un mot
const presCata = w => w.obj.find(o => o !== w.porte && o.P('lance') && boites(gonfle(o.b.bounds, 1.6 * U), w.h.bounds));
function verbe(w) {
  if (w.monture) return [null, 'Sortir'];
  if (w.porte) { const c = presCata(w); return c ? [c, 'Lancer'] : [null, 'Lâcher']; }
  const o = cible(w); if (!o) return [null, ''];
  return [o, !o.P ? 'Prendre' : o.P('tire') ? 'Tirer' : o.P('lance') ? 'Se lancer' : o.P('glisse') ? 'Glisser' : o.monte ? 'Monter' : 'Prendre'];
}
function redresser(o) { if (Math.abs(Math.sin(o.b.angle)) > .3 || Math.cos(o.b.angle) < 0) { Body.setAngle(o.b, 0); Body.setPosition(o.b, { x:o.b.position.x, y:o.b.position.y - U * .6 }); } }
function tirerCanon(w, o) {
  if (o.recharge > w.t) return; o.recharge = w.t + 40; redresser(o); o.face = w.dir;
  if (!o.groupe) { o.groupe = Body.nextGroup(true); for (const q of o.b.parts) q.collisionFilter = { ...q.collisionFilter, group:o.groupe }; }
  const p = o.b.position, x = p.x + w.dir * o.w * .42, y = o.b.bounds.min.y + o.h * .22, k = corps(o.s.fleche ? (tirerCanon.f ??= { nom:'', w:1.8, h:.4, kg:6, mat:'bois', pouv:[], tags:[], dessin:tracer(1.8, .4, 'r 1 1.5 13 1 #a8602a;p 13,0.3 17.8,2 13,3.7 g;=p 0.2,0.2 4,1.5 4,2.5 0.2,3.8 r') }) : (tirerCanon.s ??= { ...MOTS['boulet de canon'], w:.8, h:.8, kg:30, pouv:['perce'], tags:[], img:null }), x, y);
  if (o.s.fleche) { k.face = w.dir; Body.setInertia(k.b, Infinity); }
  k.tir = 170; k.montre = k.refus = 1; for (const q of k.b.parts) q.collisionFilter = { ...q.collisionFilter, group:o.groupe };
  Composite.add(w.eng.world, k.b); w.obj.push(k); Body.setVelocity(k.b, { x:w.dir * 16, y:-2.5 }); if (!o.b.isStatic) Body.setVelocity(o.b, { x:-w.dir * 2.2, y:-1 });
  o.gigue = 1; if (!o.s.fleche) w.secousse = 7; ev.son(o.s.fleche ? 'saut' : 'canon'); eclats(w, x + w.dir * 20, y, 18, ['#ffcc2e', '#fffaf0', '#8a8a96'], 5, 0);
}
function catapulter(w, c, o) { // o : l'objet tenu, sinon c'est Braise qui part
  redresser(c); c.face = w.dir; c.gigue = 1; const x = c.b.position.x, y = c.b.bounds.min.y; ev.son('canon');
  if (o) { w.porte = null; const h = (o.b.bounds.max.y - o.b.bounds.min.y) / 2; Body.setPosition(o.b, { x, y:y - h - 6 }); Body.setVelocity(o.b, { x:w.dir * 11, y:-9 }); return; }
  const av = { ...w.h.position }; Body.setPosition(w.h, { x, y:y - HH / 2 - 6 });
  if (Query.collides(w.h, w.eng.world.bodies.filter(b => b.isStatic && !b.obj)).length) Body.setPosition(w.h, av);
  w.grimpe = false; w.coyote = 0; w.ressort = 1; w.vol = { v:w.dir * 8.2, n:0 }; Body.setVelocity(w.h, { x:w.vol.v, y:-11.5 }); eclats(w, x, y, 16, ['#fffaf0', '#ffcc2e'], 5);
}
function action(w) {
  if (w.jeu !== 'libre') return;
  if (w.monture && w.monture.immerge) { ev.dire('Pas ici, malheureux. Remonte d’abord.', false); return; }
  if (w.monture) { w.monture.P('glisse') ? lacher(w, w.dir * 3, 0) : descendre(w); ev.son('saut'); return; }
  if (w.porte) {
    const ca = w.porte.s && presCata(w); if (ca) return catapulter(w, ca, w.porte);
    const o = w.porte, long = o.b.bounds.max.x - o.b.bounds.min.x; w.porte = null;
    const y = w.h.position.y - HH / 2, f = o.s && o.s.pouv.includes('ballon') ? 0 : 1;
    Body.setVelocity(o.b, { x:w.dir * (long > 90 ? 2 : 6) * f, y:-3 * f }); ev.son('saut'); return;
  }
  const o = cible(w); if (!o) return;
  if (o.P && o.P('tire')) return tirerCanon(w, o);
  if (o.P && o.P('lance')) return catapulter(w, o);
  if (o.P && o.P('glisse')) { const [A, B] = cable(o); w.monture = o; o.gv = 1.5; o.gt = clamp((w.h.position.x - A.x) / ((B.x - A.x) || 1), 0, .85); w.h.collisionFilter.mask = 0; w.saut = 0; ev.son('zip'); return; }
  if (o.monte) {
    if (o.P('vole') && o.s.tags.includes('vivant')) ev.succ('dragon');
    w.monture = o; if (Math.abs(Math.sin(o.b.angle)) > .3 || Math.cos(o.b.angle) < 0) { Body.setAngle(o.b, 0); Body.setPosition(o.b, { x:o.b.position.x, y:o.b.position.y - U }); }
    o.inertie = o.b.inertia; Body.setInertia(o.b, Infinity); Body.setAngle(o.b, 0); w.h.collisionFilter.mask = 0; ev.son('prend');
    if (!o.dit) { o.dit = 1; ev.dire(o.P('vole') ? 'Flèches pour voler. Le carburant est compté.' : o.P('plonge') ? 'Bas pour plonger, haut pour remonter.' : o.P('nage') ? 'Flèches pour naviguer, E pour descendre.' : 'Flèches pour avancer, E pour descendre.'); }
  } else { w.porte = o; Body.setAngle(o.b, 0); ev.son('prend'); }
}
const dansEau = (w, x, y) => w.eaux.find(e => !e.gel && x > e.x0 * U && x < e.x1 * U && y > e.y * U);

// Braise passe devant ce qui est trop haut pour elle et marche sur le dessus du reste.
function dessus(b, x) {
  let m = Infinity;
  for (const p of b.parts.length > 1 ? b.parts.slice(1) : b.parts) { if (x < p.bounds.min.x || x > p.bounds.max.x) continue; const v = p.vertices; for (let i = 0; i < v.length; i++) { const a = v[i], c = v[(i + 1) % v.length]; if ((a.x <= x) !== (c.x <= x)) m = Math.min(m, a.y + (c.y - a.y) * (x - a.x) / (c.x - a.x)); } }
  return m;
}
function franchir(w) {
  const h = w.h, y = h.bounds.max.y, x = h.position.x;
  for (const o of w.obj) {
    if (o.P('grimpe') || o.P('glisse') || o.P('portail')) continue; let p = false;
    if (boites(gonfle(o.b.bounds, 14), h.bounds)) {
      const c = dessus(o.b, x), k = Math.min(dessus(o.b, x - HW / 2 - 5), dessus(o.b, x + HW / 2 + 5));
      p = c < Infinity ? c < y - (o.passe ? 7 : 16) && (o.passe || y - c > 1.2 * U) : k < y - (o.passe ? 7 : 1.2 * U);
    }
    if (p !== !!o.passe) { o.passe = p; for (const q of o.b.parts) q.collisionFilter = { ...q.collisionFilter, category:p ? PASSE : LIBRE }; }
  }
}
function bouger(w) {
  const h = w.h, v = Body.getVelocity(h), dx = T.d - T.g;
  if (dx) w.dir = dx;
  if (w.silence && dx) w.silence.on = true;
  if (w.page.vent) { // des rafales, trois secondes sur cinq et demie
    const c = w.t % 330, f = c > 150 ? Math.min(1, (c - 150) / 20, (330 - c) / 14) : 0, y = h.position.y, abri = w.obj.some(o => o !== w.porte && o.choc >= 2 && o.b.bounds.min.x > h.position.x - 6 && o.b.bounds.min.x < h.position.x + 4.5 * U && o.b.bounds.min.y < y - 4 && o.b.bounds.max.y > y - 10);
    w.rafale = f; w.souffle = -5.4 * f * (abri ? .06 : 1); if (c === 150) ev.son('rafale'); if (f > .2 && w.t % 2 === 0) w.part.push({ x:h.position.x + (Math.random() * 1.6 - .2) * 11 * U, y:y + (Math.random() - .7) * 8 * U, vx:-15 * f, vy:0, c:'#fffaf0', r:2.2, t:40, g:0 });
    if (f) for (const o of w.obj) if (!o.b.isStatic && o !== w.porte && o.choc < 2.5) { const q = Body.getVelocity(o.b); Body.setVelocity(o.b, { x:Math.max(-7, q.x - .5 * f), y:q.y }); }
  }
  const o = w.monture; if (h.position.y < -14 * U) ev.succ('haut');
  if (o && o.P('glisse')) return glisser(w, o);
  if (o) {
    const b = o.b, vb = Body.getVelocity(b), eau = dansEau(w, b.position.x, b.bounds.max.y - 4); let vx = vb.x, vy = vb.y;
    if (o.P('vole') && o.carb > 0) {
      if (T.h || T.b || dx) { o.carb--; } vx = lerp(vx, dx * 5, .1); vy = lerp(vy, T.h ? -4 : T.b ? 4 : 0, .14) - w.g0;
      if (w.t % 5 === 0 && (T.h || dx)) eclats(w, b.position.x, b.bounds.max.y, 1, ['#fffaf0'], 1, 0);
      if (o.carb === 0) ev.dire('Plus de carburant.');
    } else if (o.P('vole')) { vx = lerp(vx, dx * 2.5, .05); vy = Math.min(vy, 2.2); }
    else if (o.P('plonge') && eau) { vx = lerp(vx, dx * 4, .07); vy = lerp(vy, T.b ? 3.2 : T.h && b.position.y > eau.y * U ? -3.2 : 0, .12) - w.g0; if ((T.b || dx) && w.t % 9 === 0) eclats(w, b.position.x - w.dir * o.w * .4, b.position.y, 1, ['#d6f6fb'], 1, -.05); }
    else if (o.P('nage') && eau) vx = lerp(vx, dx * 4, .06);
    else if (o.P('roule')) { vx = lerp(vx, dx * 5.5, .1); if (T.h && touche(w, w.pied, b.position.x, b.bounds.max.y + 3, solides(w).filter(k => k !== b)).length) vy = -7; }
    else vx = lerp(vx, dx * 1.2, .08);
    if (o.b.isStatic) descendre(w); else Body.setVelocity(b, { x:vx, y:vy });
    if (dx) o.face = dx; const haut = selle(o) - HH / 2; o.immerge = !!(o.P('plonge') && eau && haut + HH * .3 > eau.y * U);
    Body.setPosition(h, { x:b.position.x, y:o.immerge ? b.position.y : haut });
    for (const k of w.cles) { if (!k.prise && !k.sur && boites(gonfle(b.bounds, 12), k.b.bounds)) { k.sur = o; k.b.isSensor = true; ev.son('cle'); ev.dire('Clé récupérée. Elle te suit.', false); } if (k.sur === o) { Body.setPosition(k.b, { x:b.position.x - w.dir * 14, y:b.bounds.min.y - 10 }); Body.setVelocity(k.b, { x:0, y:0 }); } }
    Body.setVelocity(h, { x:0, y:0 });
    return;
  }
  franchir(w);
  const l = solides(w), pied = touche(w, w.pied, h.position.x, h.bounds.max.y + 2, l), so = pied.map(c => (c.bodyA === w.pied || c.bodyA.parent === w.pied ? c.bodyB : c.bodyA).parent);
  const sol = pied.length && v.y > -1.2; if (sol) { if (!w.sol) { w.ecrase = clamp(w.vy0 / 14, 0, .4); } w.coyote = 7; } w.sol = sol; w.vy0 = v.y;
  // grimper
  const ech = w.obj.find(k => k.P('grimpe') && k !== w.porte && k.ne > 8 && boites({ min:{ x:k.b.bounds.min.x - 4, y:k.b.bounds.min.y - 6 }, max:{ x:k.b.bounds.max.x + 4, y:k.b.bounds.max.y } }, h.bounds) && Math.abs(h.position.x - k.b.position.x) < Math.max(k.w * .38, 30));
  if (ech && (T.h || T.b)) w.grimpe = true; if (!ech) { if (w.grimpe && T.h) Body.setVelocity(h, { x:dx * 3, y:-4.6 }); w.grimpe = false; }
  if (w.grimpe) {
    if (sol && T.b) w.grimpe = false;
    if (dx && !T.h && !T.b && w.saut > 0) { w.grimpe = false; }
    Body.setVelocity(h, { x:dx * 2.2, y:T.h ? -3.6 : T.b ? 3.6 : -w.g0 }); w.marche += .15 * (T.h || T.b); return;
  }
  let sousV = 0; for (const b of so) if (!b.isStatic) sousV = Body.getVelocity(b).x;
  const glace = so.some(b => b.glace || (b.obj && b.obj.s.mat === 'glace'));
  const la = w.laves.find(l => h.position.x > l.x0 * U && h.position.x < l.x1 * U && h.bounds.max.y > l.y * U + 6);
  if (la) { // nager dans la lave
    if (!w.bain) { w.bain = 1; ev.dire('Ah. Mais oui. Tu es une flamme.'); ev.succ('lave'); ev.son('feu'); } w.chaleur = 1; const surf = h.position.y < la.y * U + 14; if (w.saut && surf) { w.saut = 0; Body.setVelocity(h, { x:v.x, y:-6.8 }); ev.son('saut'); return; }
    if (w.t % 5 === 0) eclats(w, h.position.x, la.y * U, 1, ['#ffcc2e', '#ff6a2b'], 2, -.03); Body.setVelocity(h, { x:lerp(v.x, dx * 3.2, .12), y:lerp(v.y, h.position.y > la.y * U + 6 ? -1.8 : .5, .14) - w.g0 }); w.marche += Math.abs(v.x) * .04; return;
  }
  let vx = lerp(v.x, dx * 3.5 + sousV + w.souffle, sol ? (glace ? .05 : .28) : .14), vy = v.y;
  if (w.vol) { w.vol.n++; if ((w.vol.n > 6 && (sol || Math.abs(v.x) < .8)) || w.vol.n > 200) w.vol = null; else { if (dx && Math.sign(w.vol.v) !== dx) w.vol.v *= .94; vx = w.vol.v; } } // lancé par une catapulte
  if (w.saut > 0) w.saut--; if (w.coyote > 0 && !sol) w.coyote--;
  if (w.saut && w.coyote) { vy = -6.5; w.saut = w.coyote = 0; w.sol = false; ev.son('saut'); }
  if (!T.h && vy < -3 && !w.ressort) vy *= .86; if (vy > -3) w.ressort = 0;
  for (const b of so) if (b.obj && b.obj.P('rebond') && b.obj.ne > 10 && v.y > -1) { vy = -(b.obj.w > 60 || b.obj.h > 60 ? 12.6 : 10.8); w.ressort = 1; w.coyote = 0; ev.son('boing'); b.obj.gigue = 1; eclats(w, h.position.x, h.bounds.max.y, 6, ['#fffaf0'], 3); break; }
  // petites marches
  if (dx && sol) { const av = h.position.x + dx * (HW / 2 + 4); if (touche(w, w.bas, av, h.bounds.max.y - 7, l).length && !touche(w, w.genou, av, h.bounds.max.y - HH * .72, l).length) { Body.setPosition(h, { x:h.position.x + dx, y:h.position.y - 6 }); vy = Math.min(vy, 0); } }
  const p = w.porte; w.plane = false;
  if (p) {
    if (p.P && p.P('ballon')) { vy = lerp(vy, T.b ? 2.5 : -2.8, .12) - w.g0; }
    else if (p.P && p.P('abri') && vy > 1.6) { vy = 1.6; w.plane = true; }
  }
  Body.setVelocity(h, { x:vx, y:Math.min(vy, 13) });
  if ((Math.abs(vx) > 1.4 || Math.abs(vy) > 3) && w.t % 5 === 0 && TENUE.t !== 'rien') {
    const tx = { etincelles:[['✦', '#ffcc2e'], ['✦', '#fffaf0']], virgules:[[',', w.pal.sol], [';', w.pal.sol]], bulles:[['o', '#ffffff']], alphabet:[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(k => [k, '#fffaf0']), coeurs:[['♥', '#ff5d6e']], etoiles:[['★', '#ffcc2e'], ['★', '#ff8fb0']], notes:[['♪', '#fffaf0'], ['♫', '#ffcc2e']], flocons:[['*', '#fffaf0'], ['*', '#b5ecf7']] }[TENUE.t], [txt, c] = tx[Math.floor(Math.random() * tx.length)];
    w.part.push({ x:h.position.x - Math.sign(vx) * 10, y:h.position.y + Math.random() * 14 - 4, vx:-vx * .12 + Math.random() - .5, vy:-.7, c, txt, r:18, t:46, g:.012 });
  }
  if (Math.abs(vx) > .5 && sol) w.marche += Math.abs(vx) * .07;
}

/* ---------- pouvoirs et obstacles ---------- */
const bruler = (w, r) => { if (!r.feu) { r.feu = 80; ev.son('feu'); } };
function exploser(w, o) {
  const p = { ...o.b.position }, R = 4.2 * U; for (const k of w.obj) if (k !== o && k.meche > 9 && dist(k.b.position, p) < R * 1.3) { k.meche = 9; ev.succ('boum'); } oter(w, o, ['#ff6a2b', '#ffcc2e', ENCRE]); eclats(w, p.x, p.y, 50, ['#ff6a2b', '#ffcc2e', '#fffaf0', ENCRE], 11); w.secousse = 16; ev.son('boum'); w.flash = { ...p, t:14 }; boumEnnemis(w, p, R);
  for (const r of w.rocs) if (!r.casse && dist(p, { x:clamp(p.x, r.x0 * U, r.x1 * U), y:clamp(p.y, r.y0 * U, r.y * U) }) < R) casser(w, r);
  for (const r of w.ronces) if (!r.casse && dist(p, { x:clamp(p.x, r.x0 * U, r.x1 * U), y:clamp(p.y, r.y0 * U, r.y * U) }) < R) bruler(w, r);
  for (const b of w.betes) if (!b.perso && !b.ok && Math.abs(p.x - (b.x0 + b.x1) / 2 * U) < R * 1.6) partir(w, b, 'Aah !');
  for (const k of w.obj) { const d = dist(k.b.position, p); if (d < R * 1.3 && !k.b.isStatic) { const f = (1 - d / R / 1.3) * 16 / Math.max(1, k.poids * .25); Body.setVelocity(k.b, { x:(k.b.position.x - p.x) / (d || 1) * f, y:(k.b.position.y - p.y) / (d || 1) * f - 3 }); } }
  if (dist(w.h.position, p) < R * .55) mourir(w, 'Trop près.');
}
function casser(w, r) { r.casse = true; Composite.remove(w.eng.world, r.b); ev.son('casse'); w.secousse = 10; for (let i = 0; i < 5; i++) eclats(w, lerp(r.x0, r.x1, Math.random()) * U, lerp(r.y0, r.y, i / 5) * U, 8, [w.pal.sol, w.pal.mi], 5); }
function partir(w, b, dit) { b.ok = true; b.bulle = dit; Composite.remove(w.eng.world, b.b); ev.son('bete'); eclats(w, (b.x0 + b.x1) / 2 * U, (b.y - b.h) * U, 14, ['#fffaf0', '#ff8fb0'], 4); }

// le chat ne mange ni légumes ni sucreries, le géant ne se console pas avec un meuble
const PAS_CHAT = /(^| )(pomme|poire|banane|citron|orange|fraise|framboise|cerise|raisin|ananas|pasteque|melon|peche|abricot|prune|kiwi|mangue|figue|myrtille|mure|noix|noisette|mandarine|clementine|pamplemousse|avocat|carotte|tomate|salade|chou|chou fleur|brocoli|navet|radis|poireau|oignon|ail|courgette|aubergine|concombre|patate|pomme de terre|epinard|haricot|petit pois|mais|champignon|citrouille|potiron|legume|fruit|bonbon|sucette|chocolat|gateau|tarte|cookie|biscuit|donut|beignet|gaufre|crepe|macaron|marshmallow|guimauve|barbe a papa|glace|sorbet|esquimau|miel|confiture|pain|brioche|croissant|chocolatine|popcorn|cafe|the|vin|biere|soda|coca|soupe|frite|riz|nouille|pate|cereale|olive|cornichon|piment|poivron|coco|amande|cacahuete|pistache|groseille|cassis|papaye|datte|echalote|laitue|caramel|reglisse|churros|muffin|cupcake|madeleine|flan|quiche|pancake|galette|nutella|ketchup|moutarde|mayonnaise|compote|jus|canette|cola|limonade|cocktail|champagne|cidre|verre|spaghetti|ramen|muesli|semoule|couscous|puree|omelette|tartine|toast|guacamole)s?( |$)/;
const PAS_GEANT = /(^| )(chaise|table|fauteuil|canape|sofa|tapis|voiture|bateau|avion|chemise|veste|costume|pantalon|jean|short|slip|culotte|calecon|jupe|robe|t shirt|maillot|habit|vetement|cravate|chaussure|chaussette|savon|eponge|fromage|carte|rideau|nappe|serviette|sac|papier|trampoline|mousse)s?( |$)/;
const difficile = (t, s) => t.qui === 'chat' ? t.veut.includes('mangeable') && !s.tags.includes('vivant') && PAS_CHAT.test(sansAccent(s.nom)) && !/chat|croquette|poisson|thon|viande|poulet|saucisse|jambon/.test(sansAccent(s.nom)) : t.qui === 'geant' && !s.tags.includes('musique') && PAS_GEANT.test(sansAccent(s.nom));
function pouvoirs(w) {
  const h = w.h;
  for (const o of [...w.obj]) {
    const b = o.b, z = gonfle(b.bounds, 8); o.ne++; if (o.tir && --o.tir <= 0) { oter(w, o); continue; } if (o.gigue) o.gigue *= .9;
    if (!Number.isFinite(b.position.x) || b.position.y > 26 * U) { oter(w, o); continue; }
    if (o.P('ballon') && o !== w.porte && !b.isStatic) { Body.setVelocity(b, { x:Body.getVelocity(b).x * .97, y:lerp(Body.getVelocity(b).y, o.ne < 200 ? -.35 : -1, .1) }); if (b.position.y < -26 * U) { oter(w, o); continue; } }
    // tout rebondit sur ce qui rebondit
    if (o.P('rebond')) for (const k of w.obj) if (k !== o && !k.P('rebond') && k !== w.porte && !k.b.isStatic && k.vyp > 2.2 && k.b.bounds.max.y < b.bounds.min.y + 16 && boites(z, k.b.bounds)) { Body.setVelocity(k.b, { x:Body.getVelocity(k.b).x, y:k.s.tags.includes('vivant') ? -clamp(k.vyp * .95 + 1.5, 5, 12) : -Math.min(k.vyp * .85, 12) }); k.vyp = 0; o.gigue = 1; ev.son('boing'); if (k.s.tags.includes('vivant')) ev.succ('boing'); }
    // l'eau éteint et fait pousser
    if (o.P('eau')) for (const k of [...w.obj]) if (k !== o && boites(gonfle(z, 20), k.b.bounds)) { if (k.feu) { k.feu = 0; ev.son('plouf'); } if (k.P('feu') && k.s.mat === 'feu') { oter(w, k, ['#fffaf0']); ev.son('plouf'); } k.arrose = 1; }
    if (o.s.mat === 'vegetal' && o !== w.porte && (o.pl || 0) < 60) {
      if (o.arrose || w.pluies.some(r => b.position.x > r.x0 * U && b.position.x < r.x1 * U && !w.obj.some(k => k !== o && k.b.bounds.min.x < b.position.x && k.b.bounds.max.x > b.position.x && k.b.bounds.max.y < b.bounds.min.y))) {
        o.pl = (o.pl || 0) + 1; if (o.pl === 1) { ev.son('pousse'); ev.succ('jardin'); } const fait = b.isStatic; Body.scale(b, 1.012, 1.012); if (o.P('grimpe') && !fait) Body.setInertia(b, Infinity); Body.setPosition(b, { x:b.position.x, y:b.position.y - o.h * .006 }); o.w *= 1.012; o.h *= 1.012; o.ech = (o.ech || 1) * 1.012; o.poids *= 1.024; if (o.pl % 6 === 0) eclats(w, b.position.x, b.bounds.min.y, 3, ['#43a85f', '#7ee0a0'], 3);
      }
    }
    // l'eau porte
    for (const e of w.eaux) if (!e.gel && b.bounds.max.y > e.y * U && b.position.x > e.x0 * U && b.position.x < e.x1 * U && !b.isStatic) {
      const f = clamp((b.bounds.max.y - e.y * U) / (b.bounds.max.y - b.bounds.min.y), 0, 1), v = Body.getVelocity(b), flotte = o.P('nage') || MATIERES[o.s.mat].d < 1;
      const port = o === w.monture && o.P('plonge') ? 0 : flotte ? (o.P('nage') ? 3.2 : 1 / Math.max(.35, MATIERES[o.s.mat].d) * 1.25) : .55;
      Body.setVelocity(b, { x:v.x * .97, y:v.y * .93 - w.g0 * f * port }); Body.setAngularVelocity(b, Body.getAngularVelocity(b) * .92 - (flotte ? Math.sin(b.angle) * .006 : 0));
      if (!o.mouille) { o.mouille = 1; ev.son('plouf'); eclats(w, b.position.x, e.y * U, 18, [w.pal.eau, '#fffaf0'], 6); }
      if (o.P('froid')) { e.gel = 1; ev.succ('gel'); e.b = Bodies.rectangle((e.x0 + e.x1) / 2 * U, (e.y + .3) * U, (e.x1 - e.x0) * U, .6 * U, { isStatic:true, friction:.02, collisionFilter:{ group:0, category:TERRE, mask:LIBRE | PASSE | CHAIR } }); e.b.glace = 1; Composite.add(w.eng.world, e.b); ev.son('gel'); for (const k of w.obj) if (boites(k.b.bounds, e.b.bounds) && !k.b.isStatic) { Body.setPosition(k.b, { x:k.b.position.x, y:k.b.position.y - (k.b.bounds.max.y - e.y * U) - 1 }); } }
      else if (o.s.mat === 'feu') { oter(w, o, ['#fffaf0']); break; }
    }
    if (!w.obj.includes(o)) continue;
    if (o.meche && --o.meche <= 0) { exploser(w, o); continue; }
    if (o.meche && w.t % 4 === 0) eclats(w, b.position.x + o.w * .3, b.bounds.min.y, 1, ['#ffcc2e'], 2);
    if (o.feu) { o.feu--; if (w.t % 3 === 0) eclats(w, lerp(b.bounds.min.x, b.bounds.max.x, Math.random()), b.position.y, 1, ['#ff6a2b', '#ffcc2e'], 2, -.08); if (!o.feu) { oter(w, o, [ENCRE, '#666']); continue; } }
    // un papier sous une flamme
    if (MATIERES[o.s.mat].fragile && !o.feu && w.jeu === 'libre' && boites(z, h.bounds)) { o.feu = 110; ev.succ('papier'); }
    if (o.P('feu')) { for (const k of w.obj) if (k !== o && !k.feu && MATIERES[k.s.mat].brule && !k.P('feu') && boites(z, k.b.bounds)) { k.feu = 150; ev.son('feu'); } }
    for (const r of w.ronces) if (!r.casse && !r.feu && boites(z, zone(r))) { if (o.P('feu')) bruler(w, r); else if (o.P('coupe')) { r.casse = true; Composite.remove(w.eng.world, r.b); ev.son('coupe'); for (let i = 0; i < 5; i++) eclats(w, lerp(r.x0, r.x1, Math.random()) * U, lerp(r.y0, r.y, i / 5) * U, 8, ['#43a85f', '#1f6e46'], 4); } }
    const vit = Body.getSpeed(b);
    for (const r of w.rocs) if (!r.casse && boites(z, zone(r)) && (o.P('perce') || o.choc * Math.max(vit, o.v0 || 0) > 24)) casser(w, r);
    o.v1 = o.v0; o.v0 = vit; o.vyp = Body.getVelocity(b).y;
    for (const t of w.betes) if (t.perso && !t.ok && !o.montre && o.ne > 45 && boites(b.bounds, zone(t, 3.2))) { o.montre = 1; ev.perso(w, t, o); }
    if (!w.obj.includes(o)) continue;
    for (const t of w.betes) if (!t.perso && !t.ok && boites(b.bounds, zone(t, 2.6)) && o.ne > 20) {
      const eff = o.s.tags.includes('effrayant'), oui = o.s.tags.some(k => t.veut.includes(k)) && !difficile(t, o.s);
      if (oui || eff) { ev.succ(oui ? 'ami' : 'peur'); partir(w, t, oui ? 'Oh. Merci.' : 'Aaah !'); if (oui && o.s.tags.includes('mangeable') && t.veut.includes('mangeable')) { oter(w, o); break; } }
      else if (!o.refus) { o.refus = 1; t.bulle = difficile(t, o.s) && o.s.tags.some(k => t.veut.includes(k)) ? (t.qui === 'chat' ? 'Je suis un chat, pas un lapin.' : 'C’est doux, ça ? Mouais.') : 'Non merci.'; t.tb = 130; ev.son('non'); }
    }
    if (o.P('aimant')) for (const k of [...w.cles.filter(c => !c.prise), ...w.obj.filter(c => c !== o && c.s.mat === 'metal')]) { const d = dist(k.b.position, b.position); if (d < 11 * U && d > U && !k.b.isStatic) { const v = Body.getVelocity(k.b); Body.setVelocity(k.b, { x:v.x * .95 + (b.position.x - k.b.position.x) / d * .55, y:v.y * .95 + (b.position.y - k.b.position.y) / d * .55 - .15 }); } }
    if (o.P('vent')) { // souffle vers le haut s'il est couché, sinon devant lui
      const up = Math.abs(Math.sin(b.angle)) > .7, zx = up ? { min:{ x:b.position.x - 1.4 * U, y:b.position.y - 9 * U }, max:{ x:b.position.x + 1.4 * U, y:b.position.y } } : { min:{ x:b.position.x, y:b.bounds.min.y - 10 }, max:{ x:b.position.x + 10 * U, y:b.bounds.max.y } };
      for (const k of [h, ...w.obj.filter(c => c !== o && !c.b.isStatic).map(c => c.b)]) if (boites(zx, k.bounds)) { const v = Body.getVelocity(k), f = k.obj ? .5 / Math.max(1, k.obj.poids * .4) : .45; Body.setVelocity(k, up ? { x:v.x, y:Math.max(v.y - f, -7) } : { x:Math.min(v.x + f, 9), y:v.y }); }
      if (w.t % 4 === 0) w.part.push({ x:up ? lerp(zx.min.x, zx.max.x, Math.random()) : b.position.x + 20, y:up ? b.position.y - 20 : lerp(zx.min.y, zx.max.y, Math.random()), vx:up ? 0 : 7, vy:up ? -7 : 0, c:'#fffaf0', r:3, t:40, g:0 });
    }
  }
  for (const r of w.ronces) if (r.feu && !r.casse) { r.feu--; if (w.t % 2 === 0) eclats(w, lerp(r.x0, r.x1, Math.random()) * U, lerp(r.y0, r.y, Math.random()) * U, 1, ['#ff6a2b', '#ffcc2e'], 2, -.1); if (r.feu <= 0) { r.casse = true; Composite.remove(w.eng.world, r.b); } }
  // les cibles : il faut les toucher en plein vol, pas y glisser une chose à la main
  for (const c of w.mires) { if (c.bat) c.bat *= .93; if (!c.ok) for (const o of w.obj) if (o !== w.porte && o !== w.monture && !o.b.isStatic && Math.abs(Body.getVelocity(o.b).x) > 2.6 && boites(o.b.bounds, { min:{ x:(c.x - .5) * U, y:(c.y - c.r) * U }, max:{ x:(c.x + .5) * U, y:(c.y + c.r) * U } })) { c.ok = 1; c.bat = 1; const v = Body.getVelocity(o.b); Body.setVelocity(o.b, { x:-v.x * .3, y:-2 }); ev.son('mille'); ev.succ('mille'); eclats(w, c.x * U, c.y * U, 26, ['#e8402f', '#fffaf0', '#ffcc2e'], 7); crier(w, 'Dans le mille !', c.x * U, (c.y - 1.3) * U, '#ffcc2e'); break; } }
  // dalles, portes, clés
  for (const p of w.plaques) { p.poids = 0; const z = { min:{ x:p.x0 * U, y:(p.y - .4) * U }, max:{ x:p.x1 * U, y:p.y * U + 4 } }; for (const o of w.obj) if (o !== w.porte && !o.tir && (boites(z, o.b.bounds) || (!o.b.isStatic && Body.getSpeed(o.b) < .8 && o.b.position.x > p.x0 * U && o.b.position.x < p.x1 * U && o.b.position.y < p.y * U && w.obj.some(k => k !== o && boites(gonfle(k.b.bounds, 4), o.b.bounds))))) p.poids += o.poids + (o === w.monture ? .4 : 0); if (boites(z, h.bounds)) p.poids += .4; const ok = p.poids >= p.besoin; if (ok && !p.ok) ev.son('dalle'); p.ok = ok; p.vu = lerp(p.vu || 0, clamp(p.poids / p.besoin, 0, 1), .12); }
  for (const p of w.portes) {
    if (p.serrure && !p.ouverte) for (const k of w.cles) if (!k.prise && boites(k.b.bounds, zone(p, 1.3))) { p.ouverte = true; k.prise = true; Composite.remove(w.eng.world, k.b); if (w.porte === k) w.porte = null; ev.son('cle'); eclats(w, p.x0 * U, (p.y - 1.6) * U, 16, ['#ffcc2e']); }
    const o = p.ouverte || (p.plaque && p.plaque.ok) || (p.mire && p.mire.ok) ? 1 : 0; if (o !== p.o) { p.o += clamp(o - p.o, -.03, .03); Body.setPosition(p.b, { x:(p.x0 + p.x1) / 2 * U, y:((p.y0 + p.y) / 2 - p.o * (p.y - p.y0 - .1)) * U }); }
  }
  for (const k of w.cles) if (!k.prise && k.b.position.y > 26 * U) { Body.setPosition(k.b, { x:k.x * U, y:k.y * U }); Body.setVelocity(k.b, { x:0, y:0 }); }
  for (const b of w.betes) { if (b.ok) b.part = Math.min(1, b.part + .012); if (b.tb && --b.tb === 0) b.bulle = null; }
  // portails : les deux derniers posés se répondent
  const po = w.obj.filter(o => o.P('portail') && o !== w.porte).slice(-2);
  if (po.length === 2) {
    const dans = (o, b) => Math.abs(b.position.x - o.b.position.x) < 15 && b.position.y > o.b.bounds.min.y && b.position.y < o.b.bounds.max.y + 6;
    const passer = (b, qui) => { const i = po.findIndex(o => dans(o, b)); if (i < 0) { qui.tp = 0; return; } if (qui.tp) return; const de = po[i], vers = po[1 - i], v = Body.getVelocity(b); qui.tp = 1; eclats(w, b.position.x, b.position.y, 14, ['#8d5cff', '#d9c4ff'], 5); Body.setPosition(b, { x:vers.b.position.x, y:vers.b.bounds.max.y - (b.bounds.max.y - b.position.y) - 3 }); Body.setVelocity(b, v); eclats(w, b.position.x, b.position.y, 18, ['#8d5cff', '#d9c4ff', '#ffcc2e'], 6); ev.son('portail'); if (b === h) ev.succ('portail'); };
    if (w.jeu === 'libre' && !w.monture) passer(h, w);
    for (const o of w.obj) if (!po.includes(o) && o !== w.porte && o !== w.monture && !o.b.isStatic && o.w < 3.6 * U && o.h < 3.6 * U) passer(o.b, o);
  }
  // porter
  const p = w.porte;
  if (p) { const demi = (p.b.bounds.max.y - p.b.bounds.min.y) / 2, cy = (p.b.bounds.max.y + p.b.bounds.min.y) / 2 - p.b.position.y; Body.setPosition(p.b, { x:h.position.x + (p.com ? p.com.x - p.w / 2 : 0), y:h.position.y - HH / 2 - demi - cy - 3 }); Body.setVelocity(p.b, Body.getVelocity(h)); Body.setAngularVelocity(p.b, 0); if (p.com) Body.setAngle(p.b, 0); }
  // pluie
  let mouille = false;
  for (const r of w.pluies) if (h.position.x > r.x0 * U && h.position.x < r.x1 * U && !w.obj.some(o => o.b.bounds.min.x < h.position.x && o.b.bounds.max.x > h.position.x && o !== w.monture && o.b.bounds.min.y < h.bounds.min.y - 8)) mouille = true;
  w.chaleur = clamp(w.chaleur + (mouille ? (w.monture ? -.0034 : -.0095) : .012), 0, 1); w.mouille = mouille;
  if (w.jeu !== 'libre') return;
  if (mouille && w.t % 6 === 0) eclats(w, h.position.x, h.position.y - 10, 1, ['#fffaf0'], 1.5, -.05);
  if (w.chaleur <= 0) mourir(w, 'Éteint par la pluie.');
  if ((!(w.monture && w.monture.P('plonge')) && dansEau(w, h.position.x, h.position.y + 4)) || (!w.monture && dansEau(w, h.position.x, h.bounds.max.y - 6))) { ev.son('plouf'); mourir(w, 'Pschhh.'); }
  if (h.position.y > (w.retour.y + 13) * U) mourir(w, 'Le vide n’a pas de fond, on a vérifié.');
  for (const r of w.ronces) if (!r.casse && boites(gonfle(h.bounds, 1), zone(r, .06)) && !w.monture) mourir(w, 'Ça pique, oui.');
  if (w.sol) for (const r of w.retours) if (h.position.x > r.x * U && r.x > w.retour.x && Math.abs(h.position.y - r.y * U) < 2 * U) w.retour = r;
  // silence
  const s = w.silence;
  if (s && s.on) { s.x += s.v / 60 * (1 + clamp((h.position.x / U - s.x - 14) / 10, 0, 1.5)); for (const o of [...w.obj]) if (o.b.bounds.max.x < s.x * U) oter(w, o, ['#fff']); if (h.position.x < s.x * U + 6) mourir(w, '…'); }
  // la lave : tout le monde y fond, sauf une flamme
  for (const l of w.laves) for (const o of [...w.obj]) if (o !== w.porte && o !== w.monture && o.b.bounds.max.y > (l.y + .3) * U && o.b.position.x > l.x0 * U && o.b.position.x < l.x1 * U && !o.b.isStatic) { o.fond = (o.fond || 0) + 1; if (o.fond % 6 === 0) eclats(w, o.b.position.x, l.y * U, 1, ['#ff6a2b', '#ffcc2e'], 2, -.05); if (o.fond > (MATIERES[o.s.mat].brule ? 60 : 210)) oter(w, o, ['#ff6a2b', '#ffcc2e']); }
  majEnnemis(w); if (w.jeu !== 'libre') return;
  // la lettre perdue
  if (w.perdue && dist(w.perdue, h.position) < 40 + (w.monture ? 24 : 0)) { const q = w.perdue; w.perdue = null; eclats(w, q.x, q.y, 40, ['#ffcc2e', '#fffaf0'], 8); ev.lettre(w, q); }
  // lampe
  if (Math.abs(h.position.x - w.lampe.x * U) < U && Math.abs(h.position.y - w.lampe.y * U) < 6 * U && !page0(w)) { descendre(w); w.jeu = 'gagne'; w.tm = 0; ev.son('gagne'); ev.fin(w); }
}
const page0 = w => w.page.libre;

// Le titre : quatre lettres posées dans le monde. Braise sert de point sur le i.
function lettres(w) {
  if (w.lettres) for (const l of w.lettres) Composite.remove(w.eng.world, l.b);
  const T0 = 264, m = document.createElement('canvas').getContext('2d'); m.font = `400 ${T0}px "Abril Fatface",Didot,Georgia,serif`;
  const L4 = ['S', 'o', 'ı', 't'].map(c => { const q = m.measureText(c); return { c, av:q.width, up:q.actualBoundingBoxAscent, bas:q.actualBoundingBoxDescent, g:-q.actualBoundingBoxLeft, d:q.actualBoundingBoxRight }; }), tot = L4.reduce((a, l) => a + l.av, 0);
  let x = 22 * U - tot / 2 - (L > H ? 3.6 * U : -6);
  w.lettres = L4.map((l, i) => {
    const bw = l.d - l.g, cx = x + l.g + bw / 2, cy = -l.up / 2, v = []; const rond = l.c === 'o' || l.c === 'S';
    if (rond) for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, e = l.c === 'S' ? .55 : .9, s = (q, p) => Math.sign(q) * Math.abs(q) ** p; v.push({ x:cx + s(Math.cos(a), e) * bw / 2, y:cy + s(Math.sin(a), e) * l.up / 2 }); }
    const b = rond ? Body.create({ position:{ x:cx, y:cy }, vertices:v, isStatic:true }) : Bodies.rectangle(cx, cy, bw, l.up, { isStatic:true }); b.friction = .5; b.collisionFilter = { group:0, category:TERRE, mask:LIBRE | PASSE | CHAIR }; Composite.add(w.eng.world, b);
    const R = 2, P = 26, c = document.createElement('canvas'), k = c.getContext('2d'); c.width = (bw + P * 2) * R; c.height = (l.up + l.bas + P * 2) * R; k.scale(R, R); k.font = m.font; k.lineJoin = 'round'; const X = P - l.g, Y = P + l.up;
    k.fillStyle = k.strokeStyle = ENCRE; k.lineWidth = 9; for (let e = 0; e <= 13; e++) { k.strokeText(l.c, X + e, Y + e * .55); }
    const f = document.createElement('canvas'), z = f.getContext('2d'); f.width = c.width; f.height = c.height; z.scale(R, R); z.font = m.font; z.fillStyle = '#fffaf0'; z.fillText(l.c, X, Y); z.globalCompositeOperation = 'source-atop'; z.fillStyle = '#ffd9a0'; z.fillRect(0, P + l.up * .62, 999, 999); z.globalAlpha = .5; z.fillStyle = motifTrame(z); z.fillRect(0, P + l.up * .5, 999, l.up * .12); z.globalAlpha = .26; z.fillRect(0, P + l.up * .62, 999, 999); k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(f, 0, 0);
    const o = { ...l, x, cx, b, img:c, R, P, gigue:0, t0:6 + i * 9 }; x += l.av; return o;
  });
  for (const m of w.murs || []) Composite.remove(w.eng.world, m); const ew = Math.min(H * (w.fSol || .55) / (8.6 * U), L / ((L > H ? 21 : 13.3) * U)); w.murs = [-1, 1].map(k => Bodies.rectangle(22 * U + k * (L / ew / 2 + 30), -20 * U, 60, 60 * U, { isStatic:true, collisionFilter:{ group:0, category:TERRE, mask:LIBRE | PASSE | CHAIR } })); Composite.add(w.eng.world, w.murs);
  const i = w.lettres[2]; w.point = { x:i.cx, y:-i.up - 4 };
}
function dessLettres(w) {
  if (w.t < 6 && TROIS.attente < 70) { TROIS.attente++; w.t = 0; } // une seconde au plus, le temps que les images arrivent
  for (const l of TROIS.titre ? [...w.lettres].reverse() : w.lettres) { const t = DOUX ? 99 : w.t - l.t0, k = clamp(t / 16, 0, 1), dy = -(1 - k * k) * 15 * U - (t > 16 && t < 34 ? Math.sin((t - 16) / 18 * Math.PI) * 16 : 0); if (t === 16) { eclats(w, l.cx, 0, 14, ['#fffaf0', w.pal.herbe], 6); ev.son('pose', 6); } l.gigue *= .92; const a = Math.sin(w.t * .5) * l.gigue * .06; if (t < 0) continue; g.save(); g.translate(l.cx, dy); g.rotate(a); if (TROIS.titre) lettre3d(g, l); else g.drawImage(l.img, l.x + l.g - l.cx - l.P, -l.up - l.P, l.img.width / l.R, l.img.height / l.R); g.restore(); }
  const t = DOUX ? 99 : w.t - 44, q = TROIS.titre ? { x:w.point.x - 7, y:w.point.y - 1 } : w.point; w.h.collisionFilter.mask = 0; w.sol = 1; const k = clamp(t / 20, 0, 1), s = t > 20 && w.t % 260 < 26 ? Math.sin(w.t % 260 / 26 * Math.PI) * 40 : 0; Body.setPosition(w.h, { x:q.x, y:q.y - HH / 2 - (1 - k * k) * 14 * U - s }); Body.setVelocity(w.h, { x:0, y:0 }); w.grand = 1.45; w.dir = w.t % 520 < 260 ? 1 : -1;
}

function pas(w) { // un soixantième de seconde
  w.t++; if (w.jeu === 'libre' && !w.page.vitrine) { if (!w.parti && (T.g || T.d || T.h || w.obj.length)) w.parti = 1; if (w.parti) { if (w.chrono % 6 === 0 && w.trace.length < 6000) w.trace.push(Math.round(w.h.position.x), Math.round(w.h.position.y)); w.chrono++; } }
  if (w.jour) w.tint = Math.min(1, w.tint + .012);
  if (w.jeu === 'libre') bouger(w);
  else if (w.jeu === 'mort') { Body.setVelocity(w.h, { x:0, y:0 }); if (--w.tm <= 0) renaitre(w); }
  else { w.lampe.on = Math.min(1, w.lampe.on + .02); w.tint = Math.min(1, w.tint + .012); const v = Body.getVelocity(w.h); Body.setVelocity(w.h, { x:v.x * .8, y:v.y }); if (w.monture) { const m = Body.getVelocity(w.monture.b); Body.setVelocity(w.monture.b, { x:m.x * .8, y:m.y }); } }
  Engine.update(w.eng, 1000 / 60);
  pouvoirs(w); majMagie(w);
  for (let i = w.part.length; i--;) { const p = w.part[i]; p.vy += p.g; p.x += p.vx; p.y += p.vy; if (--p.t <= 0) w.part.splice(i, 1); }
  if (w.secousse) w.secousse--; if (w.flash && --w.flash.t <= 0) w.flash = null; w.ecrase *= .85;
}

/* ---------- dessin ---------- */
const can = document.getElementById('c'), g = can.getContext('2d'); let L = 0, H = 0, D = 1, E = 1;
const ombre = document.createElement('canvas'), go = ombre.getContext('2d');
function taille() { D = Math.min(devicePixelRatio || 1, 2); L = innerWidth; H = innerHeight; can.width = L * D; can.height = H * D; ombre.width = L / 2; ombre.height = H / 2; }
addEventListener('resize', taille); taille();
const GLYPHES = 'agSQ&eR8?BgdaG';
function fond(w) {
  const p = w.pal; w.page.envers ? g.setTransform(D, 0, 0, -D, 0, D * H) : g.setTransform(D, 0, 0, D, 0, 0);
  g.fillStyle = p.ciel; g.fillRect(0, 0, L, H);
  if (p.etoiles) { g.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { g.globalAlpha = .3 + .7 * Math.abs(Math.sin(w.t * .02 + i)); g.fillRect(((i * 197.3 - w.cam.x * .03) % L + L) % L, (i * 91.7) % (H * .8), 1.5 + i % 3, 1.5 + i % 3); } g.globalAlpha = 1; }
  if (p.lignes) { g.strokeStyle = p.lignes; g.lineWidth = 1.5; const o = (w.cam.y * E * .2) % 34; for (let y = -o; y < H; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(L, y); g.stroke(); } g.strokeStyle = '#ff8a9a'; g.lineWidth = 2.5; const x = ((L * .16 - w.cam.x * E * .12) % (L * 1.6) + L * 1.6) % (L * 1.6); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  const sx = L * .74 - w.cam.x * .02, sy = H * .34, R = p.lignes ? 0 : Math.min(L, H) * .3; g.fillStyle = p.soleil; g.beginPath(); g.arc(sx, sy, R, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(sx, sy, R, 0, 7); g.clip(); g.fillStyle = p.ciel; for (let i = 0; i < 9; i++) { const y = sy + R * (.05 + i * .115); g.fillRect(sx - R, y, R * 2, 1.5 + i * 1.5); } g.restore();
  g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  const couche = (k, c, t, y, esp, dec) => { g.fillStyle = c; g.font = `400 ${t}px "Abril Fatface",Didot,Georgia,serif`; const o = w.cam.x * E * k, i0 = Math.floor((o - t) / esp); for (let i = i0; i < i0 + L / esp + 4; i++) { const j = ((i * 5 + dec) % 14 + 14) % 14; g.fillText(GLYPHES[j], i * esp - o + esp / 2, y + (j % 4) * t * .09); } g.fillRect(0, y + t * .12, L, H); };
  const u = Math.max(H, 520), dy = (w.cam.y / U + 2) * -3;
  couche(.12, p.loin, u * .62, H * .8 + dy, u * .33, 0); couche(.3, p.mi, u * .4, H * .93 + dy * 2, u * .3, 5);
}
function oiseaux(w) { // des accents circonflexes en vol
  if (w.page.nuit) return; g.strokeStyle = w.pal.sol; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.globalAlpha = .75;
  for (let i = 0; i < 7; i++) { const x = ((i * 53 + (i > 3 ? 400 : 0) + w.t * (.5 + (i > 3) * .2) - w.cam.x * .06) % (L + 200) + L + 200) % (L + 200) - 100, y = H * (.2 + (i > 3) * .1) + (i * 29 % 50), b = Math.sin(w.t * .12 + i) * 5, s = 9 + i % 3 * 2; g.beginPath(); g.moveTo(x - s, y + b); g.lineTo(x, y); g.lineTo(x + s, y + b); g.stroke(); }
  g.globalAlpha = 1;
}
function versEcran(w) { const t = w.secousse && !DOUX ? w.secousse * .5 : 0; if (w.page.envers) { g.setTransform(D * E, 0, 0, -D * E, D * (L / 2 - w.cam.x * E), D * (H - H * w.cam.f + w.cam.y * E)); return; } g.setTransform(D * E, 0, 0, D * E, D * (L / 2 - w.cam.x * E + (Math.random() - .5) * t), D * (H * w.cam.f - w.cam.y * E + (Math.random() - .5) * t)); }
function arrondi(x, y, a, b, r) { g.beginPath(); g.roundRect(x, y, a, b, r); }
function dessObj(o, alpha = 1) {
  const s = sprite(o.s), b = o.b; let k = o.ech || 1; if (o.ne < 14) { const t = o.ne / 14; k = 1 + Math.sin(t * Math.PI) * .22 - (1 - t) * .75; }
  g.save(); g.globalAlpha = alpha; g.translate(b.position.x, b.position.y); g.rotate(b.angle); const gi = o.gigue || 0; g.scale(k * (1 + gi * .12) * (o.face || 1), k * (1 - gi * .3));
  g.drawImage(s, -o.com.x - s.m, -o.com.y - s.m, s.width / s.R, s.height / s.R);
  if (o.P && o.P('portail')) { g.globalAlpha = alpha; const t = performance.now() * .002; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.strokeStyle = ['#fffaf0', '#ffcc2e', '#d9c4ff'][i]; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, o.w * (.12 + i * .08), o.h * (.13 + i * .08), 0, t * (1 + i * .4) + i * 2, t * (1 + i * .4) + i * 2 + 1.9); g.stroke(); } }
  g.restore();
}
function braise(w) {
  if (w.jeu === 'mort') return;
  const h = w.h, v = Body.getVelocity(h), t = w.t, ch = .55 + .45 * w.chaleur, vol = w.sol || w.monture ? 0 : clamp(v.y * .03, -.2, .2), pas = w.sol ? Math.abs(Math.sin(w.marche * 3)) * .08 * Math.min(1, Math.abs(v.x)) : 0;
  g.save(); g.translate(h.position.x, h.position.y + HH / 2); g.scale(1 + w.ecrase - vol * .6, 1 - w.ecrase + vol * -1 * Math.sign(v.y || 1) * .5 + pas); g.scale(ch, ch);
  if (w.grand) g.scale(w.grand, w.grand);
  if (w.page.vitrine && flamme3d()) dessFlamme3d(g, t); else peindreBraise(g, { t, pen:clamp(-v.x * 2.4, -13, 13), dir:w.dir, ex:w.grimpe ? 0 : w.dir * 4, triste:w.mouille }, TENUE);
  g.restore();
}
// le meilleur passage, rejoué en transparence
function fantome(w) {
  const r = w.record; if (!r || w.jeu === 'gagne') return; const i = w.chrono / 6, k = Math.floor(i) * 2; if (k + 3 >= r.length) return;
  const f = i % 1, x = lerp(r[k], r[k + 2], f), y = lerp(r[k + 1], r[k + 3], f), d = r[k + 2] < r[k] ? -1 : 1; if (dist({ x, y }, w.h.position) < 26) return;
  g.save(); g.globalAlpha = .34; g.translate(x, y + HH / 2); peindreBraise(g, { t:w.t, pen:clamp((r[k] - r[k + 2]) * .35, -13, 13), dir:d }, { ...TENUE, h:'rien' }); g.restore();
}
const w0 = () => M.cam.x - L / E / 2;
const nbr = v => (Math.floor(v * 10 + .01) / 10).toString().replace('.', ',');
function terrain(w) {
  const p = w.pal, x0 = w.cam.x - L / E / 2 - 40, x1 = w.cam.x + L / E / 2 + 40;
  for (const s of w.sols) {
    const a = s.x0 * U, b = s.x1 * U, y = s.y * U, h = (s.flot || 40) * U; if (b < x0 || a > x1) continue;
    g.fillStyle = p.sol; arrondi(a - (s.flot ? 0 : .6), y, b - a + (s.flot ? 0 : 1.2), h, s.flot ? 8 : [7, 7, 0, 0]); g.fill();
    // casse d'imprimeur : des caractères rangés dans la terre
    g.save(); g.clip(); g.fillStyle = '#ffffff12'; g.font = '400 34px "Abril Fatface",Georgia,serif'; g.textAlign = 'center';
    for (let i = Math.max(Math.floor(a / U), Math.floor(x0 / U)); i < Math.min(b / U, x1 / U); i++) for (let j = 1; j < (s.flot ? 1 : 11); j++) { const k = (i * 31 + j * 17 + ((i * j) & 7) * 5) & 31; if (k < 22) g.fillText('ABCDEFGHJKLMNOPQRSTUVW'[k], (i + .5) * U, y + (j + .75) * U); }
    g.restore();
    if (s.noye) continue;
    g.fillStyle = p.herbe; arrondi(a, y, b - a, 9, 5); g.fill();
    for (let i = Math.ceil(Math.max(a, x0) / 26); i * 26 < Math.min(b, x1) - 8; i++) { const k = (i * 37 & 15); if (k < 7) { g.beginPath(); g.moveTo(i * 26, y + 3); g.quadraticCurveTo(i * 26 + 2, y - 6 - k, i * 26 + 8 + k * .4, y - 9 - k); g.quadraticCurveTo(i * 26 + 7, y - 2, i * 26 + 8, y + 3); g.fill(); } }
  }
  for (const c of w.plafs) { const a = c.x0 * U, y = c.y * U; g.fillStyle = p.sol; arrondi(a, y - 40 * U, (c.x1 - c.x0) * U, 40 * U, [0, 0, 10, 10]); g.fill(); g.fillStyle = p.herbe; for (let i = a + 12; i < c.x1 * U - 10; i += 17) { g.beginPath(); g.moveTo(i - 5, y - 1); g.lineTo(i + 5, y - 1); g.lineTo(i, y + 6 + (i * 13 % 9)); g.fill(); } }
}
function bete(w, b) {
  const l = (b.x1 - b.x0) * U, h = b.h * U, cx = (b.x0 + b.x1) / 2 * U, t = w.t; if (b.part >= 1) return;
  const q = b.part; g.save(); g.translate(cx, b.y * U - Math.sin(q * Math.PI) * 60); g.globalAlpha = 1 - clamp((q - .6) * 2.5, 0, 1); g.scale(1 - q * .55, 1 - q * .55); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = ENCRE; g.lineWidth = 4;
  const so = Math.sin(t * .035) * 4;
  const tr = () => { g.save(); g.clip(); g.globalAlpha *= .3; g.fillStyle = motifTrame(g); g.fillRect(l * .1, -h * 1.2, l, h * 1.3); g.fillRect(-l, -h * .24, l * 2, h * .3); g.restore(); };
  if (b.qui === 'chat') {
    g.lineWidth = 24; g.beginPath(); g.moveTo(l * .4, -16); g.quadraticCurveTo(l * .62, -20, l * .5, -h * .36 + so); g.stroke(); g.strokeStyle = '#ff9a3c'; g.lineWidth = 17; g.stroke(); g.strokeStyle = ENCRE; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-l * .46, 0); g.bezierCurveTo(-l * .5, -h * .95 - so, l * .5, -h * 1.12 - so, l * .49, 0); g.closePath(); g.fillStyle = '#ff9a3c'; g.fill(); tr(); g.stroke();
    g.fillStyle = '#d9622a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(l * (.02 + i * .1), -h * .8 - so + i * 7); g.quadraticCurveTo(l * (.05 + i * .1), -h * .55, l * (.09 + i * .09), -h * .5); g.quadraticCurveTo(l * (.1 + i * .1), -h * .65, l * (.07 + i * .1), -h * .8 - so + i * 7); g.fill(); }
    g.save(); g.translate(-l * .24, -h * .3 + so * .4); g.fillStyle = '#ffb25e'; g.beginPath(); g.moveTo(-46, -8); g.lineTo(-44, -58); g.lineTo(-16, -38); g.lineTo(16, -38); g.lineTo(44, -58); g.lineTo(46, -8); g.bezierCurveTo(46, 38, -46, 38, -46, -8); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 3.5; if (b.ok) { g.fillStyle = ENCRE; for (const k of [-18, 18]) { g.beginPath(); g.ellipse(k, -6, 5, 9, 0, 0, 7); g.fill(); } } else for (const k of [-18, 18]) { g.beginPath(); g.arc(k, -9, 8, .3, Math.PI - .3); g.stroke(); }
    g.fillStyle = '#ff8fb0'; g.beginPath(); g.moveTo(-6, 5); g.lineTo(6, 5); g.lineTo(0, 12); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 2.5; g.beginPath(); for (const k of [-1, 1]) for (const j of [0, 8]) { g.moveTo(k * 24, 8 + j * .6); g.lineTo(k * 56, 4 + j * 1.4); } g.stroke(); g.restore();
    if (!b.ok) { g.fillStyle = ENCRE; for (let i = 0; i < 3; i++) { const k = (t * .008 + i / 3) % 1; g.globalAlpha = 1 - k; g.font = `400 ${18 + k * 26}px "Abril Fatface",serif`; g.fillText('z', -l * .3 - k * 50, -h * .75 - k * 70); } }
  } else {
    g.fillStyle = '#7d6bd0'; g.beginPath(); g.moveTo(-l * .48, 0); g.bezierCurveTo(-l * .55, -h * .7, -l * .3, -h - so, 0, -h - so); g.bezierCurveTo(l * .3, -h - so, l * .55, -h * .7, l * .48, 0); g.closePath(); g.fill(); tr(); g.stroke();
    g.fillStyle = '#5a49a8'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * l * .4, -h * .2, 18, 40, k * -.3, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#43a85f'; for (let i = -2; i < 3; i++) { g.beginPath(); g.ellipse(i * 17, -h - so + Math.abs(i) * 7, 15, 12, i * .4, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#fffaf0'; for (const k of [-24, 24]) { g.beginPath(); g.ellipse(k, -h * .66, 16, 19, 0, 0, 7); g.fill(); g.stroke(); } g.fillStyle = ENCRE; for (const k of [-24, 24]) { g.beginPath(); g.arc(k - 5, -h * .66 + (b.ok ? -2 : 7), 7, 0, 7); g.fill(); }
    g.beginPath(); if (b.ok) g.arc(0, -h * .5, 18, .2, Math.PI - .2); else g.arc(0, -h * .4, 18, Math.PI + .3, -.3); g.stroke();
    if (!b.ok) { g.fillStyle = '#8adcec'; for (let i = 0; i < 2; i++) { const k = (t * .012 + i * .5) % 1; g.beginPath(); g.ellipse(i ? 28 : -28, -h * .58 + k * h * .5, 6, 9, 0, 0, 7); g.fill(); g.lineWidth = 2.5; g.stroke(); } }
  }
  g.restore();
}
// un personnage : le corps respire, le visage suit l'humeur
function dessPerso(w, b) {
  const P = PERSOS[b.perso.corps] || PERSOS.fantome, im = sprite(P.spec), W = P.w * U, Hh = P.h * U, q = b.part, t = w.t, u = U / 10; g.save();
  g.translate((b.x0 + b.x1) / 2 * U, b.y * U - Math.sin(q * Math.PI) * 40 - q * 6); const e = 1 - q * .2, so = Math.sin(t * .045) * .012, saut = b.emo === 'content' && b.ok ? Math.abs(Math.sin(t * .09)) * 8 : 0; g.translate(0, -saut - (b.perso.corps === 'nuage' ? 24 + Math.sin(t * .03) * 6 : 0)); g.scale(e * (1 - so), e * (1 + so));
  if (b.emo === 'peur') g.translate(Math.sin(t * .9) * 1.5, 0);
  g.drawImage(im, -W / 2 - im.m, -Hh - im.m, im.width / im.R, im.height / im.R);
  const [oy, ec, r] = P.oeil, R = r * u, Y = -Hh + oy * u, reg = clamp((w.h.position.x - (b.x0 + b.x1) / 2 * U) / 260, -1, 1), cl = t % 190 < 7 ? .1 : 1, em = b.emo; g.lineCap = g.lineJoin = 'round';
  for (const k of [-1, 1]) {
    const x = k * ec * u; g.lineWidth = 3; g.strokeStyle = b.perso.corps === 'robot' ? '#8adcec' : ENCRE;
    if (em === 'content') { g.lineWidth = 4; g.beginPath(); g.arc(x, Y + R * .5, R * .95, Math.PI + .25, -.25); g.stroke(); continue; }
    if (P.noir) { g.fillStyle = ENCRE; g.beginPath(); g.ellipse(x, Y, R * .8, R * 1.15 * cl, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + reg * 2 + 2, Y - R * .4, R * .3 * cl, 0, 7); g.fill(); }
    else if (b.perso.corps === 'robot') { g.fillStyle = '#8adcec'; g.beginPath(); g.ellipse(x + reg * 2, Y, R * .75, R * .95 * cl, 0, 0, 7); g.fill(); }
    else { const gr = em === 'surpris' || em === 'peur' ? 1.2 : 1; g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(x, Y, R * gr, R * 1.15 * gr * cl, 0, 0, 7); g.fill(); g.lineWidth = 2; g.stroke(); g.fillStyle = ENCRE; g.beginPath(); g.arc(x + reg * R * .35, Y + (em === 'triste' ? R * .25 : 0), R * .55 * cl, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + reg * R * .35 + R * .2, Y - R * .2, R * .18 * cl, 0, 7); g.fill(); }
    if (em === 'triste' || em === 'fache' || em === 'peur') { g.lineWidth = 3.5; const s = em === 'fache' ? 1 : -1; g.beginPath(); g.moveTo(x - k * R, Y - R * 1.7 + s * 3); g.lineTo(x + k * R, Y - R * 1.7 - s * 4); g.stroke(); }
  }
  const by = -Hh + P.bouche * u; g.strokeStyle = b.perso.corps === 'robot' ? '#8adcec' : ENCRE; g.lineWidth = 3.5; g.beginPath(); const parle = b.parle > 0 ? Math.abs(Math.sin(t * .35)) * 4 : 0;
  if (em === 'surpris' || parle > 1.5) { g.fillStyle = '#7a1f2e'; g.ellipse(0, by, 5, 4 + parle, 0, 0, 7); g.fill(); } else if (em === 'content') g.arc(0, by - 4, 8, .3, Math.PI - .3); else if (em === 'triste' || em === 'peur') g.arc(0, by + 6, 7, Math.PI + .4, -.4); else { g.moveTo(-6, by); g.lineTo(6, by); }
  g.stroke();
  if (em === 'triste' && !b.ok) { const k = (t * .009) % 1; g.fillStyle = '#8adcec'; g.lineWidth = 2; g.strokeStyle = ENCRE; g.globalAlpha = 1 - k * .6; g.beginPath(); g.ellipse(ec * u + R * .4, Y + R + k * 34, 3.5, 5.5, 0, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; }
  if (b.parle > 0) b.parle--;
  g.restore();
}
function coeurs(w, b) { // la confiance : trois envies, trois cœurs
  if (!b.ok) { const cx = (b.x0 + b.x1) / 2 * U; b.vu = lerp(b.vu || 0, b.conf, .06); g.font = '700 17px "Familjen Grotesk",system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fffaf0'; g.fillText(b.perso.nom, cx, b.y * U + 34); for (let i = 0; i < 3; i++) { const x = cx - 32 + i * 32, y = b.y * U + 58, f = clamp(b.vu - i, 0, 1), c = new Path2D('M0 8C-14 -1 -10 -11 -4 -11C-1.500 -11 0 -9 0 -7C0 -9 1.500 -11 4 -11C10 -11 14 -1 0 8Z'.replace(/\.500/g, '.5')); g.save(); g.translate(x, y); g.fillStyle = '#ffffff30'; g.fill(c); if (f > .02) { g.save(); g.beginPath(); g.rect(-12, 10 - 22 * f, 24, 22); g.clip(); g.fillStyle = '#ff5d6e'; g.fill(c); g.restore(); } g.restore(); } }
}
function bulle(txt, x, y, large = 190, cote = 0) {
  g.font = '700 17px "Familjen Grotesk",system-ui,sans-serif'; g.textAlign = 'center'; const mots = txt.split(' '), li = ['']; for (const m of mots) { if (g.measureText(li.at(-1) + ' ' + m).width > large) li.push(m); else li[li.length - 1] = (li.at(-1) + ' ' + m).trim(); }
  const l = Math.max(...li.map(k => g.measureText(k).width)) + 28, h = li.length * 21 + 18; if (cote) x = Math.max(cote - l / 2, w0() + l / 2 + 10); g.fillStyle = '#fffaf0'; g.strokeStyle = ENCRE; g.lineWidth = 3; arrondi(x - l / 2, y - h, l, h, 10); g.fill(); g.stroke(); const tx = cote ? x + l / 2 - 26 : x, bx = cote ? tx + 20 : x; g.beginPath(); g.moveTo(tx - 9, y - 2); g.lineTo(bx, y + 15); g.lineTo(tx + 9, y - 2); g.fill(); g.beginPath(); g.moveTo(tx - 9, y); g.lineTo(bx, y + 15); g.lineTo(tx + 9, y); g.stroke(); g.fillStyle = ENCRE; li.forEach((k, i) => g.fillText(k, x, y - h + 25 + i * 21));
}
function dessiner(w, fant) {
  if (w.page.vitrine && !w.fSol) w.fSol = .55;
  const vh = clamp(H / 40, 12.5, 17); E = Math.min(H / (vh * U), L / (13 * U)); if (L > H * 1.2) E = H / (vh * U);
  if (w.page.vitrine) E = Math.min(H * w.fSol / (8.6 * U), L / ((L > H ? 21 : 13.3) * U));
  const p = w.pal, f = w.page.vitrine ? w.fSol : H < 520 ? .5 : L < 700 && H > L ? .56 : .64; w.cam.f = f; g.imageSmoothingQuality = 'high';
  if (!w.cam.pret) { w.cam.pret = 1; }
  fond(w); if (!p.lignes && !p.etoiles) oiseaux(w); dessMagie(w); versEcran(w);
  const vx0 = w.cam.x - L / E / 2, vx1 = w.cam.x + L / E / 2, vy0 = w.cam.y - H * f / E, vy1 = w.cam.y + H * (1 - f) / E;
  if (w.lettres) dessLettres(w);
  // lampe
  const la = w.lampe, lx = la.x * U, ly = la.y * U;
  if (!w.page.libre) {
    if (la.on) { g.globalAlpha = .5 * la.on; g.fillStyle = '#fff1a8'; g.beginPath(); g.arc(lx, ly - 150, 40 + la.on * 190 + Math.sin(w.t * .08) * 6, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.lineJoin = 'round'; g.strokeStyle = ENCRE; g.lineWidth = 3; g.fillStyle = p.sol; g.beginPath(); g.moveTo(lx - 20, ly); g.lineTo(lx - 14, ly - 14); g.lineTo(lx - 5, ly - 18); g.lineTo(lx - 5, ly - 120); g.lineTo(lx + 5, ly - 120); g.lineTo(lx + 5, ly - 18); g.lineTo(lx + 14, ly - 14); g.lineTo(lx + 20, ly); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = la.on ? '#ffe26a' : '#fffaf0'; g.beginPath(); g.moveTo(lx - 15, ly - 122); g.lineTo(lx - 24, ly - 172); g.lineTo(lx + 24, ly - 172); g.lineTo(lx + 15, ly - 122); g.closePath(); g.fill(); g.stroke(); g.fillStyle = p.sol; g.beginPath(); g.moveTo(lx - 31, ly - 172); g.quadraticCurveTo(lx, ly - 206, lx + 31, ly - 172); g.closePath(); g.fill(); g.stroke();
    if (la.on) { g.fillStyle = '#f0432a'; g.beginPath(); g.ellipse(lx, ly - 142, 7 * la.on, 14 * la.on, 0, 0, 7); g.fill(); }
  }
  for (const e of w.eaux) { g.globalAlpha = .84; g.fillStyle = p.eau; g.fillRect(e.x0 * U, e.y * U + 4, (e.x1 - e.x0) * U, (e.fond - e.y) * U); g.globalAlpha = 1; } // l'eau du fond, derrière les objets
  for (const b of w.betes) b.perso ? dessPerso(w, b) : bete(w, b);
  for (const r of w.rocs) if (!r.casse) { const a = r.x0 * U, y = r.y0 * U, l = (r.x1 - r.x0) * U, h = (r.y - r.y0) * U; g.fillStyle = p.mi; g.fillRect(a, y, l, h); g.save(); g.beginPath(); g.rect(a, y, l, h); g.clip(); g.globalAlpha = .25; g.fillStyle = motifTrame(g); g.fillRect(a + l * .55, y, l, h); g.restore(); g.strokeStyle = ENCRE; g.lineWidth = 3; g.strokeRect(a, y, l, h); g.lineWidth = 4; g.lineJoin = 'miter'; g.beginPath(); for (const k of [[.5,0,.35,.16,.62,.3,.4,.46,.66,.62,.45,.8,.55,1],[.62,.3,.95,.38],[.4,.46,.05,.54],[.66,.62,1,.72],[.35,.16,.04,.2]]) for (let i = 0; i < k.length; i += 2) g[i ? 'lineTo' : 'moveTo'](a + k[i] * l, y + k[i + 1] * h); g.stroke(); }
  for (const q of w.portes) { const a = q.x0 * U, y = (q.y0 - q.o * (q.y - q.y0 - .1)) * U, l = (q.x1 - q.x0) * U, h = (q.y - q.y0) * U; g.save(); g.beginPath(); g.rect(a - 6, q.y0 * U, l + 12, h); g.clip(); g.fillStyle = p.herbe; g.fillRect(a, y, l, h); g.strokeStyle = ENCRE; g.lineWidth = 3; g.strokeRect(a + 1.5, y, l - 3, h); g.beginPath(); for (let i = 1; i < 5; i++) { g.moveTo(a, y + h * i / 5); g.lineTo(a + l, y + h * i / 5); } g.stroke(); if (q.serrure) { g.fillStyle = '#ffcc2e'; g.beginPath(); g.arc(a + l / 2, y + h * .55, 14, 0, 7); g.fill(); g.stroke(); g.fillStyle = ENCRE; g.beginPath(); g.arc(a + l / 2, y + h * .55 - 3, 4, 0, 7); g.fill(); g.fillRect(a + l / 2 - 2, y + h * .55, 4, 8); } g.restore(); }
  for (const c of w.mires) { const bas = w.sols.find(s => !s.mur && c.x >= s.x0 && c.x < s.x1).y * U, R = c.r * U; g.save(); g.translate(c.x * U, c.y * U); g.lineCap = 'round'; g.strokeStyle = ENCRE; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, bas - c.y * U); g.stroke(); g.rotate((c.bat || 0) * Math.sin(w.t * .7) * .35); g.scale(.62, 1); [['#fffaf0', 1], ['#e8402f', .74], ['#fffaf0', .48], [c.ok ? '#43a85f' : '#e8402f', .24]].forEach(([k, e], i) => { g.fillStyle = k; g.beginPath(); g.arc(0, 0, R * e, 0, 7); g.fill(); if (!i) { g.lineWidth = 4; g.stroke(); } }); g.restore(); }
  for (const o of w.obj) if (o !== w.monture && o !== w.porte) dessObj(o);
  dessEnnemis(w);
  if (w.perdue) { const q = w.perdue, y = q.y + Math.sin(w.t * .05) * 7; g.save(); g.translate(q.x, y); g.rotate(Math.sin(w.t * .031) * .12); g.globalAlpha = .3; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(0, 0, 36 + Math.sin(w.t * .08) * 4, 0, 7); g.fill(); g.globalAlpha = 1; g.font = '400 52px "Abril Fatface",Georgia,serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = ENCRE; g.lineWidth = 9; g.strokeText(q.c, 0, 18); g.fillStyle = '#ffcc2e'; g.fillText(q.c, 0, 18); g.restore(); }
  fantome(w);
  if (w.monture && w.monture.immerge) { const { x, y } = w.h.position; dessObj(w.monture); g.lineWidth = 4; g.strokeStyle = ENCRE; g.fillStyle = '#e8f7ff'; g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); g.stroke(); g.save(); g.translate(x, y); g.scale(.62, .62); g.translate(-x, -y); braise(w); g.restore(); }
  else if (w.monture && w.monture.s.tags.includes('vivant')) { dessObj(w.monture); braise(w); }
  else if (w.monture) { braise(w); dessObj(w.monture); } else { braise(w); if (w.porte && w.porte.s) dessObj(w.porte); }
  for (const k of w.cles) if (!k.prise) { g.save(); g.translate(k.b.position.x, k.b.position.y); g.rotate(k.b.angle); g.strokeStyle = ENCRE; g.fillStyle = '#ffcc2e'; g.lineWidth = 2.5; const q = new Path2D(); q.rect(-6, -4, 28, 8); q.rect(12, 2, 5, 10); q.rect(19, 2, 4, 8); g.stroke(q); g.fill(q); g.beginPath(); g.arc(-13, 0, 11, 0, 7); g.fill(); g.stroke(); g.fillStyle = p.ciel; g.beginPath(); g.arc(-13, 0, 4.5, 0, 7); g.fill(); g.stroke(); g.restore(); }
  // eau
  for (const e of w.eaux) { const a = e.x0 * U, b = e.x1 * U, y = e.y * U; g.fillStyle = p.eau; g.globalAlpha = .34; g.beginPath(); g.moveTo(a, e.fond * U); g.lineTo(a, y); if (e.gel) g.lineTo(b, y); else for (let x = a; x <= b; x += 10) g.lineTo(x, y + Math.sin(x * .045 + w.t * .05) * 4); g.lineTo(b, e.fond * U); g.fill(); g.globalAlpha = 1;
    if (e.gel) { g.fillStyle = '#d6f6fb'; g.strokeStyle = ENCRE; g.lineWidth = 3; arrondi(a, y, b - a, .6 * U, 4); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.beginPath(); for (let x = a + 30; x < b - 20; x += 64) { g.moveTo(x, y + 16); g.lineTo(x + 14, y + 7); } g.stroke(); }
    else { g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.lineCap = 'round'; for (let j = 0; j < 4; j++) for (let x = a + 24 + j * 19; x < b - 40; x += 92) { g.globalAlpha = j ? .35 : .95; const yy = y + j * 34 + (j ? 8 : 0); g.beginPath(); for (let k = 0; k <= 34; k += 6) { const xx = x + k + Math.sin(w.t * .02 + j) * 8; g[k ? 'lineTo' : 'moveTo'](xx, yy + Math.sin(xx * .045 * (j ? 2.4 : 1) + w.t * .05) * 4); } g.stroke(); } g.globalAlpha = 1; } }
  for (const l of w.laves) { const a = l.x0 * U, b = l.x1 * U, y = l.y * U; g.fillStyle = '#ff5a2a'; g.beginPath(); g.moveTo(a, l.fond * U); g.lineTo(a, y); for (let x = a; x <= b; x += 10) g.lineTo(x, y + Math.sin(x * .03 + w.t * .03) * 5); g.lineTo(b, l.fond * U); g.globalAlpha = .9; g.fill(); g.globalAlpha = 1; g.fillStyle = '#ffcc2e'; for (let i = 0; i < (b - a) / 46; i++) { const q = (w.t * .006 + i * .37) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.arc(a + 20 + i * 46, l.fond * U - 10 - q * (l.fond - l.y) * U * .9, 4 + i % 3 * 3, 0, 7); g.fill(); } g.globalAlpha = 1; g.strokeStyle = '#ffcc2e'; g.lineWidth = 4; g.beginPath(); for (let x = a; x <= b; x += 10) g[x > a ? 'lineTo' : 'moveTo'](x, y + Math.sin(x * .03 + w.t * .03) * 5); g.stroke(); }
  // ronces
  for (const r of w.ronces) if (!r.casse) { g.save(); const a = r.x0 * U, l = (r.x1 - r.x0) * U, y = r.y0 * U, h = (r.y - r.y0) * U; if (r.feu) g.globalAlpha = r.feu / 80; g.lineCap = 'round'; for (const [c, lg] of [[ENCRE, 13], ['#2b8a55', 7]]) { g.strokeStyle = c; g.lineWidth = lg; g.beginPath(); for (let i = 0; i < 5; i++) { const x = a + l * (i + .5) / 5; g.moveTo(x, y + h); g.bezierCurveTo(x + 46, y + h * .7, x - 50, y + h * .4, x + (i % 2 ? 14 : -14), y + 4); } g.stroke(); } g.fillStyle = '#e8402f'; g.strokeStyle = ENCRE; g.font = '400 44px "Abril Fatface",serif'; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; for (let i = 0; i < 9; i++) { const x = a + l * ((i * .37 + .12) % 1), yy = y + h * (.2 + i * .1); g.strokeText('*', x, yy + 10); g.fillText('*', x, yy + 10); } g.restore(); }
  terrain(w);
  for (const q of w.plaques) { const a = q.x0 * U, l = (q.x1 - q.x0) * U, y = q.y * U, e = q.ok ? 3 : 9; g.fillStyle = q.ok ? '#43a85f' : '#ffcc2e'; g.strokeStyle = ENCRE; g.lineWidth = 3; arrondi(a, y - e, l, e + 5, 4); g.fill(); g.stroke(); g.fillStyle = '#ffffff30'; arrondi(a + 8, y + 26, l - 16, 14, 7); g.fill(); g.fillStyle = q.ok ? '#7ee0a0' : '#ffcc2e'; if (q.vu > .02) { arrondi(a + 8, y + 26, Math.max(14, (l - 16) * q.vu), 14, 7); g.fill(); } g.fillStyle = '#fffaf0'; g.font = '700 19px "Familjen Grotesk",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(q.ok ? 'Porte ouverte' : `Poids : ${nbr(q.poids)} sur ${q.besoin}`, a + l / 2, y + 64); }
  // pluie de virgules
  for (const r of w.pluies) { const n = Math.round((r.x1 - r.x0) * 4.5), a = r.x0 * U, l = (r.x1 - r.x0) * U; g.font = '400 40px "Abril Fatface",serif'; g.fillStyle = p.sol; g.textAlign = 'center'; for (let i = 0; i < n; i++) { const x = a + ((i * 97.3) % l), haut = vy0 - 40, bas = r.y * U; let fin = bas; for (const o of w.obj) if (o.b.bounds.min.x < x && o.b.bounds.max.x > x) fin = Math.min(fin, o.b.bounds.min.y + 10); const y = haut + ((w.t * (7 + i % 4) + i * 173) % (bas - haut)); if (y < fin) g.fillText(i % 7 ? ',' : ';', x, y); else if (y - fin < 24) { g.globalAlpha = .7; g.fillRect(x - 5, fin - 5, 3, 3); g.fillRect(x + 4, fin - 9, 3, 3); g.globalAlpha = 1; } } }
  for (const b of w.betes) if (b.perso) coeurs(w, b);
  for (const b of w.betes) if (b.perso && Math.abs(w.h.position.x - (b.x0 + b.x1) / 2 * U) < 12 * U) { const txt = b.attente ? '.'.repeat(1 + (w.t >> 4) % 3) : b.bulle; if (txt) bulle(txt, (b.ok ? (b.x0 + b.x1) / 2 : b.x0 - 1.2) * U, (b.y - (b.ok ? 5.4 : 2.7)) * U, 270, b.ok ? 0 : (b.x0 + .15) * U); }
  for (const b of w.betes) if (!b.perso && b.part < .9) { const pres = Math.abs(w.h.position.x - (b.x0 + b.x1) / 2 * U) < 9 * U, txt = b.bulle || (pres && b.dit); if (txt) bulle(txt, (b.x0 - (b.ok ? 0 : .9)) * U, (b.y - Math.min(b.h, 3.6) - .1) * U); }
  for (const q of w.part) { g.globalAlpha = Math.min(1, q.t / 18); g.fillStyle = q.c; if (q.txt) { g.font = `400 ${q.r}px "Abril Fatface","Segoe UI Symbol",Georgia,serif`; g.textAlign = 'center'; if (q.txt !== ',' && q.txt !== ';') { g.strokeStyle = ENCRE; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeText(q.txt, q.x, q.y); } g.fillText(q.txt, q.x, q.y); continue; } g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); } g.globalAlpha = 1;
  for (const o of w.obj) if (o.lettres && o.ne < 26) { g.font = '400 42px "Abril Fatface",serif'; g.fillStyle = ENCRE; const k = clamp(o.ne / 20, 0, 1), e = k * k; g.globalAlpha = 1 - e; for (const c of o.lettres) g.fillText(c.c, o.b.position.x + c.dx * (1 - e), o.b.position.y + c.dy * (1 - e)); g.globalAlpha = 1; }
  if (w.flash) { g.fillStyle = '#fffaf0'; g.globalAlpha = w.flash.t / 14; g.beginPath(); g.arc(w.flash.x, w.flash.y, (15 - w.flash.t) * 14, 0, 7); g.fill(); g.globalAlpha = 1; }
  // carburant, chaleur
  const jauge = (v, c) => { const x = w.h.position.x - 26, y = w.h.position.y - 62; g.fillStyle = ENCRE; arrondi(x - 3, y - 3, 58, 13, 6); g.fill(); g.fillStyle = c; arrondi(x, y, Math.max(6, 52 * v), 7, 3.5); g.fill(); };
  if (w.monture && w.monture.P('vole')) jauge(w.monture.carb / 320, '#ffcc2e'); else if (w.chaleur < .98 && w.jeu === 'libre' && !w.porte) jauge(w.chaleur, '#ff6a2b');
  if (w.jeu === 'libre' && !w.photo && !fant && !w.monture && !w.page.vitrine) { const [c, vb] = verbe(w); if (c) { const txt = vb.toLowerCase(), b = c.b.bounds, x = (b.min.x + b.max.x) / 2, y = b.min.y - 14; g.font = '700 16px "Familjen Grotesk",sans-serif'; g.textAlign = 'center'; const cl = matchMedia('(pointer:coarse)').matches ? txt : 'E  ' + txt, l = g.measureText(cl).width + 20; g.save(); if (w.page.envers) { g.translate(0, 2 * y - 18); g.scale(1, -1); } g.fillStyle = ENCRE; arrondi(x - l / 2, y - 22, l, 26, 5); g.fill(); g.fillStyle = '#fffaf0'; g.fillText(cl, x, y - 4); g.restore(); } }
  // nuit
  if (w.page.nuit) { const k = ombre.width / L; go.setTransform(1, 0, 0, 1, 0, 0); go.globalCompositeOperation = 'source-over'; go.clearRect(0, 0, ombre.width, ombre.height); go.fillStyle = `rgba(8,4,24,${.965 * (1 - w.tint)})`; go.fillRect(0, 0, ombre.width, ombre.height); go.globalCompositeOperation = 'destination-out'; const halo = (x, y, r) => { const X = ((x - w.cam.x) * E + L / 2) * k, Y = ((y - w.cam.y) * E + H * f) * k, R = r * E * k; const d = go.createRadialGradient(X, Y, R * .25, X, Y, R); d.addColorStop(0, '#000'); d.addColorStop(.6, '#000b'); d.addColorStop(1, '#0000'); go.fillStyle = d; go.fillRect(X - R, Y - R, R * 2, R * 2); }; halo(w.h.position.x, w.h.position.y, 150); for (const o of w.obj) halo(o.b.position.x, o.b.position.y, o.P('lumiere') || o.P('feu') ? 620 : 70); halo(lx, ly - 145, 80); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ombre, 0, 0, can.width, can.height); versEcran(w); }
  // silence
  if (w.silence) { const x = w.silence.x * U; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(vx0 - 60, vy0 - 40); for (let y = vy0 - 40; y < vy1 + 40; y += 14) g.lineTo(x + Math.sin(y * .03 + w.t * .06) * 12 + Math.sin(y * .11 - w.t * .1) * 6, y); g.lineTo(vx0 - 60, vy1 + 40); g.fill(); for (let i = 0; i < 26; i++) { const q = (w.t * .01 + i * .37) % 1; g.beginPath(); g.arc(x + q * 90, vy0 + ((i * 131) % (vy1 - vy0)), (1 - q) * 11, 0, 7); g.fill(); }
    const oy = lerp(w.cam.y, w.h.position.y, .5) - 60, cx = Math.max(x - 120, vx0 + 70), re = w.t % 170 < 8 ? .1 : 1; g.fillStyle = ENCRE; for (const k of [-34, 34]) { g.beginPath(); g.ellipse(cx + k, oy, 17, 27 * re, 0, 0, 7); g.fill(); } g.fillStyle = '#fff'; for (const k of [-34, 34]) { g.beginPath(); g.arc(cx + k + 7, oy - 7 * re, 6 * re, 0, 7); g.fill(); } g.strokeStyle = ENCRE; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 26, oy + 56); g.lineTo(cx + 26, oy + 56); g.stroke();
    if (w.page.voles) { g.font = '400 26px "Abril Fatface",serif'; g.textAlign = 'right'; w.page.voles.forEach((m, i) => { g.globalAlpha = .35; g.fillText(m, x - 20, oy + 110 + i * 34 + Math.sin(w.t * .04 + i) * 5); }); g.globalAlpha = 1; } }
  // l'iris : chaque page s'ouvre sur la flamme
  if (w.t < 34 && !w.page.vitrine && !DOUX) { const k = (w.t / 34) ** 2, X = w.h.position.x, Y = w.h.position.y; g.fillStyle = ENCRE; g.beginPath(); g.rect(vx0 - 80, vy0 - 80, vx1 - vx0 + 160, vy1 - vy0 + 160); const R = 26 + k * Math.hypot(L, H) / E; g.moveTo(X + R, Y); g.arc(X, Y, R, 0, Math.PI * 2, true); g.closePath(); g.fill(); }
  barreBoss(w); versEcran(w);
  if (fant) { // l'objet en attente
    const o = fant; if (!o.apercu) o.apercu = { s:o.s, ne:99, com:{ x:o.s.w * U / 2, y:o.s.h * U / 2 }, b:{ position:{ x:0, y:0 }, angle:0 } };
    o.apercu.b.position.x = o.x; o.apercu.b.position.y = o.y + Math.sin(performance.now() * .005) * 3; o.apercu.b.angle = o.a; dessObj(o.apercu, o.ok ? .88 : .35);
    const tl = Math.abs(Math.sin(o.a)) > .5, l = (tl ? o.s.h : o.s.w) * U, h = (tl ? o.s.w : o.s.h) * U; g.setLineDash([9, 8]); g.strokeStyle = o.ok ? '#fffaf0' : '#e8402f'; g.lineWidth = 3.5; arrondi(o.x - l / 2 - 10, o.y - h / 2 - 10, l + 20, h + 20, 8); g.stroke(); g.setLineDash([]);
    if (w.plaques.length) { o.kg ??= corps(o.s, 0, 0).poids; const t = 'Pèse ' + nbr(o.kg); g.font = '700 18px "Familjen Grotesk",system-ui,sans-serif'; g.textAlign = 'center'; const k = g.measureText(t).width + 22, yy = o.y - h / 2 - 48; g.fillStyle = ENCRE; arrondi(o.x - k / 2, yy, k, 30, 5); g.fill(); g.fillStyle = '#fffaf0'; g.fillText(t, o.x, yy + 21); }
  }
}
const versMonde = (w, sx, sy0) => { const sy = w.page.envers ? H - sy0 : sy0; return { x:(sx - L / 2) / E + w.cam.x, y:(sy - H * (w.cam.f || .64)) / E + w.cam.y }; };
