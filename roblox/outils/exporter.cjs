// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Convertit le dictionnaire et les dessins du jeu web en données pour la version Roblox.
// Usage : node roblox/outils/exporter.cjs   (npm i earcut an-array-of-french-words, NODE_PATH vers node_modules)
const fs = require('fs'), path = require('path'), vm = require('vm');
const lib = require('earcut'), earcut = lib.default || lib;
const FR = require('an-array-of-french-words');
const RAC = path.join(__dirname, '..', '..') + '/', OUT = path.join(__dirname, '..', 'src', 'serveur', 'Dico') + '/';

const ctx = vm.createContext({ console });
const src = ['mots.js', 'betes.js', 'mots2.js', 'mots3.js', 'pages.js'].map(f => fs.readFileSync(RAC + f, 'utf8')).join('\n').split('PAGES.push(...PLANS)')[0];
vm.runInContext(src + ';globalThis.X={MOTS,lirePart,HISTOIRES,TAILLES,MAT_MOTS,MAT_COUL,COUL_MOTS,PV_MOTS,VIDES,MATIERES,sansAccent}', ctx);
const { MOTS, lirePart, HISTOIRES, sansAccent } = ctx.X;

// Ce qui n'a pas sa place sur Roblox (jeune public, marques, alcool, tabac, jeux d'argent, armes réalistes, grossièretés).
const EXCLUS = new Set(`vin biere champagne cocktail pinte chope chope de biere|cidre verre de vin|bouteille de vin|vigneron cigarette clope cigare pipe zippo
pistolet revolver fusil carabine mitraillette bombe atomique|missile nucleaire|mine grenade lance flamme|lance flammes|bazooka mortier assassin cadavre
merde chiottes caca crotte bouse clodo keuf flic meuf nana mec string bikini monokini slip culotte calecon boxer slip de bain|bas collants
poker machine a sous|billet billets jeton bitcoin carte bancaire|carte bleue|carte de credit|cb carte de paiement|carte visa
iphone ipad macbook mac playstation xbox switch nintendo game boy|gameboy nutella coca cola orangina kinder lego legos duplo kapla bonhomme lego|ferrari harley nike
uno rubik s cube|rubiks cube|barbapapa dragibus king kong|bambi professeur tournesol|nimbus trone de fer|epee laser|sabre laser|jack o lantern|oscar cesar polaroid
round up|glyphosate opinel scotch bic blanco boeing airbus vespa disque de|teddy sherif bombardier drapeau francais|bible chapelet dieu seringue piqure
boutsardine bout sardine|bout de sardine|boutsardines coupe du monde|santa claus tombe cimetiere pierre tombale|cercueil menotte menottes canape lit double|panzer
sein fesse sexe poison venin acide medicament medicaments pilule remede desherbant herbicide pesticide ehpad guillotine selfie toque`
  .split('\n').flatMap(l => l.split('|').flatMap((bloc, i, a) => i < a.length - 1 || l.endsWith('|') ? decoupe(bloc) : bloc.split(' '))).map(s => s.trim()).filter(Boolean));
// « a b c d e| » : seuls les derniers mots connus forment une expression, le reste est mot à mot.
function decoupe(b) { const t = b.trim().split(' '); for (let k = Math.min(5, t.length); k > 1; k--) { const g = t.slice(-k).join(' '); if (MOTS[g]) return [...t.slice(0, -k), g]; } return t; }
EXCLUS.delete('canape'); EXCLUS.delete('de'); EXCLUS.delete('toque'); EXCLUS.delete('mine');

// Les accents, retrouvés mot à mot
const acc = new Map();
for (const m of FR) { const n = sansAccent(m); if (!n.includes(' ')) { const l = acc.get(n) || []; l.push(m); acc.set(n, l); } }
const FORCE = { peche:'pêche', peches:'pêches', pate:'pâte', pates:'pâtes', patee:'pâtée', cote:'côte', mure:'mûre', mures:'mûres', the:'thé', cafe:'café', de:'de', des:'des', a:'à', du:'du', cle:'clé', cles:'clés', pre:'pré', ble:'blé',
  foret:'forêt', bebe:'bébé', fee:'fée', epee:'épée', elephant:'éléphant', velo:'vélo', ane:'âne', tele:'télé', pere:'père', mere:'mère', frere:'frère', ete:'été', chene:'chêne', canoe:'canoë', cable:'câble', role:'rôle', marie:'marié',
  gateau:'gâteau', chateau:'château', bateau:'bateau', etoile:'étoile', geant:'géant', genie:'génie', soeur:'sœur', oeuf:'œuf', oeufs:'œufs', coeur:'cœur', noeud:'nœud', noeuds:'nœuds', oeil:'œil', boeuf:'bœuf', sucre:'sucre', tarte:'tarte', sale:'sale',
  poele:'poêle', drole:'drôle', noel:'Noël', mais:'maïs', carre:'carré', levee:'levée', demi:'demi', epi:'épi', pave:'pavé', ile:'île', iles:'îles', ouragan:'ouragan', fraise:'fraise', cinema:'cinéma', cone:'cône', traineau:'traîneau',
  arete:'arête', gele:'gelé', cire:'ciré', gilet:'gilet', jete:'jeté', jetee:'jetée', regle:'règle', levre:'lèvre', reve:'rêve', tache:'tache', ver:'ver', sur:'sur', levure:'levure', boite:'boîte', metre:'mètre', piece:'pièce', pieces:'pièces', veto:'véto',
  roti:'rôti', hache:'hache', cote_:'côté', casse:'casse', tigre:'tigre', prune:'prune', coupe:'coupe', masse:'masse', masque:'masque', plante:'plante', cache:'cache', pile:'pile', palme:'palme', ballon:'ballon', poulpe:'poulpe', mat:'mât', mats:'mâts',
  congele:'congelé', manege:'manège', etabli:'établi', etage:'étage', idee:'idée', macon:'maçon', glacon:'glaçon', garcon:'garçon', lecon:'leçon', francais:'français', hamecon:'hameçon', canon:'canon', eleve:'élève', croise:'croisé', fumee:'fumée',
  pietre:'piètre', pecheur:'pêcheur', metal:'métal', lycee:'lycée', musee:'musée', echecs:'échecs', epine:'épine', sirene:'sirène', reine:'reine', modele:'modèle', desert:'désert', the_:'thé', vase:'vase', serre:'serre', ampere:'ampère', cotte:'cotte',
  bougie:'bougie', porte:'porte', page:'page', fusee:'fusée', dore:'doré', rape:'râpé', brulee:'brûlée', glacee:'glacée', levre_:'lèvre', secourir:'secourir', meridienne:'méridienne', meteore:'météore', pressee:'pressée', emeute:'émeute', tete:'tête', hante:'hanté', pise:'Pise', londres:'Londres', jacques:'Jacques', paques:'Pâques', aladdin:'Aladdin', barbe:'barbe', papa:'papa' };
const tok = t => { if (FORCE[t]) return FORCE[t]; const l = acc.get(t); return !l || l.includes(t) ? t : l[0]; };
const joli = k => k.split(' ').map(tok).join(' ').replace(/\b([ldnjs]) (?=[aeiouyhéèêàâîôûœ])/g, '$1’').replace(/^à$/, 'a').replace(/^lettre à$/, 'lettre A').replace(/^thé glace$/, 'thé glacé').replace(/^bâtonnet glace$/, 'bâtonnet glacé').replace(/^fleche$/, 'flèche').replace(/^arc en ciel$/, 'arc-en-ciel').replace(/^t rex$/, 'T-rex');

// ---- dessins : tout devient rectangles, disques et triangles, en centièmes d'unité, y vers le haut
const couleurs = [], iC = c => { c = c.toLowerCase(); let i = couleurs.indexOf(c); if (i < 0) i = couleurs.push(c) - 1; return i; };
const R = v => Math.round(v * 100);
function courbe(P, fer, pas) {
  const n = P.length, at = i => fer ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))], out = [];
  const eg = (a, b) => a[0] === b[0] && a[1] === b[1];
  for (let i = 0; i < (fer ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = eg(b, c) ? 0 : 1 / 6, kb = eg(a, b) ? 0 : k, kc = eg(c, d) ? 0 : k;
    const p1 = [b[0] + (c[0] - a[0]) * kb, b[1] + (c[1] - a[1]) * kb], p2 = [c[0] - (d[0] - b[0]) * kc, c[1] - (d[1] - b[1]) * kc];
    for (let s = 0; s < pas; s++) { const t = s / pas, u = 1 - t; out.push([0, 1].map(j => u * u * u * b[j] + 3 * u * u * t * p1[j] + 3 * u * t * t * p2[j] + t * t * t * c[j])); }
  }
  if (!fer) out.push(P[n - 1]);
  return out.filter((p, i) => !i || !eg(p, out[i - 1]));
}
function alleger(P, tol) {
  if (P.length < 3) return P;
  const [a, b] = [P[0], P[P.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let m = 0, k = 0;
  for (let i = 1; i < P.length - 1; i++) { const p = P[i], d = L ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L : Math.hypot(p[0] - a[0], p[1] - a[1]); if (d > m) { m = d; k = i; } }
  return m > tol ? [...alleger(P.slice(0, k + 1), tol).slice(0, -1), ...alleger(P.slice(k), tol)] : [a, b];
}
function allegerFerme(P, tol) { let k = 0, m = 0; P.forEach((p, i) => { const d = Math.hypot(p[0] - P[0][0], p[1] - P[0][1]); if (d > m) { m = d; k = i; } }); return [...alleger(P.slice(0, k + 1), tol).slice(0, -1), ...alleger([...P.slice(k), P[0]], tol).slice(0, -1)]; }
const aire = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;

function dessiner(s, tol) {
  const { w, h } = s, formes = [], solides = [], X = v => v / 100 * w, Y = v => h - v / 100 * h; let nb = 0;
  for (const t of s.dessin) {
    const p = lirePart(t); if (!p) continue; const prims = []; let A = 0, poly = null;
    const tri = pts => { const e = earcut(pts.flat()); for (let i = 0; i < e.length; i += 3) { const [a, b, c] = [pts[e[i]], pts[e[i + 1]], pts[e[i + 2]]], q = aire(a, b, c); if (q < .0015) continue; prims.push(['T', ...a.map(R), ...b.map(R), ...c.map(R)]); nb += 2; A += q; } poly = pts; };
    if (p.f === 'r') { const [x, y, a, b] = p.v; prims.push(['B', R(X(x + a / 2)), R(Y(y + b / 2)), R(X(a)), R(b / 100 * h), 0]); nb++; A = X(a) * b / 100 * h; poly = [[X(x), Y(y)], [X(x + a), Y(y)], [X(x + a), Y(y + b)], [X(x), Y(y + b)]]; }
    else if (p.f === 'o') { const [x, y, a, b] = p.v; prims.push(['O', R(X(x)), R(Y(y)), R(X(a)), R(b / 100 * h)]); nb++; A = Math.PI * X(a) * b / 100 * h; poly = Array.from({ length:24 }, (_, i) => [X(x) + X(a) * Math.cos(i * Math.PI / 12), Y(y) + b / 100 * h * Math.sin(i * Math.PI / 12)]); }
    else {
      const P = p.pts.map(q => [X(q[0]), Y(q[1])]);
      if (p.f === 'p') tri(P); else if (p.f === 'c') { const q = allegerFerme(courbe(P, true, 4), tol); if (q.length > 2) tri(q); }
      else { const q = p.f === 'k' ? alleger(courbe(P, false, 4), tol) : P, ep = Math.max(.04, p.ep / 100 * Math.min(w, h));
        for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1], q[i]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < .01) continue; prims.push(['B', R((a[0] + b[0]) / 2), R((a[1] + b[1]) / 2), R(L + ep * .6), R(ep), Math.round(Math.atan2(dy, dx) * 180 / Math.PI)]); nb++; A += L * ep; } }
    }
    if (!prims.length) continue;
    formes.push({ c:iC(p.c), prims, A, decor:p.decor });
    if (!p.decor && poly) solides.push(poly);
  }
  return { formes, solides, nb };
}
const dedans = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
const COLS = 12;
function relief(s, solides) { // la hauteur du dessus, colonne par colonne
  const o = []; for (let i = 0; i < COLS; i++) { let t = -1; for (const d of [.2, .5, .8]) { const x = (i + d) / COLS * s.w; for (let y = s.h - .01; y > 0; y -= .05) if (solides.some(P => dedans(P, x, y))) { t = Math.max(t, y); break; } } o.push(t < 0 ? -1 : R(t)); }
  return o;
}

const dessins = [], iD = new Map(), specs = [], noms = [];
const persos = Object.keys(HISTOIRES), histoires = [...persos, 'chat', 'geant'], stat = [];
// ce que le chat ne mange pas, et ce qui ne console pas le géant (listes de moteur.js)
const mot = fs.readFileSync(RAC + 'moteur.js', 'utf8'), rx = n => vm.runInNewContext(mot.match(new RegExp('const ' + n + ' = (/.*/);'))[1]);
const PAS_CHAT = rx('PAS_CHAT'), PAS_GEANT = rx('PAS_GEANT'), OUI_CHAT = /chat|croquette|poisson|thon|viande|poulet|saucisse|jambon/;
for (const [k, s] of Object.entries(MOTS)) {
  if (EXCLUS.has(k) || k.length > 40) continue;
  const id = s.w + 'x' + s.h + '|' + s.dessin.join('|'); let d = iD.get(id);
  if (d === undefined) {
    let tol = .025, r = dessiner(s, tol); while (r.nb > 70 && tol < .16) { tol *= 1.35; r = dessiner(s, tol); }
    const par = {}; for (const f of r.formes) par[f.c] = (par[f.c] || 0) + f.A;
    const dom = +Object.entries(par).sort((a, b) => b[1] - a[1])[0][0];
    d = dessins.push([R(s.w), R(s.h), dom, relief(s, r.solides).join(' '), r.formes.map(f => (f.decor ? 'd' : 's') + f.c + ' ' + f.prims.map(p => p.join(' ')).join(' ')).join(';')].join('~')) - 1;
    iD.set(id, d); stat.push(r.nb);
  }
  // les envies des personnages : quels besoins ce mot comble-t-il ?
  const env = persos.map(q => { const l = HISTOIRES[q].besoins.map((b, i) => new RegExp('(^| )(' + b.r.source + ')s?( |$)').test(k) ? i + 1 : 0).filter(Boolean); return l.join(''); });
  env.push((s.tags.includes('mangeable') && (s.tags.includes('vivant') || !PAS_CHAT.test(k) || OUI_CHAT.test(k))) ? '1' : '', s.tags.includes('musique') || (s.tags.includes('doux') && !PAS_GEANT.test(k)) ? '1' : '');
  noms.push([k, joli(k), d + 1, s.mat, +(Math.max(.1, Math.min(99, Math.sqrt(s.kg) / 2))).toFixed(1), s.pouv.join(' '), s.tags.join(' '), env.join(','), (s.dit || '').replace(/[~\n]/g, ' ')].join('~'));
}
const L = s => { let e = '='; while (s.includes(']' + e + ']')) e += '='; return '[' + e + '[\n' + s + ']' + e + ']'; };
const TETE = '-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.\n-- Fichier produit par outils/exporter.cjs : ne pas modifier à la main.\n';
for (const f of fs.readdirSync(OUT)) fs.unlinkSync(OUT + f);
function morceaux(nom, lignes) { let n = 0, b = ''; const vide = () => { if (b) fs.writeFileSync(OUT + nom + (++n) + '.luau', TETE + 'return ' + L(b) + '\n'); b = ''; }; for (const l of lignes) { if (b.length + l.length > 90000) vide(); b += l + '\n'; } vide(); return n; }
const nN = morceaux('Noms', noms), nD = morceaux('Dessins', dessins);
const lua = v => Array.isArray(v) ? '{' + v.map(lua).join(',') + '}' : v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => `[${JSON.stringify(k)}]=${lua(x)}`).join(',') + '}' : typeof v === 'string' ? JSON.stringify(v) : String(v);
const { TAILLES, MAT_MOTS, MAT_COUL, COUL_MOTS, PV_MOTS, VIDES, MATIERES } = ctx.X;
fs.writeFileSync(OUT + 'Tables.luau', TETE + 'return {\n' + Object.entries({ noms:nN, dessins:nD, histoires, couleurs, TAILLES, MAT_MOTS, MAT_COUL, COUL_MOTS, PV_MOTS, VIDES:Object.fromEntries([...VIDES].map(v => [v, true])), DENSITE:Object.fromEntries(Object.entries(MATIERES).map(([k, m]) => [k, m.d])) }).map(([k, v]) => `\t${k} = ${lua(v)},`).join('\n') + '\n}\n');
stat.sort((a, b) => a - b);
console.log(noms.length, 'mots,', dessins.length, 'dessins, pièces par dessin : médiane', stat[stat.length >> 1], 'p90', stat[Math.floor(stat.length * .9)], 'max', stat.at(-1), '; exclus', Object.keys(MOTS).filter(k => EXCLUS.has(k)).length);
if (process.argv[2]) fs.writeFileSync(process.argv[2], noms.map(n => n.split('~').slice(0, 2).join(' > ')).filter(l => l.split(' > ')[0] !== l.split(' > ')[1]).join('\n'));
