// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Les mots magiques : sur la page blanche, certains mots ne font pas apparaître une chose, ils changent la page.
// m : les mots reconnus ; nom : le titre au grimoire ; i : l'énigme tant qu'il n'est pas trouvé.
const MAGIE = {
  pluie:{ nom:'Pluie de…', i:'Il peut pleuvoir n’importe quoi. Essaie des grenouilles.', m:[], dit:'Météo : couvert, avec un risque de n’importe quoi.' },
  nuit:{ nom:'La nuit', i:'Quand le soleil a fini sa journée.', m:['nuit', 'minuit', 'noir', 'obscurite'], dit:'On a éteint. Heureusement, tu es une flamme.' },
  jour:{ nom:'Le jour', i:'Le remède à la nuit.', m:['jour', 'matin', 'midi', 'aube'], dit:'Et voilà le matin, sans le réveil.' },
  printemps:{ nom:'Le printemps', i:'La première des quatre.', m:['printemps'], dit:'Tout le monde éternue de bonheur.' },
  ete:{ nom:'L’été', i:'Deux mois de vacances en trois lettres.', m:['ete', 'canicule', 'vacances'], dit:'Il fait ta température préférée.' },
  automne:{ nom:'L’automne', i:'Les arbres se déshabillent.', m:['automne'], dit:'Les feuilles tombent. Les pages, non.' },
  hiver:{ nom:'L’hiver', i:'La saison qui déteste les flammes.', m:['hiver', 'tempete de neige'], dit:'Il neige des astérisques. Couvre-toi.' },
  espace:{ nom:'L’espace', i:'Beaucoup de vide, très peu de poids.', m:['espace', 'cosmos', 'univers'], dit:'Plus d’air. On fera comme si.' },
  apesanteur:{ nom:'L’apesanteur', i:'Le contraire de lourd, pour tout le monde.', m:['apesanteur', 'gravite zero', 'zero gravite', 'gravite', 'antigravite'], dit:'Newton a posé sa journée.' },
  tempete:{ nom:'La tempête', i:'Accroche ton chapeau.', m:['tempete', 'rafale', 'grand vent'], dit:'Le vent se lève. Mets-toi derrière quelque chose.' },
  seisme:{ nom:'Le séisme', i:'La page tremble, et ce n’est pas de froid.', m:['seisme', 'tremblement de terre'], dit:'Ce n’était pas ton ventre.' },
  fete:{ nom:'La fête', i:'Il manque des petits bouts de papier.', m:['fete', 'confetti', 'confettis', 'anniversaire', 'joyeux anniversaire', 'carnaval'], dit:'On fête quoi ? Tant pis, on fête.' },
  artifice:{ nom:'Le feu d’artifice', i:'Le 14 juillet, en plus court.', m:['feu d artifice', 'feux d artifice', 'bouquet final', 'nouvel an', 'bonne annee'], dit:'Oh la belle bleue.' },
  bal:{ nom:'Le bal', i:'Pose des animaux, puis fais-les danser.', m:['bal', 'disco', 'discotheque', 'boum', 'boite de nuit'], dit:'Même l’enclume a le rythme.' },
  grandir:{ nom:'Grandir', i:'Le rêve de toutes les petites flammes.', m:['grandir', 'grand', 'grande flamme'], dit:'Te voilà grand. Attention où tu marches.' },
  rapetisser:{ nom:'Rapetisser', i:'Grandir, mais dans l’autre sens.', m:['rapetisser', 'minuscule', 'petit', 'retrecir', 'petite flamme'], dit:'Où es-tu ? Ah. Là.' },
  envers:{ nom:'À l’envers', i:'La tête en bas.', m:['envers', 'a l envers', 'monde a l envers', 'tete en bas'], dit:'Retourne ton écran. Non, ne le fais pas.' },
  ralenti:{ nom:'Le ralenti', i:'Comme au cinéma, quand ça explose.', m:['ralenti', 'au ralenti', 'slow motion'], dit:'Dououou… ce… ment…' },
  arret:{ nom:'L’arrêt du temps', i:'Tout s’immobilise, sauf toi.', m:['arret du temps', 'pause', 'stop', 'temps', 'temps mort'], dit:'Personne ne bouge. Toi, tu peux.' },
  invasion:{ nom:'L’invasion', i:'Les ratures attendent d’être invitées.', m:['invasion', 'ratures', 'rature', 'bagarre', 'baston', 'guerre'], dit:'Tu l’auras voulu.' },
  efface:{ nom:'Page blanche', i:'Pour tout recommencer proprement.', m:['page blanche', 'tout effacer', 'efface tout', 'effacer', 'rien', 'menage'], dit:'Propre. On dirait que tu n’es jamais passé.' },
  normal:{ nom:'La normale', i:'Le mot qui annule tous les autres.', m:['normal', 'normale', 'retour a la normale', 'annuler'], dit:'Retour à la normale. Enfin, à la tienne.' },
  soit:{ nom:'Soit', i:'Le mot que tu écris depuis le début.', m:['soit', 'soit soit'], dit:'Soit… soit ? Tu viens de faire un nœud dans le monde.' },
  noah:{ nom:'Le créateur', i:'Quelqu’un a écrit ce jeu avant toi.', m:['noah', 'noah himbert', 'createur', 'createur du jeu'], dit:'Noah Himbert, créateur de ce monde. Il te salue.' }
};
// Le mot magique contenu dans un texte, ou null. x : la chose qui va pleuvoir.
function motMagique(texte) {
  const nu = sansAccent(texte).replace(/^soit (?=.)/, ''), t = nu.replace(/^(un|une|des|le|la|les|l|du|de la) /, '');
  const p = /^(?:pluie|averse|deluge) (?:de la |de l |de |des |du |d )(.+)$/.exec(t); if (p) return { id:'pluie', x:p[1] };
  for (const [id, s] of Object.entries(MAGIE)) if (s.m.includes(t) || s.m.includes(nu)) return { id };
  return null;
}
const pesanteur = (w, k) => { w.eng.gravity.y = k; w.g0 = .278 * k; };
const changer = (w, o) => { w.page = { ...w.page, ...o }; };
function lancerSort(w, id, spec) {
  const h = w.h.position, q = w.mg ??= { neige:0, bal:0, art:0, seisme:0, arret:0, lent:0, file:[] };
  const pal = k => { w.pal = PALETTES[k]; q.neige = 0; };
  w.flash = { x:h.x, y:h.y - 10, t:14 }; ev.son('magie');
  ({
    pluie:() => { const e = Math.min(1, 1.9 / Math.max(spec.w, spec.h)), s = { ...spec, w:spec.w * e, h:spec.h * e, kg:spec.kg ? spec.kg * e ** 3 : undefined, img:null }; for (let i = 0; i < 14; i++) q.file.push(s); q.file.splice(0, q.file.length - 28); },
    nuit:() => { changer(w, { nuit:true }); w.pal = PALETTES.nuit; w.tint = 0; w.jour = 0; }, jour:() => { changer(w, { nuit:false }); pal('aube'); },
    printemps:() => pal('jardin'), ete:() => pal('aube'), automne:() => { pal('soir'); q.feuilles = 900; }, hiver:() => { pal('maree'); q.neige = 1e9; },
    espace:() => { pal('espace'); pesanteur(w, .4); }, apesanteur:() => pesanteur(w, .22), tempete:() => changer(w, { vent:true }), seisme:() => q.seisme = 170,
    fete:() => { const c = ['#e8402f', '#ffcc2e', '#43a85f', '#2f6fd0', '#ff8fb0', '#fffaf0']; for (let i = 0; i < 6; i++) eclats(w, h.x + (i - 2.5) * 90, h.y - 220, 26, c, 9, .07); },
    artifice:() => q.art = 330, bal:() => q.bal = 900, grandir:() => w.grand = 2.1, rapetisser:() => w.grand = .5, envers:() => changer(w, { envers:!w.page.envers }), ralenti:() => q.lent = 420, arret:() => q.arret = 480,
    invasion:() => { const s = w.sols.find(s => !s.mur && !s.noye && s.x1 - s.x0 > 7 && h.x > s.x0 * U && h.x < s.x1 * U) || w.sols.find(s => !s.mur && s.x1 - s.x0 > 12); vague(w, { x0:s.x0 + 1, x1:s.x1 - 1, y:s.y }, ['rature', 'tache', 'virgule']); },
    efface:() => { for (const o of [...w.obj]) oter(w, o, ['#fffaf0', '#ffffff']); q.file.length = 0; },
    normal:() => { w.mg = null; w.grand = 0; w.page = { ...w.page, nuit:false, vent:false, envers:false }; w.souffle = 0; w.pal = PALETTES[w.page.pal]; pesanteur(w, w.page.gravite || 1); },
    soit:() => { for (let i = 0; i < 26; i++) crier(w, 'Soit', h.x + (Math.random() - .5) * 700, h.y - Math.random() * 300, ['#ffcc2e', '#fffaf0', '#ff8fb0'][i % 3], 24 + Math.random() * 40); },
    noah:() => { q.art = 260; [...'NOAH'].forEach((c, i) => { for (let k = 0; k < 2; k++) w.part.push({ x:h.x + (i - 1.5) * 74, y:h.y - 130, vx:0, vy:-.35, c:'#ffcc2e', txt:c, r:92, t:190, g:0 }); }); }
  })[id]();
}
function majMagie(w) { // un soixantième de seconde de magie
  const q = w.mg; if (!q) return; const vx0 = w.cam.x - L / E / 2, vx1 = w.cam.x + L / E / 2, haut = w.cam.y - H * (w.cam.f || .6) / E, auHasard = () => lerp(vx0, vx1, Math.random());
  if (q.file.length && w.t % 13 === 0) { const s = q.file.shift(), x = clamp(auHasard(), 1.5 * U, (w.fin - 1.5) * U), o = corps(s, x, haut - 50, Math.random() * 6); Composite.add(w.eng.world, o.b); o.tir = 1000; w.obj.push(o); const t = w.obj.filter(k => k.tir); if (t.length > 26) oter(w, t[0]); if (w.t % 3 === 0) ev.son('goutte'); }
  if (q.neige && w.t % 4 === 0) { q.neige--; w.part.push({ x:auHasard(), y:haut - 10, vx:-.6 + Math.random(), vy:1.6 + Math.random(), c:'#fffaf0', r:15 + Math.random() * 16, txt:'*', t:300, g:0 }); }
  if (q.feuilles) { q.feuilles--; if (w.t % 9 === 0) w.part.push({ x:auHasard(), y:haut - 10, vx:-1 + Math.random() * 1.4, vy:1.2 + Math.random(), c:['#e8402f', '#ffcc2e', '#ff8a2b'][w.t % 3], r:22, txt:['f', 'e', 'u', 'i', 'l'][w.t % 5], t:320, g:0 }); }
  if (w.part.length > 420) w.part.splice(0, w.part.length - 420);
  if (q.seisme) { q.seisme--; w.secousse = Math.max(w.secousse, 12); if (w.t % 9 === 0) for (const o of w.obj) if (!o.b.isStatic && o !== w.monture && o !== w.porte) Body.setVelocity(o.b, { x:(Math.random() - .5) * 6, y:-2 - Math.random() * 4 }); if (w.t % 28 === 0) ev.son('casse'); }
  if (q.art) { q.art--; if (q.art % 34 === 0) { const c = [['#ff5d6e', '#fffaf0'], ['#5aa9e6', '#fffaf0'], ['#ffcc2e', '#fff1a8'], ['#7ee0a0', '#fffaf0'], ['#a582ff', '#efe4ff']][Math.floor(Math.random() * 5)], x = auHasard(), y = haut + (60 + Math.random() * 200); for (let i = 0; i < 38; i++) { const a = i / 38 * 6.283, v = i % 2 ? 6 : 3.6; w.part.push({ x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, c:c[i % 2], r:4, t:58, g:.05 }); } ev.son('artifice'); } }
  if (q.bal) { q.bal--; if (q.bal % 30 === 0) { q.temps = (q.temps || 0) + 1; ev.son('bal', q.temps); for (const o of w.obj) if (!o.b.isStatic && o !== w.monture && o !== w.porte && Math.abs(Body.getVelocity(o.b).y) < 1.2) { Body.setVelocity(o.b, { x:Body.getVelocity(o.b).x * .5, y:-3.4 }); Body.setAngularVelocity(o.b, (q.temps % 2 ? 1 : -1) * .035); if (o.s.tags.includes('vivant')) o.face = q.temps % 2 ? 1 : -1; } } }
  if (q.arret) { q.arret--; for (const o of w.obj) if (!o.b.isStatic && o !== w.monture && o !== w.porte) { Body.setVelocity(o.b, { x:0, y:-w.g0 }); Body.setAngularVelocity(o.b, 0); } for (const e of w.enn) if (!e.mort) e.gel = Math.max(e.gel, 2); }
  if (q.lent) q.lent--;
  if (w.grand > 1.5) { if (w.sol && !q.sol && q.vy > 5) { w.secousse = 9; ev.son('pose', 30); for (const o of w.obj) if (!o.b.isStatic && o !== w.porte && dist(o.b.position, w.h.position) < 7 * U) Body.setVelocity(o.b, { x:Body.getVelocity(o.b).x, y:-4.5 }); } q.sol = w.sol; q.vy = Math.max(Body.getVelocity(w.h).y, q.sol ? 0 : (q.vy || 0)); }
}
function dessMagie(w) { // en coordonnées d'écran, juste derrière le décor
  const q = w.mg; if (!q) return;
  if (q.bal) { const n = q.temps || 0, a = Math.min(1, q.bal / 60) * .34; g.save(); g.globalAlpha = a; for (let i = 0; i < 6; i++) { const x = L * (i + .5) / 6, b = DOUX ? 0 : Math.sin(w.t * .03 + i * 1.7) * L * .16; g.fillStyle = ['#ff5d6e', '#ffcc2e', '#5aa9e6', '#7ee0a0', '#a582ff', '#ff8fb0'][(i + (DOUX ? 0 : n >> 1)) % 6]; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + b - 90, H); g.lineTo(x + b + 90, H); g.fill(); } g.restore(); }
  if (q.arret) { g.fillStyle = '#b9c4e0'; g.globalAlpha = .45 * Math.min(1, q.arret / 40); g.fillRect(0, 0, L, H); g.globalAlpha = 1; }
}
