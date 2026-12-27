// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Le chaudron : deux mots tombent dedans, un autre en sort. La flamme du joueur chauffe la marmite.
// o : ce que jeu.js prête ({ $, S, sauver, son, melodie, inventer, dessinDe, claude, jouer, gains, succes })
function chaudron(o) {
  const { $, S } = o, can = $('cCan'), k = can.getContext('2d'), LG = 360, HT = 330, R = 2, BX = 180, BY = 150; can.width = LG * R; can.height = HT * R;
  const NON = ['Ça fait des grumeaux.', 'Le chaudron a toussé. C’est non.', 'Rien. Même pas une odeur.', 'Ils refusent de se mélanger. Question de caractère.', 'Le chaudron réfléchit… et abandonne.', 'Résultat : de l’eau tiède et des regrets.', 'La recette existe peut-être. Pas dans ce monde.'];
  let pot = [], sortie = null, fumee = 0, t = 0, tourne = false, occupe = false, bulles = [], couleur = '#7a55c4', vise = null, filtre = '', iNon = 0, silhouette = null;
  const cases = new Map(), dedans = m => S.mel[m] || BASES.some(b => sansAccent(b) === m), nom = m => S.mel[m] || NOMS_MEL[m] || m;
  const spec = m => Object.hasOwn(MOTS, m) ? Promise.resolve({ ...MOTS[m], img:null, cle:m, nom:nom(m) }) : o.dessinDe(m, nom(m));
  const invente = c => S.inv[c] && S.inv[c].v === 2 ? S.inv[c] : null; // les inventions d'avant la version 2 étaient trop farfelues : on les redemande
  const trouves = () => TOUS_MEL.filter(m => S.mel[m]).length, dit = x => { $('cDit').textContent = x; };
  function compte() { const n = trouves(), plus = new Set(Object.keys(S.inv).filter(invente).map(c => S.inv[c].r).filter(r => S.mel[r] && !TOUS_MEL.includes(r))).size; $('cCompte').textContent = `${n} trouvaille${n > 1 ? 's' : ''} sur ${TOUS_MEL.length}` + (plus > 0 ? `, et ${plus} inventée${plus > 1 ? 's' : ''} par Claude.` : '.'); $('cJauge').style.width = 100 * n / TOUS_MEL.length + '%'; }
  function etiquette() { $('cPot').textContent = pot.length ? `${nom(pot[0].m)} + ${pot[1] ? nom(pot[1].m) : '…'}` : 'Choisis deux choses.'; $('cVider').disabled = !pot.length || occupe; for (const [m, b] of cases) b.classList.toggle('pris', pot.some(p => p.m === m)); }
  // vider l'étagère : on demande toujours confirmation, et les tenues déjà gagnées restent
  function demander(v) { const n = Object.keys(S.mel).length; $('cSur').hidden = !v; $('cZero').hidden = v || !n; if (v) { $('cSurTxt').textContent = `Vider l’étagère et revenir aux quatre éléments ? ${n > 1 ? `Tes ${n} trouvailles seront perdues` : 'Ta trouvaille sera perdue'}. Tes pages et tes tenues ne bougent pas.`; $('cNon').focus({ preventScroll:true }); $('cReset').scrollIntoView({ block:'end' }); } }
  function remettreAZero() {
    if (occupe) return; S.melMax = Math.max(S.melMax || 0, Object.keys(S.mel).length); S.mel = {}; S.inv = {}; S.melZero = Date.now(); o.sauver();
    pot = []; sortie = silhouette = vise = null; $('cJouer').hidden = $('cGain').hidden = true; filtre = $('cCherche').value = ''; etagere(); compte(); etiquette(); demander(false); dit('Étagère vide. Quatre éléments, et tout le reste à refaire.'); $('cCherche').focus({ preventScroll:true }); $('cCherche').blur();
  }
  function casier(m) {
    const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'), s = document.createElement('span'); s.textContent = nom(m); b.append(c, s); li.append(b); b.onclick = () => ajouter(m); cases.set(m, b); b.dataset.m = m;
    voir.observe(b); return li;
  }
  // on ne dessine que ce qui passe à l'écran
  const voir = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { voir.unobserve(e.target); spec(e.target.dataset.m).then(s => { if (!s) return; const im = sprite(s), c = e.target.querySelector('canvas'), z = Math.min(1, 128 / im.width, 100 / im.height); c.width = Math.max(1, im.width * z); c.height = Math.max(1, im.height * z); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); }).catch(() => {}); } }, { rootMargin:'200px' });
  function etagere() { cases.clear(); $('cListe').replaceChildren(...[...Object.keys(S.mel).reverse().filter(m => !BASES.some(b => sansAccent(b) === m)), ...BASES.map(b => sansAccent(b))].map(casier)); chercher(); }
  function chercher() { const f = sansAccent(filtre); let n = 0; for (const [m, b] of cases) { const v = !f || m.includes(f); b.parentNode.hidden = !v; n += v; } $('cRien').hidden = n > 0; }
  function ajouter(m) {
    o.audio(); if (occupe) return; if (sortie) { sortie = null; $('cJouer').hidden = true; } silhouette = null; if (pot.length === 0) dit('');
    const p = { m, x:BX + (pot.length ? 46 : -46), y:-40, v:0, im:null, a:Math.random() - .5, dans:0 }; pot.push(p); spec(m).then(s => p.im = s && sprite(s)).catch(() => {}); etiquette(); reveiller();
    if (pot.length === 2) { occupe = true; etiquette(); setTimeout(melanger, DOUX ? 250 : 900); }
  }
  async function melanger() {
    const a = pot[0].m, b = pot[1].m, c = [a, b].sort().join('+'); let r = Object.hasOwn(MEL, c) ? { r:MEL[c].r, dit:MEL[c].dit } : invente(c);
    if (!r && o.claude()) { dit('Claude goûte le mélange…'); try { r = await o.imaginer(nom(a), nom(b)); if (r) { r.v = 2; S.inv[c] = r; const q = Object.keys(S.inv); if (q.length > 400) delete S.inv[q[0]]; } } catch { r = null; } }
    if (!r) { fumee = 60; o.son('non'); dit(NON[iNon++ % NON.length]); return fin(); }
    const neuf = !dedans(r.r); if (neuf) S.mel[r.r] = String(r.n || NOMS_MEL[r.r] || r.r).slice(0, 40); let s = null; try { s = await spec(r.r); } catch {}
    sortie = { m:r.r, im:s && sprite(s), s, t:0, neuf }; for (let i = 0; i < 26; i++) bulles.push({ x:BX + (Math.random() - .5) * 170, y:BY, vx:(Math.random() - .5) * 5, vy:-3 - Math.random() * 5, r:3 + Math.random() * 7, t:40 + Math.random() * 30, c:['#ffcc2e', '#fffaf0', couleur][i % 3] });
    o.son('magie'); o.melodie(nom(r.r)); $('cJouer').hidden = !s; const N = nom(r.r); dit((neuf ? `Nouveau : ${N}. ` : `${N[0].toUpperCase() + N.slice(1)}, encore. `) + (r.dit || (s && s.dit) || ''));
    if (neuf) {
      if (cases.size) { $('cListe').prepend(casier(r.r)); chercher(); cases.get(r.r).classList.add('neuf'); }
      const g = [trouves() >= 10 && o.succes('chaudron'), trouves() >= TOUS_MEL.length && o.succes('alchimie')].filter(Boolean).map(x => `Découverte : ${x}.`).concat(o.gains().map(x => `Dans la garde-robe : ${x}.`)); $('cGain').textContent = g.join(' '); $('cGain').hidden = !g.length;
    }
    o.sauver(); compte(); demander(false); fin();
  }
  function fin() { setTimeout(() => { pot = []; occupe = false; etiquette(); }, DOUX ? 100 : 350); }
  function indice() { // une recette dont on possède déjà les deux ingrédients
    if (occupe) return; const l = Object.entries(MEL).filter(([c, x]) => !dedans(x.r) && c.split('+').every(dedans)); if (!l.length) { dit(trouves() >= TOUS_MEL.length ? 'Tu as tout trouvé. Le chaudron s’incline.' : 'Plus aucune piste ici.'); return; }
    if (!vise || dedans(MEL[vise].r) || !vise.split('+').every(dedans)) vise = l[Math.floor(Math.random() * l.length)][0]; else { const a = l.filter(x => x[0] !== vise); if (a.length && silhouette) vise = a[Math.floor(Math.random() * a.length)][0]; }
    const x = MEL[vise], [a, b] = vise.split('+'); pot = []; sortie = null; $('cJouer').hidden = true; etiquette(); dit(a === b ? `Deux fois la même chose, et tu obtiens ceci. Un mot de ${x.r.length} lettres.` : `Avec « ${nom(Math.random() < .5 ? a : b)} » et autre chose, tu obtiens ceci.`);
    spec(x.r).then(s => { silhouette = sprite(s); reveiller(); });
  }
  function objet(im, x, y, z, a = 0) { if (!im) return; const e = Math.min(z / im.width, z / im.height, 1); k.save(); k.translate(x, y); k.rotate(a); k.drawImage(im, -im.width * e / 2, -im.height * e / 2, im.width * e, im.height * e); k.restore(); }
  function dessiner() {
    t++; k.setTransform(R, 0, 0, R, 0, 0); k.clearRect(0, 0, LG, HT); k.lineJoin = k.lineCap = 'round'; const chauffe = occupe ? 1 : 0, tr = chauffe && !DOUX ? Math.sin(t * 1.1) * 2.2 : 0; k.save(); k.translate(tr, 0);
    // la flamme, en dessous
    k.save(); k.translate(BX, 326); k.scale(1.05, 1.05); peindreBraise(k, { t, pen:0, dir:Math.sin(t * .01) > 0 ? 1 : -1, cl:undefined }, { ...TENUE, h:'rien' }); k.restore();
    k.strokeStyle = ENCRE; k.fillStyle = '#4b4458'; k.lineWidth = 4; for (const s of [-1, 1]) { k.beginPath(); k.moveTo(BX + s * 74, 248); k.lineTo(BX + s * 104, 326); k.lineTo(BX + s * 88, 326); k.lineTo(BX + s * 50, 262); k.closePath(); k.fill(); k.stroke(); }
    // le fond de la gueule, puis ce qui flotte, puis la panse
    k.fillStyle = '#2a2436'; k.beginPath(); k.ellipse(BX, BY, 118, 27, 0, 0, 7); k.fill(); k.stroke();
    k.fillStyle = couleur; k.beginPath(); k.ellipse(BX, BY + 5, 106, 19, 0, 0, 7); k.fill(); k.fillStyle = '#ffffff40'; for (let i = 0; i < 4; i++) { const q = (t * .008 + i * .27) % 1; k.globalAlpha = 1 - q; k.beginPath(); k.ellipse(BX - 70 + i * 46, BY + 4 + (i % 2) * 6, 4 + q * 14, 2 + q * 4, 0, 0, 7); k.fill(); } k.globalAlpha = 1;
    k.save(); k.beginPath(); k.rect(0, -200, LG, BY + 206); k.ellipse(BX, BY + 6, 112, 24, 0, 0, Math.PI); k.clip();
    for (const p of pot) { if (!p.dans) { p.v += DOUX ? 9 : .9; p.y += p.v; if (p.y > BY - 4) { p.y = BY - 4; p.dans = 1; o.son('goutte'); for (let i = 0; i < 12; i++) bulles.push({ x:p.x, y:BY, vx:(Math.random() - .5) * 5, vy:-2 - Math.random() * 4, r:2 + Math.random() * 5, t:30, c:couleur }); } } else p.dans++; const c = chauffe && p.dans > 18 ? Math.min(1, (p.dans - 18) / 26) : 0; k.globalAlpha = 1 - c; objet(p.im, p.x + (BX - p.x) * c, p.y + Math.sin(t * .07 + p.x) * 3 + c * 34, 78 * (1 - c * .5), p.a + Math.sin(t * .05) * .1 + c * 4); k.globalAlpha = 1; }
    k.restore();
    k.fillStyle = '#4b4458'; k.beginPath(); k.moveTo(BX - 118, BY); k.bezierCurveTo(BX - 150, BY + 122, BX - 76, BY + 134, BX, BY + 134); k.bezierCurveTo(BX + 76, BY + 134, BX + 150, BY + 122, BX + 118, BY); k.bezierCurveTo(BX + 98, BY + 36, BX - 98, BY + 36, BX - 118, BY); k.closePath(); k.fill();
    k.save(); k.clip(); k.globalAlpha = .4; k.fillStyle = motifTrame(k); k.fillRect(BX + 24, BY, 140, 150); k.globalAlpha = 1; k.strokeStyle = '#8d82a3'; k.lineWidth = 7; k.beginPath(); k.moveTo(BX - 108, BY + 42); k.quadraticCurveTo(BX - 112, BY + 86, BX - 76, BY + 112); k.stroke(); k.restore(); k.strokeStyle = ENCRE; k.lineWidth = 4; k.stroke();
    k.font = '400 50px "Abril Fatface",Georgia,serif'; k.textAlign = 'center'; k.fillStyle = '#ffcc2e'; k.fillText('&', BX, BY + 102);
    k.lineWidth = 14; k.strokeStyle = ENCRE; k.beginPath(); k.ellipse(BX, BY, 120, 28, 0, 0, Math.PI); k.stroke(); k.lineWidth = 7; k.strokeStyle = '#6d6480'; k.stroke(); k.restore();
    // la vapeur est faite de lettres
    if (t % (chauffe ? 4 : 22) === 0 && !DOUX) bulles.push({ x:BX + (Math.random() - .5) * 180, y:BY - 4, vx:(Math.random() - .5) * .8, vy:-1 - Math.random() * 1.2, r:15 + Math.random() * 15, t:70, l:'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)], c:'#fffaf0' });
    if (fumee > 0) { fumee--; if (fumee % 2 === 0) bulles.push({ x:BX + (Math.random() - .5) * 120, y:BY, vx:(Math.random() - .5) * 2, vy:-2 - Math.random() * 2, r:10 + Math.random() * 20, t:46, c:'#8d82a3' }); }
    for (let i = bulles.length; i--;) { const b = bulles[i]; b.x += b.vx; b.y += b.vy; if (!b.l && b.c !== '#8d82a3') b.vy += .22; if (--b.t <= 0) { bulles.splice(i, 1); continue; } k.globalAlpha = Math.min(b.l ? .6 : 1, b.t / 30); k.fillStyle = b.c; if (b.l) { k.font = `400 ${b.r}px "Abril Fatface",serif`; k.fillText(b.l, b.x, b.y); } else { k.beginPath(); k.arc(b.x, b.y, b.r, 0, 7); k.fill(); } } k.globalAlpha = 1;
    if (silhouette) { k.save(); k.filter = 'brightness(0) invert(1) opacity(.85)'; objet(silhouette, BX, 68, 128); k.restore(); k.font = '400 44px "Abril Fatface",serif'; k.fillStyle = '#16352f'; k.fillText('?', BX, 84); }
    if (sortie) { const s = sortie; s.t++; const q = DOUX ? 1 : Math.min(1, s.t / 26), e = q < 1 ? 1 - (1 - q) ** 3 : 1, y = BY - e * 80 + Math.sin(t * .05) * 4; if (s.neuf) { k.save(); k.translate(BX, y); k.rotate(DOUX ? 0 : t * .006); k.fillStyle = '#ffcc2e'; k.globalAlpha = .9 * q; k.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, r = i % 2 ? 48 : 66; k.lineTo(Math.cos(a) * r, Math.sin(a) * r); } k.fill(); k.restore(); } objet(s.im, BX, y, 40 + 66 * e, DOUX ? 0 : Math.sin(s.t * .3) * .3 * Math.max(0, 1 - s.t / 40)); }
  }
  function boucle() { if ($('chaudron').hidden) { tourne = false; return; } requestAnimationFrame(boucle); dessiner(); }
  function reveiller() { if (!tourne) { tourne = true; requestAnimationFrame(boucle); } }
  $('cZero').onclick = () => { if (!occupe) demander(true); }; $('cNon').onclick = () => demander(false); $('cOui').onclick = remettreAZero;
  $('cIndice').onclick = indice; $('cVider').onclick = () => { if (!occupe) { pot = []; etiquette(); dit(''); } }; $('cCherche').oninput = e => { filtre = e.target.value; chercher(); };
  $('cJouer').onclick = () => sortie && sortie.s && o.jouer({ ...sortie.s, cle:sortie.m, nom:nom(sortie.m) });
  return { ouvrir() { pot = []; sortie = silhouette = null; occupe = false; $('cJouer').hidden = $('cGain').hidden = true; filtre = $('cCherche').value = ''; dit(trouves() ? '' : 'Quatre éléments pour commencer. Tout le reste du monde est dedans.'); etagere(); compte(); etiquette(); demander(false); reveiller(); }, trouves, ajouter };
}
