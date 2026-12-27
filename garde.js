// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// L'atelier : on essaie tout, on paie en étincelles, on garde trois tenues sous la main.
function garde({ $, S, sauver, note, hz, portrait, solde, gagne, compteurs, nouveautes, montrerEcran, succ }) {
  let rayon = 'c', essai = null, vise = null, t = 0, part = [], grain = 0, filtre = false; // essai : ce qu'on porte pour voir
  const possede = (g, k, c) => { const T = RAYONS.find(r => r[0] === g)[2]; return gagne(T[k], c, g + k); };
  const manque = x => x.cond[0] === 'page' ? CONDS.page(x.cond[1]) : `${CONDS[x.cond[0]](x.cond[1])}`;
  const complet = o => { const c = compteurs(); return RAYONS.every(([g]) => possede(g, o[g], c)); };
  function mettre(o) { S.tenue = { ...o }; TENUE = tenueSure(S.tenue); essai = null; vise = null; sauver(); note(hz(28), .3, 'triangle', .15); for (let i = 0; i < 14; i++) part.push({ x:(Math.random() - .5) * 60, y:-Math.random() * 70, vx:(Math.random() - .5) * 3, vy:-1 - Math.random() * 2, t:30, c:['#ffcc2e', '#fffaf0'][i % 2] }); if (RAYONS.every(([g]) => g === 'c' || g === 'f' || TENUE[g] !== DEFAUT[g])) succ('elegance'); }
  function porter(g, k) { mettre({ ...TENUE, [g]:k }); if (!$('robe').hidden) peindre(); }
  function choisir(g, k) {
    if (possede(g, k)) { vise = null; porter(g, k); return; }
    vise = [g, k]; essai = { ...TENUE, [g]:k }; note(hz(24), .2, 'sine', .1); fiche(); marquer();
  }
  function acheter() {
    if (!vise) return; const [g, k] = vise, x = RAYONS.find(r => r[0] === g)[2][k]; if (!x.prix || solde() < x.prix) return;
    S.ach[g + k] = x.prix; [12, 16, 19, 24, 28].forEach((n, i) => note(hz(n + 12), .5, 'triangle', .12, i * .06)); mettre({ ...TENUE, [g]:k }); peindre();
  }
  function fiche() { // ce qui est écrit sous la flamme
    const s = solde(); $('rSolde').textContent = s; const b = $('rAcheter'), n = $('rNomItem'), d = $('rDit');
    if (!vise) { n.textContent = ''; d.textContent = 'Touche une chose pour l’essayer, même si tu ne l’as pas encore.'; b.hidden = $('rLaisser').hidden = true; return; }
    const [g, k] = vise, x = RAYONS.find(r => r[0] === g)[2][k]; n.textContent = x.nom; n.style.color = RANGS[rangDe(x)][1]; $('rLaisser').hidden = false; b.hidden = !x.prix; b.disabled = s < x.prix;
    d.textContent = x.prix ? (s < x.prix ? `Il te manque ${x.prix - s} étincelle${x.prix - s > 1 ? 's' : ''}.` : x.dit || 'À toi pour quelques étincelles.') : 'À gagner : ' + manque(x) + '.'; b.textContent = `Prendre pour ${x.prix} ✦`;
  }
  const marquer = () => { for (const b of $('rGrille').children) { b.setAttribute('aria-pressed', TENUE[rayon] === b.dataset.k); b.classList.toggle('vise', !!vise && vise[0] === rayon && vise[1] === b.dataset.k); } };
  function peindre() {
    const c = compteurs(), T = RAYONS.find(r => r[0] === rayon)[2]; let n = 0, tot = 0; for (const [g, , R] of RAYONS) for (const k in R) { tot++; if (possede(g, k, c)) n++; }
    $('rTot').textContent = `${n} sur ${tot} dans ton armoire`; $('rJauge').style.width = n / tot * 100 + '%';
    $('rRayons').replaceChildren(...RAYONS.map(([g, nom, R]) => { const b = document.createElement('button'), s = document.createElement('small'); b.type = 'button'; b.textContent = nom; s.textContent = `${Object.keys(R).filter(k => possede(g, k, c)).length}/${Object.keys(R).length}`; b.append(s); b.setAttribute('aria-pressed', g === rayon); b.onclick = () => { rayon = g; peindre(); $('rGrille').scrollIntoView({ block:'nearest' }); }; return b; }));
    const l = Object.entries(T).filter(([k]) => !filtre || possede(rayon, k, c)).sort((a, b) => possede(rayon, b[0], c) - possede(rayon, a[0], c) || rangDe(a[1]) - rangDe(b[1]) || (a[1].prix || 0) - (b[1].prix || 0));
    $('rGrille').replaceChildren(...l.map(([k, x]) => {
      const ok = possede(rayon, k, c), b = document.createElement('button'), cv = document.createElement('canvas'), nm = document.createElement('b'), s = document.createElement('span'), r = rangDe(x); b.type = 'button'; b.dataset.k = k; b.className = ok ? 'ok' : 'pas'; b.style.setProperty('--rang', RANGS[r][1]);
      portrait(cv, { ...DEFAUT, ...(rayon === 'c' ? {} : { c:TENUE.c === 'sardine' ? 'braise' : TENUE.c, p:TENUE.p }), [rayon]:k, ...(rayon === 'c' && TENUE.p ? { p:TENUE.p } : {}), ...(rayon === 'e' ? { t:'rien' } : {}) }, .8);
      if (rayon === 'e' && x.p) { const z = cv.getContext('2d'); z.font = '400 15px "Abril Fatface","Segoe UI Symbol",serif'; z.textAlign = 'center'; z.strokeStyle = ENCRE; z.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = Math.PI * (.12 + i * .152), q = x.p[i % x.p.length]; z.fillStyle = q[1]; z.strokeText(q[0], Math.cos(a) * 34, -2 + Math.sin(a) * 9); z.fillText(q[0], Math.cos(a) * 34, -2 + Math.sin(a) * 9); } }
      nm.textContent = x.nom; s.textContent = ok ? RANGS[r][0] : x.prix ? `${x.prix} ✦` : manque(x) + (x.cond[0] === 'page' ? '' : ` (${Math.min(c[x.cond[0]], x.cond[1])})`); b.append(cv, nm, s); b.onclick = () => choisir(rayon, k); return b;
    }));
    marquer(); fiche(); tenues(); $('rPerso').hidden = !(rayon === 'c' && TENUE.c === 'perso'); if (!$('rPerso').hidden) [0, 1, 2].forEach(i => $('rP' + i).value = (TENUE.p || COULEURS.perso.c)[i]);
  }
  function tenues() {
    $('rTenues').replaceChildren(...[0, 1, 2].map(i => {
      const o = S.tenues[i], li = document.createElement('li'), cv = document.createElement('canvas'), m = document.createElement('button'), g = document.createElement('button'); m.type = g.type = 'button'; m.className = 'voir'; if (o) portrait(cv, tenueSure(o), .55); else { cv.width = 92; cv.height = 114; } m.append(cv); m.disabled = !o; m.setAttribute('aria-label', o ? `Porter la tenue ${i + 1}` : `Tenue ${i + 1}, vide`); m.onclick = () => { const v = tenueSure(o); if (complet(v)) { mettre(v); peindre(); } };
      g.textContent = 'Garder'; g.setAttribute('aria-label', `Garder la tenue actuelle en ${i + 1}`); g.onclick = () => { S.tenues[i] = { ...TENUE }; for (let q = 0; q < 3; q++) S.tenues[q] ??= null; sauver(); tenues(); note(hz(31), .3, 'triangle', .14); }; li.append(m, g); return li; }));
  }
  function hasardeux() { const c = compteurs(), o = { ...TENUE }; for (const [g, , T] of RAYONS) { const l = Object.keys(T).filter(k => possede(g, k, c) && !(g === 'c' && k === 'sardine')); o[g] = l[Math.floor(Math.random() * l.length)]; } mettre(o); peindre(); }
  for (const i of [0, 1, 2]) $('rP' + i).oninput = () => { S.tenue = { ...TENUE, p:[0, 1, 2].map(j => $('rP' + j).value) }; TENUE = tenueSure(S.tenue); sauver(); };
  $('rAcheter').onclick = acheter; $('rLaisser').onclick = () => { vise = essai = null; fiche(); marquer(); }; $('rHasard').onclick = hasardeux; $('rFiltre').onclick = () => { filtre = !filtre; $('rFiltre').setAttribute('aria-pressed', filtre); peindre(); };
  $('grandeBraise').onpointerdown = () => { if (t % 300 > 150) t += 300 - t % 300 + 96; else t += 96 - t % 300; };

  // la scène : la flamme marche, saute, s'arrête, recommence
  function image(dt) {
    t += dt * 60; const c = $('grandeBraise'), W = 340, Hh = 300, k = c.getContext('2d'), ten = essai ? tenueSure({ ...essai, p:essai.p }) : TENUE, m = t % 300, p = PALETTES.soir; if (c.width !== W * 2) { c.width = W * 2; c.height = Hh * 2; } k.setTransform(2, 0, 0, 2, 0, 0);
    const d = k.createLinearGradient(0, 0, 0, Hh); d.addColorStop(0, melange(p.ciel, p.mi, .4)); d.addColorStop(1, p.soleil); k.fillStyle = d; k.fillRect(0, 0, W, Hh); k.fillStyle = p.soleil; k.beginPath(); k.arc(W * .7, 105, 62, 0, 7); k.fill();
    const court = m > 60 && m < 230, av = court ? 1 : 0; grain += av * dt * 150; k.font = '400 150px "Abril Fatface",serif'; k.textAlign = 'center'; for (const [f, col, y] of [[.25, p.loin, 236], [.5, p.mi, 270]]) { k.fillStyle = col; for (let i = -1; i < 5; i++) { const x = i * 120 - (grain * f) % 120, n = Math.floor(grain * f / 120) + i; k.fillText(GLYPHES[((n * 5) % 14 + 14) % 14], x + 40, y); } }
    k.fillStyle = p.sol; k.fillRect(0, 238, W, 70); k.fillStyle = p.herbe; k.fillRect(0, 236, W, 7); for (let i = 0; i < 14; i++) { const x = ((i * 53 - grain) % 390 + 390) % 390 - 20; k.beginPath(); k.moveTo(x - 4, 238); k.quadraticCurveTo(x, 230, x + 5, 224 + i % 3 * 3); k.quadraticCurveTo(x + 4, 232, x + 5, 238); k.fill(); }
    let y = 0, vy = 0, tour = 0; const s1 = (m - 96) / 60, s2 = (m - 168) / 26; if (s1 > 0 && s1 < 1) { y = Math.sin(s1 * Math.PI) * 72; vy = -Math.cos(s1 * Math.PI) * 6; if (s1 > .35 && s1 < .75) tour = (s1 - .35) / .4 * Math.PI * 2; } const elan = s2 > 0 && s2 < 1, gerbe = (Math.abs(m - 118) < .8) || (Math.abs(m - 169) < .8), E = EFFETS[ten.e] || EFFETS.rien;
    if (gerbe) for (let i = 0; i < 9; i++) { const q = E.p ? E.p[i % E.p.length] : null; part.push({ x:0, y:-y - (elan ? 24 : 0), vx:elan ? -3 - Math.random() * 4 : (Math.random() - .5) * 5, vy:elan ? (Math.random() - .5) * 2 : 1 + Math.random() * 2, t:36, c:q ? q[1] : '#ffe26a', txt:q && q[0] }); }
    const T = TRAINEES[ten.t]; if (T && T.p && court && Math.floor(t / 7) !== Math.floor((t - dt * 60) / 7)) { const q = T.p[Math.floor(Math.random() * T.p.length)]; part.push({ x:-14, y:-y - 20 + Math.random() * 14, vx:-2.4, vy:-.4, t:40, c:q[1] === 'sol' ? ENCRE : q[1], txt:q[0] }); }
    k.save(); k.translate(W * .42, 240); k.scale(1.75, 1.75); k.fillStyle = ENCRE; k.globalAlpha = .28 - y * .002; k.beginPath(); k.ellipse(0, 0, 20 - y * .1, 4, 0, 0, 7); k.fill(); k.globalAlpha = 1; lueur(0, -22 - y, 74, lueurDe(ten), .5, k);
    if (ten.a !== 'rien') dessAmi(k, ten.a, -46 + Math.sin(t * .03) * 5, -58 - y * .5 + Math.sin(t * .06) * 5, t);
    k.save(); k.translate(0, -y); if (tour) { k.translate(0, -19); k.rotate(tour); k.translate(0, 19); } if (elan) k.scale(1.28, .76); else if (court && !y) k.scale(1, 1 + Math.abs(Math.sin(t * .24)) * .07); peindreBraise(k, { t, pen:court ? elan ? -13 : -8 : 0, dir:m > 250 ? -1 : 1, vy, vx:court ? 3.5 : 0 }, ten); k.restore();
    for (const q of part) { q.x += q.vx; q.y += q.vy; q.vy += .03; q.t--; k.globalAlpha = clamp(q.t / 16, 0, 1); k.fillStyle = q.c; if (q.txt) { k.font = '400 11px "Abril Fatface","Segoe UI Symbol",serif'; k.strokeStyle = ENCRE; k.lineWidth = 2; k.strokeText(q.txt, q.x, q.y); k.fillText(q.txt, q.x, q.y); } else { k.beginPath(); k.arc(q.x, q.y, 2, 0, 7); k.fill(); } } part = part.filter(q => q.t > 0).slice(-90); k.restore();
  }
  function ouvrir() { montrerEcran('robe'); essai = vise = null; nouveautes(); peindre(); $('robe').scrollTop = 0; }
  return { porter, ouvrir, image, acheter, choisir };
}
