// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Les pages longues. Chaque morceau se décrit ligne par ligne : « 3 =7-12 *4 » pose, à la ligne 3,
// une passerelle des colonnes 7 à 12 et une étincelle en 4. Légende des signes : voir elan.js.
// « a » marque la cachette du morceau : une enluminure, une goutte d'encre ou une étincelle, selon la page.
const { PLANS, TOUR, ETAGES } = (() => {
const morceau = (W, n, txt, plus = {}) => {
  const p = Array.from({ length:n }, () => Array(W).fill(' '));
  for (const l of txt.split('/')) { const [r, ...q] = l.trim().split(' '), [a, b = a] = r.split('-').map(Number); for (const k of q) { const [x, y = x] = k.slice(1).split('-').map(Number); for (let j = a; j <= b; j++) for (let i = x; i <= y; i++) p[j][i] = k[0]; } }
  return { p:p.map(r => r.join('')), ...plus };
};
// Pour grimper : vingt colonnes, un palier en haut au milieu, et le palier du morceau d'avant juste en dessous.
const G = (niv, n, txt, plus) => morceau(20, n, '0 =7-12/' + txt, { niv, ...plus });
const HAUT = {
  marches:   G(1, 9, '1 a0/2 *3-5/3 =3-6/4 *9-11/5 =8-12/6 *15-17/7 =15-17'),
  effrite:   G(1, 11, '2 a1/3 ~8-11/4 *3-5/5 ~3-5/6 *9-11/7 ~9-11/8 *14-16/9 ~14-16'),
  navette:   G(1, 9, '1 a19/2 *1-3 *16-18/3 =1-3 =16-18/4 *8-11', { mob:[[2,6,3,13,0,6]] }),
  epines:    G(1, 10, '1 *4 *15/2 ^2-3 ^16-17/3 #2-5 #14-17/5 ^8-9 a0/6 #8-11/7 *4 *15/8 =3-5 =14-16'),
  gardien:   G(1, 8, '1 a0/2 *1-2 *17-18/3 =0-3 =16-19/4 R10/5 =4-15'),
  tremplin:  G(1.5, 11, '2 *5-7/3 =5-8/5 a19 *14-15/6 =13-16/7 *12/8 *12/10 o12'),
  souffle:   G(1.5, 14, '1 a0/2 *1-2/3-13 |0-3/4-10 #4/5 <3/8 >0/6 *1/10 *2'),
  ronde:     G(1.5, 9, '2 *9-10/3 =7-12 a1/5 *3-5 *14-16/6 =2-6 =13-17', { scies:[[3,4.3,.6,14,0,4]] }),
  sablier:   G(1, 12, '2 *4-5 *14-15/3 =3-6 =13-16/6 #8-11 a19/7 v8-11/8 *1-2 *17-18/9 #0-5 #14-19'),
  biffures:  G(1.5, 9, '2 *6 *13 a9/3 =5-7 =12-14/5 *5 *14/6 =3-16', { traits:[[3,4.4,17,4.4,2.6,.5]] }),
  montecharge:G(1, 13, '5 *3 a8/6-8 *3', { mob:[[2,10,3,0,-7,6]] }),
  miettes:   G(1.5, 12, '1 *3-5/2 ~3-5/4 ~8-10/6 ~14-15/7 a9/8 ~17-18/9 *14-15/10 ~14-15'),
  nuee:      G(2, 10, '2 *9-10/3 =8-11/4 G6/5 =2-4 =15-17/4 *3 *16 a0/7 =8-11'),
  casernes:  G(2, 9, '2 a10 *3-4 *15-16/3 =2-5 =14-17/5 T3 X15/6 =1-6 =9-10 =13-18'),
  grandvide: G(2, 8, '1 *1/2 =0-2/3 a19/4 =6-9/3 *11-14/6 =17-19', { elan:1 }),
  briquettes:G(2, 10, '1 a19/2 *14-17/3 =12-19/4 #12/5-6 B12/5 =17-19/6 *14-15/7 =5-19', { elan:1 }),
  tapis:     G(2, 11, '1 *14/2 =13-15/4 =17-19/5 a10/4 *8 *12/6 ^6-14/7 #4-19/8 *1-2/9 =0-3', { elan:1 }),
  sas:       G(2, 11, '2 =13-16/4 =16-19/6 *8 *12 *16 a19/7 #4-19/8 *1-2/9 =0-3', { elan:1, traits:[[7,3.4,7,7,2.4,.55,0],[11,3.4,11,7,2.4,.55,.33],[15,3.4,15,7,2.4,.55,.66]] }),
  cheminee:  G(2, 14, '1 a16/2-11 #7 #12/3 *9/5 *10/7 *9/9 *10', { mur:1 }),
  herse:     G(2.6, 16, '1 a3/2-13 #6 #13/4 >7/9 <12/5 *11/7 *8/10 *8/12 *11', { mur:1 }),
  pendule:   G(2.6, 14, '1 a17/2-11 #6 #13/3 *8/6 *11/9 *8', { mur:1, scies:[[10,4,.55,0,6,5]] }),
  store:     G(2.4, 14, '1 a2/2-11 #7 #12/3 *9/7 *10/10 *9', { mur:1, traits:[[8,5,12,5,2.4,.45,0],[8,9,12,9,2.4,.45,.5]] }),
  bond:      G(2.4, 12, '1 a19/2 *13-15/3 =13-16/5 *12/7 *12/9 *12/11 o12', { pique:1 }),
  autel:     G(9, 10, '2 *2-4 *15-17/3 #0-7 #12-19/5 =8-11 a19/7 =2-17', { porte:1 }),
};
// Pour avancer : le sol de gauche d'un morceau se raccorde au sol de droite du précédent.
const D = morceau;
const LONG = {
  pointes:  D(24, 15, '7 a15/9 *6-7 *14-16/11 ^5-8 ^13-17/12-14 #0-23'),
  gue:      D(26, 15, '8 a9/9 *7 *12 *17/11 ~6-8 ~11-13 ~16-18/12-13 #0-3 w4-21 #22-25/14 #0-25'),
  scierie:  D(24, 15, '7 *6 *18 a15/10 *9 *15/12-14 #0-23', { scies:[[6,11,.9,0,-4,2.4],[12,7,.9,0,4,2.4],[18,11,.9,0,-4,2]] }),
  grotte:   D(26, 15, '0-5 #0-25/6 v4-7 v12-16 v20-22/7 a10/9 *9 *17-18/11 ^8-10 R14 ^17-18/12-14 #0-25'),
  radeaux:  D(28, 15, '7 a14/9 *7 *12 *17 *21/12-14 #0-3 #24-27', { mob:[[5,12,3,5,0,5],[15,11,3,5,0,5,.5]] }),
  rempart:  D(20, 15, '0 a16/1 *13/3-14 #12-14/5 *10/7 *10/11 o10/12-14 #0-19'),
  puits:    D(18, 26, '0-18 #12-17/4-25 #0-4/7 *7-9/9 B5-11/12 >5 *8/13 a11/15 B5-11/17 <11 *8/22-25 #0-17/21 *14-16'),
  conduit:  D(16, 20, '1 a5/3-13 #5/4-19 #10-15/6 *8/9 *7/12 *8/17-19 #0-9'),
  soufflerie:D(26, 15, '0-2 #0-25/3 v5-20/4-14 |6-8 |12-14 |17-19/8 *7 *13 *18/6 a10/12-14 #0-3 #22-25'),
  ratures:  D(26, 15, '6 a13/11 *8-9 *13-14 *18-19/12-14 #0-25', { traits:[[6,-3,6,12,2.4,.55,0],[11,-3,11,12,2.4,.55,.25],[16,-3,16,12,2.4,.55,.5],[21,-3,21,12,2.4,.55,.75]] }),
  melee:    D(26, 15, '6 a12/8 *11-12/9 =10-13/11 R7 V14 X20/12-14 #0-25'),
  galerie:  D(24, 15, '0-8 #3-20/9-11 B6 B12 B18/9 a16/10 *9 *15/11 ^8-9 ^14-15/12-14 #0-23'),
  porche:   D(22, 15, '0-6 #14-15/5 a9/8 *8-10/9 =8-10/12-14 #0-21'),
  balance:  D(24, 15, '0-6 #17-18/6 a13/9 =12-14/8 *12-14/12-14 #0-23'),
  averse:   D(22, 15, '7 a19/11 *6 *10 *14/12-14 #0-21'),
  roncier:  D(20, 15, '0-6 #8-10/7 a5/11 *14-16/12-14 #0-19'),
  bain:     D(26, 15, '0-9 #7-18/8 a21/10 v7-18/11 *9 *12 *15/12-13 #0-3 l4-21 #22-25/14 #0-25'),
  envol:    D(24, 19, '3 a14/5 *13-15/6-18 #18-23/7 *10/8 =9-11/11 ~13-15/10 *14/13 =8-10/16-18 #0-5'),
  plongeon: D(24, 18, '5-17 #0-4/8 *8/9 a12/11 *14/15-17 #18-23', { mob:[[7,8,3,0,5,4],[13,9,3,0,5,4,.5]] }),
  rouages:  D(28, 15, '9 *5 *13 *21 a13/12-14 #0-3 #8-10 #16-18 #24-27', { scies:[[5.9,12,.7,0,-5,2.6],[13.4,7,.7,0,5,2.6],[21.4,12,.7,0,-5,2.6]] }),
  crapauds: D(28, 15, '1 a16/4 *7 *13 *19/10 o7 o13 o19/11 #7 #13 #19/12-13 #0-3 w4-6 #7 w8-12 #13 w14-18 #19 w20-23 #24-27/14 #0-27'),
};
const LARGE = p => Math.max(...p.map(r => r.length));
const cachette = (p, c) => p.map(r => r.replaceAll('a', c));
const decale = (q, x, y) => ({ mob:(q.mob || []).map(([a, b, ...r]) => [a + x, b + y, ...r]), scies:(q.scies || []).map(([a, b, ...r]) => [a + x, b + y, ...r]), traits:(q.traits || []).map(([a, b, c, d, ...r]) => [a + x, b + y, c + x, d + y, ...r]), choses:(q.choses || []).map(([k, ...r]) => k === 'autel' ? [k, r[0] + x, r[1] + y, r[2], r[3], r[4] + x, r[5] + x, r[6] + y, r[7] + y] : k === 'dalle' ? [k, r[0] + x, r[1] + x, r[2] + y, r[3], r[4] + x, r[5] + x, r[6] + y, r[7] + y] : k === 'pluie' ? [k, r[0] + x, r[1] + x, r[2] + y] : [k, r[0] + x, r[1] + x, r[2] + y, r[3] + y]) });
const ajoute = (a, b) => { for (const k of ['mob', 'scies', 'traits', 'choses']) a[k].push(...b[k]); };
const VIDE = () => ({ mob:[], scies:[], traits:[], choses:[] });
// « sablier<+A+P » : le morceau sablier, retourné, avec une enluminure dans sa cachette et une bougie à l'entrée.
function lire(k, table) {
  const [nom, ...o] = (Array.isArray(k) ? k[0] : k).split('+'), mir = nom.endsWith('<'), c = table[nom.replace('<', '')]; if (!c) throw Error('morceau inconnu : ' + nom);
  const q = mir ? retourneMorceau(c) : c; return { ...q, p:cachette(q.p, o.includes('A') ? 'A' : o.includes('g') ? 'g' : '*'), bougie:o.includes('P'), veut:Array.isArray(k) ? k.slice(1) : null };
}
const retourneMorceau = c => { const W = LARGE(c.p); return { ...c, p:c.p.map(r => [...r].reverse().map(k => k === '<' ? '>' : k === '>' ? '<' : k).join('')), mob:(c.mob || []).map(([x, y, l, dx, ...r]) => [W - x - l, y, l, -dx, ...r]), scies:(c.scies || []).map(([x, y, r, dx, ...q]) => [W - x, y, r, -dx, ...q]), traits:(c.traits || []).map(([a, b, d, ...q]) => [W - a, b, W - d, ...q]) }; };
const poser1 = (r, i, c) => r.slice(0, i) + c + r.slice(i + 1);
// Empile des morceaux du bas vers le haut. dep : la ligne du départ ; fin : la lampe tout en haut.
function empiler(liste, { fin = true } = {}) {
  let p = [], P = VIDE(); for (const k of liste) {
    const c = lire(k, HAUT), n = c.p.length, l = [...c.p]; if (c.bougie) l[n - 1] = poser1(l[n - 1], 8, 'P');
    if (c.porte) c.choses = [['autel', 5, 7, c.veut[0], c.veut[1], 8, 12, 3, 4]];
    P = decale(P, 0, n); ajoute(P, decale(c, 0, 0)); p = [...l, ...p];
  }
  if (fin) { p = [...Array(4).fill(' '.repeat(20)), poser1(' '.repeat(20), 10, 'E'), ...p]; P = decale(P, 0, 5); }
  return { p, ...P };
}
const grimper = l => { const q = empiler(l), n = q.p.length; return { plan:[...q.p.slice(0, -1), q.p[n - 1].replace(/^ {3}./, '  S '), ...Array(3).fill('#'.repeat(20))], mob:q.mob, scies:q.scies, traits:q.traits, choses:q.choses }; };
// Une tour à gravir au milieu d'une page longue : on entre en bas à gauche, on sort en haut à droite.
function tourLongue(l) {
  const q = empiler(l, { fin:false }), n = q.p.length, p = q.p.map((r, j) => (j < n - 4 ? '####' : '    ') + (j ? r : '       =============') + '####');
  return { p:[...Array(5).fill('####' + ' '.repeat(24)), ...p, ...Array(3).fill('#'.repeat(28))], ...decale(q, 4, 5) };
}
const TROUS = { // ce qu'on ajoute aux morceaux qui demandent un mot
  porche:(v, t) => [['autel', 5, 12, v, t, 14, 16, 7, 12]], balance:v => [['dalle', 5, 9, 12, v, 17, 19, 7, 12]], averse:() => [['pluie', 4, 17, 12]], roncier:() => [['ronces', 8, 11, 7, 12]],
};
function avancer(liste) {
  const l = liste.map(k => { if (k.tour) return { ...tourLongue(k.tour), bougie:k.bougie }; const c = lire(k, LONG), nom = (Array.isArray(k) ? k[0] : k).split('+')[0]; return TROUS[nom] ? { ...c, choses:TROUS[nom](...(c.veut || [])) } : c; });
  const sol = (p, i) => { let j = p.length; while (j && p[j - 1][i] === '#') j--; return j; };
  let y = 0, haut = 0, bas = 0; for (const c of l) { const W = LARGE(c.p); c.e = sol(c.p, 0); c.s = sol(c.p, W - 1); c.y = y - c.e; y += c.s - c.e; haut = Math.min(haut, c.y); bas = Math.max(bas, c.y + c.p.length); }
  let x = 0; const P = VIDE(), p = Array(bas - haut).fill('');
  for (const c of l) {
    const W = LARGE(c.p), n = c.p.length, d = c.y - haut, q = [...c.p]; if (c.bougie) q[c.e - 1] = poser1(q[c.e - 1], 1, 'P');
    const plein = (r, t) => [...r].map(k => t.includes(k) ? '#' : ' ').join('');
    for (let j = 0; j < p.length; j++) p[j] += j < d ? plein(q[0], '#') : j < d + n ? q[j - d] : plein(q[n - 1], '#wl');
    ajoute(P, decale(c, x, d)); x += W;
  }
  const j = l[0].y + l[0].e - haut - 1; p[j] = poser1(p[j], 1, 'S'); const f = l.at(-1), k = f.y + f.s - haut - 1; p[k] = poser1(p[k], x - 3, 'E');
  return { plan:p, ...P };
}
const PAS_DE_VOL = { txt:'Rien qui vole.', pouv:['vole','ballon'] }, DEUX = ['double'], TROIS = ['double','elan'], QUATRE = ['double','elan','mur'], TOUS = ['double','elan','mur','pique'];
const page7 = (titre, pal, texte, indice, apt, par, encre, l, plus = {}) => ({ titre, pal, texte, indice, apt, par, encre, regle:PAS_DE_VOL, m:[], ...grimper(l), ...plus });
const page8 = (titre, pal, texte, indice, par, encre, l, plus = {}) => ({ titre, pal, texte, indice, apt:TOUS, par, encre, regle:PAS_DE_VOL, m:[], ...avancer(l), ...plus });
const PLANS = [
  page7('Sauter deux fois', 'foret', 'Le ciel de la page s’est éteint. Pour aller voir, il faut grimper. Saute, puis saute encore, en plein vol.', 'Attends d’être tout en haut du premier saut pour faire le deuxième.', DEUX, 0, 4,
    ['marches','navette','epines+A','gardien+P','effrite','marches<+A','sablier+P','montecharge+A','navette<'], { or:50 }),
  page7('Les lianes de papier', 'jardin', 'Ici le papier est vieux. Il tient, mais pas longtemps.', 'Un autel attend un mot. Relis sa question, elle dit tout.', DEUX, 1, 4,
    ['effrite','epines<','miettes+A',['autel+P','eau froid nage','Ce qui étanche la soif'],'tremplin+A','ronde','sablier<+P','souffle+A','miettes<','gardien'], { or:61 }),
  page7('Prendre son élan', 'cime', 'Maj, ou le bouton bleu : tu files tout droit, même dans le vide, même à travers les briques.', 'Saute, saute encore, puis élance-toi. Dans cet ordre, tu vas très loin.', TROIS, 0, 4,
    ['grandvide','briquettes+A','ronde+P','tapis','grandvide<+A','montecharge','briquettes<+P','biffures+A','tapis<','navette'], { or:62 }),
  page7('Le grand courant', 'maree', 'Le vent monte de la mer et ne demande qu’à te porter. Les ratures aussi montent.', 'Sauter sur la tête d’une rature te redonne ton double saut et ton élan.', TROIS, 1, 5,
    ['navette<','souffle','casernes+A','sas+P','nuee','souffle<+A',['autel+P','vivant','Quelqu’un pour discuter'],'biffures','grandvide+A','casernes<+P','sas<','tremplin'], { or:72 }),
  page7('Entre deux murs', 'rubis', 'Colle-toi à un mur, puis saute : tu repars de l’autre côté. Un mur après l’autre, on va partout.', 'Dans une cheminée, laisse la flèche appuyée vers le mur, saute, puis change de côté.', QUATRE, 0, 4,
    ['cheminee','ronde','cheminee<+A','sas+P','store','grandvide+A','herse+P','nuee','pendule+A','briquettes<'], { or:66 }),
  page7('Tomber exprès', 'glace', 'En l’air, appuie sur Bas : tu tombes comme une enclume. Sur un ressort, tu repars deux fois plus haut.', 'Saute au-dessus du ressort, puis Bas. Le piqué double le rebond.', TOUS, 1, 4,
    ['bond','tapis+A','cheminee+P','bond<',['autel+P','lumiere','De quoi lire la nuit'],'pendule+A','casernes','store+P','bond+A','herse<'], { or:75 }),
  page7('Au sommet', 'or', 'Tout ce que tu as appris, d’une traite. En haut, on devrait voir pourquoi le ciel s’est éteint.', 'Personne ne te presse. Regarde d’abord, saute ensuite.', TOUS, 1, 5,
    ['tapis','herse+A','miettes+P','bond','sas<','pendule<+P','souffle+A','grandvide',['autel+P','musique','Une victoire, ça s’entend'],'store<','nuee+P','bond<','herse<+A','briquettes+P','cheminee'], { or:110 }),
  page8('La grande plaine', 'aube', 'Vu d’en haut, le chemin est long : le premier mot du monde s’est caché tout au bout. En route.', 'Les bougies gardent ta place. Entre deux, prends ton temps.', 0, 5,
    ['pointes','radeaux','scierie+A','grotte+P','crapauds','ratures+P','envol+A','galerie','rouages+P','melee+A','pointes<'], { or:72 }),
  page8('Le lac qui s’efface', 'maree', 'L’eau éteint les flammes, tu le sais mieux que personne. Et les pierres du gué sont en papier.', 'La pluie aussi éteint. Que prend-on pour sortir quand il pleut ?', 1, 5,
    ['gue','crapauds+A',['averse+P'],'radeaux','bain','gue<+A','plongeon+P','ratures','crapauds<','soufflerie+P','gue+A'], { or:62 }),
  page8('Sous la page', 'nuit', 'Le chemin descend sous le papier. Là-dessous, les briques sont vieilles et les ratures sont chez elles.', 'Le piqué casse les briques sous tes pieds, l’élan casse celles qui te barrent la route.', 1, 5,
    ['grotte','puits+A','galerie+P','bain','puits',['porche+P','feu lumiere','On n’y voit rien'],'conduit+A','scierie','rempart+P','puits+A','grotte<'], { nuit:true, or:80 }),
  page8('L’horlogerie', 'soir', 'Quelqu’un a monté une horloge avec des ratures. Elle avance. Toi aussi.', 'La dalle veut du lourd. Un seul mot suffit s’il pèse assez.', 1, 5,
    ['scierie','ratures','rouages+A',['balance+P',8],{ tour:['pendule','ronde','store'], bougie:1 },'plongeon+A','ratures<+P','scierie<','rouages<','conduit+P','galerie+A','melee'], { or:100 }),
  page8('Le pays des ronces', 'foret', 'Ça pousse, ça pique, et personne n’a taillé depuis la première édition du dictionnaire.', 'Les ronces brûlent ou se coupent. Choisis ce que tu écris.', 2, 5,
    ['pointes<',['roncier'],'crapauds','envol+A',{ tour:['epines','tremplin','sablier','souffle'], bougie:1 },'puits+P',['porche','mangeable','Il a faim, lui aussi'],'soufflerie+A','pointes+P','rempart','melee<+A'], { or:105 }),
  page8('La grande rature', 'rubis', 'Le Voleur de mots n’a pas tout rendu. Il a barré ce qu’il ne pouvait pas emporter.', 'Trois tours, trois souffles. Les bougies sont là pour ça.', 2, 6,
    [{ tour:['casernes','cheminee','tapis'] },'ratures+P','melee','galerie+A',['balance+P',18],'soufflerie',{ tour:['herse','sas','bond'], bougie:1 },'plongeon+P','rouages+A',['averse+P'],'bain','conduit',{ tour:['store','nuee','pendule'], bougie:1 },'rempart+A','pointes+P'], { or:160 }),
  page7('Le premier mot', 'espace', 'L’encre monte. Tout en haut, le ciel attend le tout premier mot, celui qui a allumé tous les autres.', '« Que … soit. » Tu connais la suite, elle a donné son nom au jeu.', TOUS, 1, 6,
    ['marches','souffle','cheminee+A','tapis+P','bond','ronde<','herse+P','grandvide<','pendule+A','sas+P','nuee','store<','bond<+P','casernes','briquettes+A','cheminee<+P',['autel+P','lumiere','Au commencement, il y eut…']], { or:120, monte:.42, regle:{ txt:'Rien qui vole, sauf les astres.', pouv:['vole'] } }),
];
const TOUR = () => { const q = empiler(['marches','navette<','epines'], { fin:false }), n = q.p.length; return { id:null, infini:true, tour:1, titre:'La tour', pal:'aube', par:99, texte:'', indice:'Ne t’arrête pas. Une goutte bleue te donne un mot de plus.', apt:TOUS, encre:2, monte:.75, regle:PAS_DE_VOL, m:[], ...q, plan:[...q.p.slice(0, -1), q.p[n - 1].replace(/^ {3}./, '  S '), ...Array(3).fill('#'.repeat(20))] }; };
const ETAGES = Object.values(HAUT).filter(c => !c.porte).flatMap((c, i) => [{ ...c, p:cachette(c.p, i % 3 ? '*' : 'g') }]);
return { PLANS, TOUR, ETAGES };
})();
