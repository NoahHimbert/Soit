// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// La garde-robe de Braise : couleurs, chapeaux, traînées. Tout se gagne en jouant.
// cond : [compteur, nombre], voir compteurs() dans jeu.js
const COULEURS = {
  braise:{ nom:'Braise', c:['#f0432a','#ff9a2b','#ffe26a'] },
  gaz:{ nom:'Bleu gaz', c:['#2b62c9','#57b0f5','#dcf5ff'], cond:['gouttes',9] },
  follet:{ nom:'Feu follet', c:['#2c9455','#7fd968','#efffb8'], cond:['gouttes',20] },
  bonbon:{ nom:'Bonbon', c:['#dd3b7c','#ff8fc0','#ffe6f0'], cond:['gouttes',32] },
  spectre:{ nom:'Spectre', c:['#6438cc','#a582ff','#efe4ff'], cond:['gouttes',46] },
  encre:{ nom:'Encre', c:['#2a2033','#5d4c74','#cfc2de'], cond:['gouttes',60] },
  givre:{ nom:'Givre', c:['#63c4dc','#b5ecf7','#ffffff'], cond:['succ',4] },
  or:{ nom:'Or pur', c:['#cf8400','#ffc42e','#fff8cf'], cond:['ors',10] },
  lave:{ nom:'Lave', c:['#33101f','#ff5a2a','#ffe26a'], cond:['page',38] },
  cuivre:{ nom:'Cuivre', c:['#7a3416','#d9803f','#ffd9a8'], cond:['mel',25] },
  papier:{ nom:'Encre et papier', c:['#2a2033','#fffaf0','#e8402f'], cond:['page',47] },
  arc:{ nom:'Arc-en-ciel', c:['arc'], cond:['lettres',20] },
  // l'easter egg de Boutsardine, avec son accord : son poisson sorcier prend la place de la flamme
  sardine:{ nom:'Poisson sorcier', c:['#2f6f96','#5fb4d8','#a9dcec'], corps:'poisson', cond:['boutsardine',1] }
};
const CHAPEAUX = {
  rien:{ nom:'Tête nue' },
  casquette:{ nom:'Casquette du jour', w:1.3, h:.6, y:-31, src:'c 1.5,6 1.5,2.5 5,0.3 8.5,2 9,6 #2f6fd0;c 7,4.3 12.5,4.5 13,6 8,6 #1f4fa0;* 5 .7 .6 w', cond:['jours',1] },
  forme:{ nom:'Haut-de-forme', w:1.4, h:1.3, y:-30, src:'c 3,10.5 2.5,1 3.5,0.5 10.5,0.5 11.5,1 11,10.5 #2a2033;c 0,11 3,10 11,10 14,11 11,12.7 3,12.7 #2a2033;-p 2.9,7.5 11.2,7.5 11.1,10 2.9,10 r', cond:['succ',7] },
  plume:{ nom:'Plume d’écrivain', w:1.4, h:1.8, y:-29, src:'c 3,18 2,14 4,7 9,1.5 13,0 13,0 13,5 9,11 5,15 w;-k 3,18 5,12 11,3 .5 #a9a4b8', cond:['mots',40] },
  cornes:{ nom:'Casque viking', w:2, h:1.2, y:-30, src:'=c 4,8 0,6 0.5,0 0.5,0 3,4 6,5 #fff1c9;=c 16,8 20,6 19.5,0 19.5,0 17,4 14,5 #fff1c9;c 4,11 4.5,5 10,1.5 15.5,5 16,11 #9aa3b8;-p 4,9 16,9 16,11.5 4,11.5 #c98a2e', cond:['page',19] },
  champignon:{ nom:'Champignon', w:1.9, h:1.1, y:-32, src:'c 0,9 2,3 9.5,0 17,3 19,9 9.5,11 r;* 6 4 1.5 w;* 13 4.5 1.3 w;* 9.5 8 1.2 w', cond:['sansfin',5] },
  couronne:{ nom:'Couronne du roi', w:1.5, h:1, y:-31, src:'p 1,10 0,1 4.5,5 7.5,0 10.5,5 15,1 14,10 j;* 7.5 7.3 1 r;* 3.5 7.5 .7 u;* 11.5 7.5 .7 u', cond:['page',20] },
  bonnet:{ nom:'Bonnet de Pénombre', w:1.9, h:1.3, y:-30, src:'c 1,12 3,5 8,1 14,1.5 18,7 16,8.5 12,6 13,12 #5a6fd6;* 17 9.5 1.9 w;-k 4,8 8,4.5 12,4.5 .8 #8fa0f0', cond:['page',21] },
  antenne:{ nom:'Antenne de K-7', w:1, h:1.4, y:-33, src:'=r 4.3 3 1.4 9 G;c 1,13.5 2,11 8,11 9,13.5 g;=o 5 2.2 2.2 2.2 r', cond:['page',22] },
  dragon:{ nom:'Cornes de Tison', w:1.9, h:1, y:-28, src:'=c 5,10 1,6 0,0 0,0 5,3 8,8 #ffe3a0;=c 14,10 18,6 19,0 19,0 14,3 11,8 #ffe3a0;c 5,10 9.5,8 14,10 #57b97a', cond:['page',23] },
  nuage:{ nom:'Petit Cumulus', w:2, h:1.1, y:-48, src:'c 1,8 2,4 6,3.5 9,0.5 14,2 16,5 19.5,7 17,10.5 10,10 4,11 #e3ebfa', cond:['page',24] },
  oreilles:{ nom:'Oreilles de Brume', w:1.8, h:1, y:-28, src:'=c 1,10 1,0 1,0 7,5 7.5,9 #7b86a0;=c 17,10 17,0 17,0 11,5 10.5,9 #7b86a0;c 1,10 9,7 17,10 #7b86a0;-p 2.3,7.5 2.3,3 5,6 p;-p 15.7,7.5 15.7,3 13,6 p', cond:['page',25] },
  silence:{ nom:'Mini Silence', w:1.4, h:1.5, y:-36, src:'c 1,15 0.5,8 3,2 7,0 11,2 13.5,8 13,15 13,15 10,13.5 7,15 4,13.5 #ffffff;* 5 6.5 1 n;* 9 6.5 1 n;-l 6,9.5 8,9.5 .5 n', cond:['page',26] },
  heaume:{ nom:'Heaume', w:1.6, h:1.6, y:-26, src:'=c 7,4 5,1 9,0 13,2 9,4.5 r;c 1,16 1.5,8 4,4 8,3 12,4 14.5,8 15,16 #a9b2c4;-p 1.2,10.5 15,10.5 15,12.5 1.2,12.5 #6d7488', cond:['page',29] },
  gribouille:{ nom:'Gribouillis', w:1.8, h:1.2, y:-33, src:'=k 2,10 6,1 9,11 12,1 16,10 3,5 15,4 4,9 14,9 1 n;o 9 8 1 1 n', cond:['page',33] },
  capuchon:{ nom:'Capuchon rouge', w:1.4, h:1.7, y:-30, src:'c 2,16 2,4 4,1 7,0 10,1 12,4 12,16 #d8261c;-r 1.8 13 10.4 2 #8f120b;=r 11.5 4 1.8 9 g;-r 4 3 1.4 8 #ff8a7a', cond:['page',39] },
  laurier:{ nom:'Laurier de l’arène', w:2, h:.9, y:-31, src:'=c 10,8 4,8 0,4 1,0 3,4 7,6 v;=c 10,8 16,8 20,4 19,0 17,4 13,6 v;* 10 7.5 1.2 j', cond:['arene',5] },
  pointu:{ nom:'Chapeau pointu', w:2, h:1.7, y:-28, src:'c 4.5,13.5 7,6 9,1.5 13,0 17,2.5 17,2.5 13.5,3.5 13.5,8 15.5,13.5 #3a7d5c;c 0,14 5,12.3 10,12 15,12.3 20,14 15,16.3 10,16.8 5,16.3 #2b6148;-p 5,10.8 14.6,10.8 15.4,13 4.6,13 j;-r 8.3 10.4 3.2 3 #2a2033', cond:['mel',10] },
  marmite:{ nom:'Marmite', w:1.9, h:1.3, y:-27, src:'=o 1.8 6 1.6 1.7 #4b4458;=o 17.2 6 1.6 1.7 #4b4458;c 3,2.5 9.5,1.2 16,2.5 16.8,7 15,12 9.5,13 4,12 2.2,7 #4b4458;r 2 1.2 15 2.2 #6d6480;-k 5,5.5 5,8.5 6.4,10.8 .8 #9a90ad', cond:['mel',60] },
  pomme:{ nom:'En plein dans la pomme', w:2.8, h:1.3, y:-30, src:'c 14,3.5 11,2.2 8.6,4.5 9,9 11.5,12.8 14,12.2 16.5,12.8 19,9 19.4,4.5 17,2.2 r;-k 14,4 14,2 15.2,0.4 .7 #6b3a1c;-c 15,2.3 17,0.4 19,0.7 17.5,2.6 v;=p 0,6 0,9 2.6,8.2 2.6,6.8 w;-r 1.5 7 24 1 #a8602a;=p 24.5,5.6 28,7.5 24.5,9.4 g', cond:['page',46] },
  aureole:{ nom:'Auréole', w:1.7, h:.6, y:-54, src:'o 8.5 3 8 2.6 j;-o 8.5 3 5.5 1.3 #fff6cf', cond:['succ',15] }
};
const TRAINEES = {
  rien:{ nom:'Aucune' },
  etincelles:{ nom:'Étincelles', cond:['ors',3] }, virgules:{ nom:'Virgules', cond:['jours',3] }, bulles:{ nom:'Bulles', cond:['page',14] },
  alphabet:{ nom:'Alphabet', cond:['lettres',8] }, coeurs:{ nom:'Cœurs', cond:['histoires',7] }, etoiles:{ nom:'Étoiles', cond:['sansfin',10] },
  notes:{ nom:'Notes', cond:['sorts',8] }, flocons:{ nom:'Flocons', cond:['sorts',14] }
};
const CONDS = { mel:n => `${n} trouvailles au chaudron`, sorts:n => `${n} mots magiques`, gouttes:n => `${n} gouttes`, succ:n => `${n} découvertes`, ors:n => `${n} médailles d’or`, lettres:n => `${n} lettres perdues`, jours:n => n > 1 ? `${n} pages du jour` : 'Une page du jour', arene:n => `${n} vagues dans l’arène`, mots:n => `${n} mots dans la collection`, page:n => `Réussir la page ${n + 1}`, sansfin:n => `${n} pages en mode Sans fin`, histoires:n => `Aider les ${n} personnages`, boutsardine:() => 'Un secret : écris le nom d’un streamer bien conservé' };
for (const k in CHAPEAUX) { const c = CHAPEAUX[k]; if (c.src) c.spec = { nom:c.nom, w:c.w, h:c.h, mat:'tissu', pouv:[], tags:['vivant'], dessin:tracer(c.w, c.h, c.src) }; }
const POISSON = Object.fromEntries(Object.entries({
  baton:[.8, 2.7, '=k 4.2,26.5 3.7,17 4,8.5 1.5 #8a4a22;=c 1.8,9 4,7.6 6.2,9 5,11.3 3.2,11.3 #6b3a1c;c 0.4,4 2,1 5.5,1 7.5,4 5.5,7.3 2,7.3 #3f8df0;-c 1.8,3.5 3,2 4.8,2.2 4.6,4 2.8,4.8 #c9f1ff;-o 5.6 5.6 .5 .5 w'],
  corps:[1.7, 1.7, '=c 5,8.5 8,8.5 7.5,13 6,16.4 2,16.8 0,16.2 0,16.2 2.5,13 3.5,10 #6b3a1c;c 5,14 8,14.5 7.5,16.9 4,16.8 #2f6f96;c 8.5,14.5 11,13.8 13.5,16.7 9.5,17 #2f6f96;c 5.5,9 11,8.5 12.2,12 11,15 7.5,15.7 5.5,13 #4a94bb;-c 8.5,10.5 11.3,10.5 11.6,12.5 10.5,14.7 8.6,14.5 #86c8e0;c 3.6,5.5 6,2.5 10.5,2 14,4 16.5,6.4 15,8.5 11.5,9.9 7,9.9 4.2,8.3 #5fb4d8;-c 8,8.7 12,7.7 16.2,6.9 15,8.5 11.5,9.7 8.5,9.7 #a9dcec;-k 16.2,6.6 14,6.9 12.9,8 .6 #1d4a6b;-k 6.2,4 5.3,6.2 6.3,8.4 .6 #2f6f96;c 4.5,8.8 8.5,10.2 12.8,9.2 12.5,10.8 8.5,11.9 4.6,11 #a8602a;c 4.6,10 7,11 6.6,14 4.8,16.6 0.6,16.6 3,13.5 #a8602a;-k 5.2,11.5 4.8,14 3,16.2 .5 #6b3a1c;* 10.5 10.6 .9 j;c 10.5,11 13.5,11 15.5,12.2 14.5,14 12,13.7 10.3,12.7 #5a35a0'],
  chapeau:[1.7, 1.15, 'c 4,9.5 4.5,6 2.5,4.5 1,6 0.2,8 0.2,8 0.5,3.5 3.5,1 7.5,0.5 10.5,3 13,8.5 8.5,9.6 #4a2a86;c 0.5,9.8 4.5,8.6 9,8.3 13.5,7.8 17,9.6 15.5,10.9 9,10.3 2.5,11.5 #5a35a0;-k 4.3,8 8.5,7.6 12.6,7.2 .9 #2f1a5c;-k 6,3 8.5,3 10,5 .6 #7a55c4']
}).map(([n, [w, h, src]]) => [n, { nom:n, w, h, mat:'tissu', pouv:[], tags:['vivant'], dessin:tracer(w, h, src) }]));
// une phrase est cachée dans les vingt premières pages, une lettre par page
const PHRASE = 'TOUTCOMMENCEPARUNMOT', PHRASE_MOTS = ['TOUT','COMMENCE','PAR','UN','MOT'];
let TENUE = { c:'braise', h:'rien', t:'rien' };

// Dessine Braise, pieds en (0,0). o : t, pen, dir, cl (paupières), triste, ex
function peindrePoisson(k, o, ten) {
  const t = o.t, pen = o.pen || 0, dir = o.dir < 0 ? -1 : 1, so = Math.sin(t * .09) * .9, cl = o.cl ?? (t % 210 < 7 ? .12 : 1);
  const colle = (s, x, y, e = 1) => { const im = sprite(s); k.drawImage(im, x - im.m * e, y - im.m * e, im.width / im.R * e, im.height / im.R * e); };
  k.save(); k.scale(dir * .86, .86); k.rotate(pen * dir * .012);
  k.save(); k.translate(0, so * .5); colle(POISSON.corps, -36, -67); k.restore();
  // le bâton et son orbe, puis la main qui le tient
  const lu = .5 + .5 * Math.sin(t * .1), d = k.createRadialGradient(0, -57, 3, 0, -57, 22); d.addColorStop(0, '#9be8ffdd'); d.addColorStop(1, '#3f8df000');
  k.save(); k.translate(29, 0); k.rotate(.15 + Math.sin(t * .05) * .04); const al = k.globalAlpha; k.globalAlpha = al * (.5 + lu * .5); k.fillStyle = d; k.beginPath(); k.arc(0, -57, 22, 0, 7); k.fill(); k.globalAlpha = al; colle(POISSON.baton, -9.5, -67, .62); k.restore();
  k.fillStyle = '#5fb4d8'; k.strokeStyle = ENCRE; k.lineWidth = 2.5; k.beginPath(); k.arc(31, -18 + so * .5, 5.2, 0, 7); k.fill(); k.stroke();
  k.translate(-2, so * .5);
  // l'œil
  const ex = 9 + 1, ey = -47; k.fillStyle = '#fffaf0'; k.strokeStyle = ENCRE; k.lineWidth = 2; k.beginPath(); k.ellipse(ex, ey, 6.6, 7 * cl, 0, 0, 7); k.fill(); k.stroke(); k.fillStyle = ENCRE; k.beginPath(); k.ellipse(ex + 1.8, ey + .5, 3.6, 4.2 * cl, 0, 0, 7); k.fill(); k.fillStyle = '#fff'; k.beginPath(); k.arc(ex + 3, ey - 1.4, 1.3 * cl, 0, 7); k.fill();
  if (o.triste) { k.lineWidth = 2.5; k.lineCap = 'round'; k.beginPath(); k.moveTo(ex - 7, ey - 6); k.lineTo(ex + 5, ey - 10); k.stroke(); }
  const h = CHAPEAUX[ten.h]; if (h && h.spec) { const w = h.w * U, hh = h.h * U; colle(h.spec, 1 - w / 2, h.y * 1.0 - 26 - hh); } else { k.translate(2, -52); k.rotate(-.06 + Math.sin(t * .07) * .02); colle(POISSON.chapeau, -36, -42); }
  k.restore();
}
function peindreBraise(k, o, ten) {
  if ((COULEURS[ten.c] || {}).corps === 'poisson') return peindrePoisson(k, o, ten);
  const a = 17, t = o.t, pen = o.pen || 0, f = Math.sin(t * .22) * 3; let c = (COULEURS[ten.c] || COULEURS.braise).c;
  if (c[0] === 'arc') c = [0, 45, 90].map((d, i) => `hsl(${(t * 1.5 + d) % 360} 90% ${[52, 64, 84][i]}%)`);
  const fl = (s, dy) => { k.beginPath(); k.moveTo(0, -dy); k.bezierCurveTo(-a * s * 1.25, -dy, -a * s * 1.2, -a * 1.5 * s - dy, -a * .55 * s + pen * .3, -a * 1.95 * s - dy); k.bezierCurveTo(-a * .3 * s + pen * .4, -a * 1.7 * s - dy, -a * .25 * s + pen * .6, -a * 2.3 * s - dy, pen + f * .5, -a * 2.95 * s - f - dy); k.bezierCurveTo(a * .5 * s + pen * .5, -a * 2.3 * s - dy, a * 1.35 * s, -a * 1.7 * s - dy, a * 1.05 * s, -a * .7 * s - dy); k.bezierCurveTo(a * .95 * s, -a * .15 * s - dy, a * .5 * s, -dy, 0, -dy); };
  k.lineJoin = 'round'; fl(1, 0); k.fillStyle = c[0]; k.fill(); k.strokeStyle = ENCRE; k.lineWidth = 3; k.stroke(); fl(.74, 1.5); k.fillStyle = c[1]; k.fill(); fl(.48, 2); k.fillStyle = c[2]; k.fill();
  const cl = o.cl ?? (t % 210 < 7 ? .12 : 1), ex = o.ex ?? o.dir * 4;
  k.fillStyle = '#fffaf0'; for (const x of [-6, 6]) { k.beginPath(); k.ellipse(x + ex, -19, 4.6, 5.8 * cl, 0, 0, 7); k.fill(); if (['givre', 'or', 'papier'].includes(ten.c)) { k.lineWidth = 1.2; k.stroke(); } } k.fillStyle = ENCRE;
  for (const x of [-6, 6]) { k.beginPath(); k.ellipse(x + ex + o.dir * 1.6, -18.5, 2.4, 3.4 * cl, 0, 0, 7); k.fill(); }
  k.strokeStyle = ten.c === 'encre' ? '#4a3a5c' : ENCRE; k.lineWidth = 2; k.lineCap = 'round'; k.beginPath(); if (o.triste) k.arc(ex, -7, 3, Math.PI, 0); else k.arc(ex, -11, 3, .2, Math.PI - .2); k.stroke();
  const h = CHAPEAUX[ten.h]; if (h && h.spec) { const im = sprite(h.spec), w = h.w * U, hh = h.h * U; k.save(); k.translate(pen * .45 + ex * .35, h.y + (h.y < -40 ? Math.sin(t * .07) * 1.5 : 0)); k.rotate(pen * .012); k.scale(o.dir < 0 ? -.92 : .92, .92); k.drawImage(im, -w / 2 - im.m, -hh - im.m, im.width / im.R, im.height / im.R); k.restore(); }
}
