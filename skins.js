// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// La garde-robe de Braise. Tout se gagne en jouant : par un exploit, ou contre des étincelles ramassées dans les pages.
// cond : [compteur, nombre], voir compteurs() dans jeu.js ; prix : en étincelles ; rang : 0 commun, 1 rare, 2 épique, 3 légendaire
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
  corail:{ nom:'Corail', c:['#e2553f','#ff9478','#ffe3d2'], prix:40 }, menthe:{ nom:'Menthe', c:['#1f9c86','#6fe0c2','#e6fff5'], prix:40 }, lavande:{ nom:'Lavande', c:['#7a68c9','#b9a9f5','#f3eeff'], prix:40 }, citron:{ nom:'Citron', c:['#c9a800','#fbe94a','#fffde0'], prix:40 },
  cerisier:{ nom:'Cerisier', c:['#b23a63','#ffb3cc','#ffffff'], prix:60 }, jade:{ nom:'Jade', c:['#0f5e4b','#2fb58a','#c7ffe6'], prix:100, rang:1 }, rubis:{ nom:'Rubis', c:['#6d0f2a','#d8264c','#ffc2cd'], prix:100, rang:1 }, neon:{ nom:'Néon', c:['#d619c3','#19e0ff','#f6ffd0'], prix:120, rang:1 },
  rayee:{ nom:'Rayée', c:['#c9301f','#fffaf0','#ffe9d8'], motif:'rayures', prix:120, rang:1 }, pois:{ nom:'À pois', c:['#2f6fd0','#8adcec','#fffaf0'], motif:'pois', prix:120, rang:1 },
  ocean:{ nom:'Océan', c:['#123f8f','#2f9fd0','#c9f6ff'], anim:t => [`hsl(${212 + Math.sin(t * .02) * 14} 78% 32%)`, `hsl(${196 + Math.sin(t * .02 + 1) * 14} 70% 52%)`, '#d8fbff'], prix:220, rang:2 },
  aurore:{ nom:'Aurore', c:['#2a7d8f','#7be0a8','#f0ffe0'], anim:t => [`hsl(${230 + Math.sin(t * .015) * 60} 60% 42%)`, `hsl(${160 + Math.sin(t * .015) * 60} 70% 62%)`, `hsl(${120 + Math.sin(t * .015) * 60} 90% 90%)`], prix:260, rang:2 },
  galaxie:{ nom:'Galaxie', c:['#1a1040','#4a2a8f','#ff9ee0'], motif:'etoiles', prix:450, rang:3 }, cime:{ nom:'Feu des cimes', c:['#b3261a','#ffd23f','#ffffff'], motif:'etoiles', cond:['enl',42], rang:3 },
  tour:{ nom:'Encre vive', c:['#24114f','#7a4fe0','#c9f6ff'], anim:t => ['#24114f', `hsl(${262 + Math.sin(t * .05) * 22} 72% 60%)`, '#d9f6ff'], cond:['tour',200], rang:2 },
  perso:{ nom:'Ma couleur', c:['#f0432a','#ff9a2b','#ffe26a'], prix:150, rang:1 },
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
  melon:{ nom:'Chapeau melon', w:1.7, h:1, y:-31, src:'c 3,7.5 3,2 8.5,0 14,2 14,7.5 #3a3046;c 0,8 3,7 14,7 17,8 14,9.6 3,9.6 #3a3046;-p 3,5.6 14,5.6 14,7.3 3,7.3 #c98a2e', prix:40 },
  beret:{ nom:'Béret', w:1.9, h:.8, y:-33, src:'c 1,5 2,1.5 9,0.8 17,2 18.5,5 10,7.5 #c9301f;-r 8.8 0 1.2 1.6 #7a1f2e;-k 3,4 8,2.4 14,2.8 .7 #ff8a7a', prix:40 },
  paille:{ nom:'Chapeau de paille', w:2.4, h:.9, y:-31, src:'c 6,6 7,1.5 12,0 17,1.5 18,6 #f0c96a;-p 6.4,4.2 17.6,4.2 18,6.2 6,6.2 r;c 0,7 6,5.6 12,6 18,5.6 24,7 18,8.6 6,8.6 #f0c96a', prix:60 },
  noeud:{ nom:'Nœud papillon', w:1.5, h:.9, y:-34, src:'=c 7.5,4.5 3,0.5 0.5,1 0.5,8 3,8.5 p;=c 7.5,4.5 12,0.5 14.5,1 14.5,8 12,8.5 p;o 7.5 4.5 1.9 2.1 r', prix:60 },
  fleur:{ nom:'Marguerite', w:1.3, h:1.3, y:-32, src:'=o 6.5 2.8 2.3 2.8 w;=o 6.5 10.2 2.3 2.8 w;=o 2.8 6.5 2.8 2.3 w;=o 10.2 6.5 2.8 2.3 w;o 6.5 6.5 2.3 2.3 j', prix:60 },
  toque:{ nom:'Toque de chef', w:1.6, h:1.4, y:-30, src:'c 2,9 0,5 3,1 6,1.5 8,0.3 10,1.5 13,1 16,5 14,9 w;r 3 9 10 4.5 w;-r 3 11.8 10 1.2 #cfc4dc', prix:90, rang:1 },
  pirate:{ nom:'Tricorne', w:2.2, h:1.2, y:-29, src:'c 0,9 3,3 8,0.5 14,0.5 19,3 22,9 16,10.5 11,9.5 6,10.5 #2a2033;-k 1.5,8.6 11,8 20.5,8.6 .8 j;* 11 4.4 2 w;* 10.2 4.2 .5 n;* 11.8 4.2 .5 n', prix:120, rang:1 },
  noel:{ nom:'Bonnet rouge', w:1.9, h:1.5, y:-28, src:'c 2,12 3,6 8,1.5 15,2 18,8 16,8.5 13,5.5 14,12 r;* 17 9.5 2 w;=r 1 11 14 3.2 w', prix:100, rang:1 },
  cerf:{ nom:'Bois de renne', w:2.4, h:1.3, y:-30, src:'-k 9,12.5 7,7.5 3,6 1.5,1.5 1.3 #a8602a;-k 6.2,7 6.5,4 5.5,1.5 1.1 #a8602a;-k 15,12.5 17,7.5 21,6 22.5,1.5 1.3 #a8602a;-k 17.8,7 17.5,4 18.5,1.5 1.1 #a8602a;c 8,12.6 9,11 15,11 16,12.6 #a8602a', prix:120, rang:1 },
  ecouteurs:{ nom:'Casque audio', w:2.3, h:2, y:-12, src:'=k 3,12 3.5,4 11.5,1 19.5,4 20,12 1.7 #2a2033;=o 3 14 2.4 4 u;=o 20 14 2.4 4 u', prix:140, rang:1 },
  sombrero:{ nom:'Sombrero', w:2.8, h:1.1, y:-30, src:'c 9,7 10,1.5 14,0 18,1.5 19,7 #e9a13c;c 0,5 4,8 14,7 24,8 28,5 25,10 14,11 3,10 #e9a13c;-k 3,8.6 14,9.4 25,8.6 .9 r', prix:140, rang:1 },
  gateau:{ nom:'Gâteau d’anniversaire', w:1.6, h:1.6, y:-30, src:'=r 7.3 3.5 1.5 5 u;=o 8 2 1.1 1.7 o;r 1 8.4 14 7 #ffb9da;c 1,8 15,8 15,10.5 12.5,12.3 10.5,10.7 8,12.7 5.5,10.7 3.5,12.3 1,10.5 w', prix:220, rang:2 },
  ampoule:{ nom:'Idée lumineuse', w:1.1, h:1.5, y:-52, src:'o 5.5 5.2 5 5.1 j;r 3.3 10 4.4 4 g;-l 3.3,12 7.7,12 .5 G;-k 3.6,8 4.4,5 5.5,7 6.6,5 7.4,8 .6 o', prix:240, rang:2 },
  cristal:{ nom:'Couronne de givre', w:1.6, h:1.2, y:-30, src:'=p 1,11 2,2.5 4.8,7 8,0 11.2,7 14,2.5 15,11 #b5ecf7;-p 8,1.5 9.5,8 8,10.5 6.5,8 w', prix:320, rang:2 },
  alpiniste:{ nom:'Casque de grimpe', w:1.7, h:1, y:-30, src:'c 1,8.5 2,2.5 8.5,0.3 15,2.5 16,8.5 o;-k 8.5,0.8 8.5,8 1 r;-r 1 7.6 15 1.6 #2a2033;o 13 5 1.9 1.9 j', cond:['page',51] },
  sommet:{ nom:'Drapeau du sommet', w:1.2, h:1.8, y:-30, src:'r 2 0 1 18 B;c 3,1 7,0.3 12,2 12,7.5 7,6 3,7.5 r;* 7.3 4 1.2 w', cond:['page',54], rang:1 },
  scie:{ nom:'Note de bas de page', w:1.6, h:1.6, y:-46, src:'p 8,0 9.6,5 14.9,4 11.2,8 14.9,12 9.6,11 8,16 6.4,11 1.1,12 4.8,8 1.1,4 6.4,5 r;* 8 8 1.8 w', cond:['page',58], rang:1 },
  soleil:{ nom:'Le premier mot', w:2, h:1.4, y:-30, src:'=p 0,13 2.5,8 0,4 5,5 5.5,0.5 10,4 14.5,0.5 15,5 20,4 17.5,8 20,13 j;c 3.5,13.5 4,8 10,5.5 16,8 16.5,13.5 #ff9a2b;-c 6,13.5 7,10 10,8.6 13,10 14,13.5 #fff1a8', cond:['page',61], rang:3 },
  aureole:{ nom:'Auréole', w:1.7, h:.6, y:-54, src:'o 8.5 3 8 2.6 j;-o 8.5 3 5.5 1.3 #fff6cf', cond:['succ',15] }
};
const TRAINEES = {
  rien:{ nom:'Aucune' },
  etincelles:{ nom:'Étincelles', p:[['✦','#ffcc2e'],['✦','#fffaf0']], cond:['ors',3] }, virgules:{ nom:'Virgules', p:[[',','sol'],[';','sol']], cond:['jours',3] }, bulles:{ nom:'Bulles', p:[['o','#ffffff']], cond:['page',14] },
  alphabet:{ nom:'Alphabet', p:[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(k => [k,'#fffaf0']), cond:['lettres',8] }, coeurs:{ nom:'Cœurs', p:[['♥','#ff5d6e']], cond:['histoires',7] }, etoiles:{ nom:'Étoiles', p:[['★','#ffcc2e'],['★','#ff8fb0']], cond:['sansfin',10] },
  notes:{ nom:'Notes', p:[['♪','#fffaf0'],['♫','#ffcc2e']], cond:['sorts',8] }, flocons:{ nom:'Flocons', p:[['*','#fffaf0'],['*','#b5ecf7']], cond:['sorts',14] },
  chiffres:{ nom:'Chiffres', p:[...'0123456789'].map(k => [k,'#8adcec']), prix:80 }, confettis:{ nom:'Confettis', p:[['■','#e8402f'],['■','#ffcc2e'],['■','#43a85f'],['■','#2f6fd0'],['■','#ff8fb0']], prix:140, rang:1 }, points:{ nom:'Suspense', p:[['…','#fffaf0'],['?','#ffcc2e'],['!','#e8402f']], prix:80 }, ampersand:{ nom:'Esperluettes', p:[['&','#ff8fb0'],['&','#ffcc2e'],['&','#8adcec']], prix:180, rang:1 }
};
// les gerbes du saut, de l'élan et du piqué
const EFFETS = {
  rien:{ nom:'Étincelles' }, bulles:{ nom:'Bulles', p:[['o','#ffffff'],['o','#8adcec']], prix:60 }, encre:{ nom:'Encre', p:[['●','#2b3f8f'],['●','#5b3fa0']], prix:60 }, lettres:{ nom:'Lettres', p:[...'SOITBRAISE'].map(k => [k,'#fffaf0']), prix:90 },
  coeurs:{ nom:'Cœurs', p:[['♥','#ff5d6e'],['♥','#ffb9da']], prix:120, rang:1 }, musique:{ nom:'Musique', p:[['♪','#ffcc2e'],['♫','#fffaf0']], prix:120, rang:1 }, neige:{ nom:'Neige', p:[['*','#ffffff'],['*','#b5ecf7']], prix:120, rang:1 }, fete:{ nom:'Fête', p:[['■','#e8402f'],['■','#ffcc2e'],['■','#43a85f'],['■','#ff8fb0']], prix:200, rang:2 }, etoiles:{ nom:'Nova', p:[['★','#ffcc2e'],['★','#fffaf0'],['✦','#8adcec']], cond:['tour',100], rang:2 }
};
const FORMES = {
  flamme:{ nom:'Flamme' }, bougie:{ nom:'Bougie', prix:120, rang:1 }, allumette:{ nom:'Allumette', prix:120, rang:1 }, comete:{ nom:'Comète', prix:220, rang:2 }, chat:{ nom:'Chat-flamme', prix:260, rang:2 }, fantome:{ nom:'Revenant', prix:200, rang:2 },
  etoile:{ nom:'Étoile', cond:['enl',15], rang:2 }, pixel:{ nom:'Huit bits', prix:300, rang:2 }, lanterne:{ nom:'Lanterne', cond:['page',55], rang:2 }, citrouille:{ nom:'Citrouille', prix:450, rang:3 }, dragon:{ nom:'Dragonneau', cond:['tour',350], rang:3 }
};
const YEUX = {
  normal:{ nom:'De tous les jours' }, malin:{ nom:'Malicieux', prix:30 }, endormi:{ nom:'Mal réveillé', prix:30 }, manga:{ nom:'Grands yeux', prix:60 }, colere:{ nom:'Concentré', prix:30 }, cyclope:{ nom:'Cyclope', prix:80 }, rondes:{ nom:'Lunettes rondes', prix:90, rang:1 }, soleil:{ nom:'Lunettes de soleil', prix:140, rang:1 }, pirate:{ nom:'Cache-œil', prix:100, rang:1 }, ninja:{ nom:'Bandeau', prix:120, rang:1 }, monocle:{ nom:'Monocle', prix:160, rang:1 }, etoiles:{ nom:'Des étoiles', prix:200, rang:2 }, coeurs:{ nom:'Amoureux', cond:['histoires',4], rang:1 }, vide:{ nom:'Regard blanc', prix:260, rang:2 }
};
const DOS = {
  rien:{ nom:'Rien' }, echarpe:{ nom:'Écharpe', prix:80 }, bleue:{ nom:'Écharpe bleue', prix:80 }, cape:{ nom:'Cape rouge', prix:160, rang:1 }, nuit:{ nom:'Cape de nuit', prix:300, rang:2 }, sac:{ nom:'Sac d’explorateur', cond:['page',48], rang:0 }, papillon:{ nom:'Ailes de papillon', prix:280, rang:2 }, chauve:{ nom:'Ailes de chauve-souris', prix:240, rang:2 }, ange:{ nom:'Ailes de plume', cond:['enl',30], rang:3 }, fusee:{ nom:'Fusée dorsale', cond:['page',57], rang:2 }, crayon:{ nom:'Crayon géant', prix:180, rang:1 }
};
// les compagnons sortent du dictionnaire ; e : leur échelle
const AMIS = {
  rien:{ nom:'Personne' }, luciole:{ nom:'Luciole', dit:'Elle tire vers les enluminures cachées.', prix:150, rang:1 }, papillon:{ nom:'Papillon', m:'papillon', e:.34, prix:80 }, abeille:{ nom:'Abeille', m:'abeille', e:.36, prix:80 }, poussin:{ nom:'Poussin', m:'poussin', e:.36, prix:120, rang:1 }, escargot:{ nom:'Escargot', m:'escargot', e:.38, prix:60 }, grenouille:{ nom:'Grenouille', m:'grenouille', e:.34, prix:100 }, chat:{ nom:'Chat', m:'chat', e:.36, cond:['page',6] }, hibou:{ nom:'Hibou', m:'hibou', e:.34, cond:['mots',80], rang:1 }, livre:{ nom:'Livre volant', m:'livre', e:.44, cond:['mots',150], rang:2 }, meduse:{ nom:'Méduse', m:'meduse', e:.32, prix:180, rang:1 }, fantome:{ nom:'Petit fantôme', m:'fantome', e:.3, prix:200, rang:2 }, robot:{ nom:'Mini-robot', m:'robot', e:.3, prix:220, rang:2 }, licorne:{ nom:'Licorne', m:'licorne', e:.26, prix:400, rang:3 }, dragon:{ nom:'Dragon de poche', m:'dragon', e:.2, prix:500, rang:3 }
};
const RAYONS = [['c','Couleurs',COULEURS],['f','Formes',FORMES],['y','Regards',YEUX],['h','Chapeaux',CHAPEAUX],['d','Dos',DOS],['t','Traînées',TRAINEES],['e','Gerbes',EFFETS],['a','Compagnons',AMIS]];
const RANGS = [['Commun','#b9a6c1'],['Rare','#57b0f5'],['Épique','#c07bff'],['Légendaire','#ffc42e']];
const DEFAUT = { c:'braise', h:'rien', t:'rien', f:'flamme', y:'normal', d:'rien', e:'rien', a:'rien' };
const rangDe = x => x.rang ?? (x.cond ? (x.cond[1] >= 15 && x.cond[0] !== 'page' ? 1 : 0) : 0);
// une tenue lue dans une sauvegarde : tout ce qui n'existe pas redevient la tenue de départ
const tenueSure = o => { const r = { ...DEFAUT }; for (const [g, , T] of RAYONS) if (o && Object.hasOwn(T, o[g] ?? '')) r[g] = o[g]; if (Array.isArray(o?.p) && o.p.length === 3 && o.p.every(k => /^#[0-9a-f]{6}$/i.test(k))) r.p = o.p; return r; };
const CONDS = { enl:n => `${n} enluminures`, tour:n => `${n} mètres dans la tour`, mel:n => `${n} trouvailles au chaudron`, sorts:n => `${n} mots magiques`, gouttes:n => `${n} gouttes`, succ:n => `${n} découvertes`, ors:n => `${n} médailles d’or`, lettres:n => `${n} lettres perdues`, jours:n => n > 1 ? `${n} pages du jour` : 'Une page du jour', arene:n => `${n} vagues dans l’arène`, mots:n => `${n} mots dans la collection`, page:n => `Réussir la page ${n + 1}`, sansfin:n => `${n} pages en mode Sans fin`, histoires:n => `Aider les ${n} personnages`, boutsardine:() => 'Un secret : écris le nom d’un streamer bien conservé' };
for (const k in CHAPEAUX) { const c = CHAPEAUX[k]; if (c.src) c.spec = { nom:c.nom, w:c.w, h:c.h, mat:'tissu', pouv:[], tags:['vivant'], dessin:tracer(c.w, c.h, c.src) }; }
const POISSON = Object.fromEntries(Object.entries({
  baton:[.8, 2.7, '=k 4.2,26.5 3.7,17 4,8.5 1.5 #8a4a22;=c 1.8,9 4,7.6 6.2,9 5,11.3 3.2,11.3 #6b3a1c;c 0.4,4 2,1 5.5,1 7.5,4 5.5,7.3 2,7.3 #3f8df0;-c 1.8,3.5 3,2 4.8,2.2 4.6,4 2.8,4.8 #c9f1ff;-o 5.6 5.6 .5 .5 w'],
  corps:[1.7, 1.7, '=c 5,8.5 8,8.5 7.5,13 6,16.4 2,16.8 0,16.2 0,16.2 2.5,13 3.5,10 #6b3a1c;c 5,14 8,14.5 7.5,16.9 4,16.8 #2f6f96;c 8.5,14.5 11,13.8 13.5,16.7 9.5,17 #2f6f96;c 5.5,9 11,8.5 12.2,12 11,15 7.5,15.7 5.5,13 #4a94bb;-c 8.5,10.5 11.3,10.5 11.6,12.5 10.5,14.7 8.6,14.5 #86c8e0;c 3.6,5.5 6,2.5 10.5,2 14,4 16.5,6.4 15,8.5 11.5,9.9 7,9.9 4.2,8.3 #5fb4d8;-c 8,8.7 12,7.7 16.2,6.9 15,8.5 11.5,9.7 8.5,9.7 #a9dcec;-k 16.2,6.6 14,6.9 12.9,8 .6 #1d4a6b;-k 6.2,4 5.3,6.2 6.3,8.4 .6 #2f6f96;c 4.5,8.8 8.5,10.2 12.8,9.2 12.5,10.8 8.5,11.9 4.6,11 #a8602a;c 4.6,10 7,11 6.6,14 4.8,16.6 0.6,16.6 3,13.5 #a8602a;-k 5.2,11.5 4.8,14 3,16.2 .5 #6b3a1c;* 10.5 10.6 .9 j;c 10.5,11 13.5,11 15.5,12.2 14.5,14 12,13.7 10.3,12.7 #5a35a0'],
  chapeau:[1.7, 1.15, 'c 4,9.5 4.5,6 2.5,4.5 1,6 0.2,8 0.2,8 0.5,3.5 3.5,1 7.5,0.5 10.5,3 13,8.5 8.5,9.6 #4a2a86;c 0.5,9.8 4.5,8.6 9,8.3 13.5,7.8 17,9.6 15.5,10.9 9,10.3 2.5,11.5 #5a35a0;-k 4.3,8 8.5,7.6 12.6,7.2 .9 #2f1a5c;-k 6,3 8.5,3 10,5 .6 #7a55c4']
}).map(([n, [w, h, src]]) => [n, { nom:n, w, h, mat:'tissu', pouv:[], tags:['vivant'], dessin:tracer(w, h, src) }]));
// une phrase est cachée dans les vingt premières pages, une lettre par page
const PHRASE = 'TOUTCOMMENCEPARUNMOT', PHRASE_MOTS = ['TOUT','COMMENCE','PAR','UN','MOT'];
let TENUE = { ...DEFAUT };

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
const couleursDe = (ten, t) => { const C = COULEURS[ten.c] || COULEURS.braise; if (ten.c === 'perso' && ten.p) return ten.p; if (C.c[0] === 'arc') return [0, 45, 90].map((d, i) => `hsl(${(t * 1.5 + d) % 360} 90% ${[52, 64, 84][i]}%)`); return C.anim && !DOUX ? C.anim(t) : C.c; };
const lueurDe = ten => { const C = COULEURS[ten.c] || COULEURS.braise, c = ten.c === 'perso' && ten.p ? ten.p[1] : C.c[1]; return c && c[0] === '#' ? c : '#ffb46b'; };

/* ---------- le corps, selon la forme ---------- */
// la flamme de toujours, en plus vivante : les bords ondulent, la pointe se tord. s : taille, dy : hauteur du pied
function langue(k, s, dy, pen, t, d = 0) {
  const a = 17 * s, f = Math.sin(t * .22 + d) * 3 * s, o1 = Math.sin(t * .16 + d) * 1.6 * s, o2 = Math.cos(t * .19 + d) * 1.6 * s; k.beginPath(); k.moveTo(0, -dy);
  k.bezierCurveTo(-a * 1.25, -dy, -a * 1.2 - o1, -a * 1.5 - dy, -a * .55 + pen * .3 + o1, -a * 1.95 - dy); k.bezierCurveTo(-a * .3 + pen * .4, -a * 1.7 - dy, -a * .25 + pen * .6 - o2, -a * 2.3 - dy, pen + f * .5, -a * 2.95 - f - dy);
  k.bezierCurveTo(a * .5 + pen * .5 + o2, -a * 2.3 - dy, a * 1.35 + o1, -a * 1.7 - dy, a * 1.05, -a * .7 - dy); k.bezierCurveTo(a * .95, -a * .15 - dy, a * .5, -dy, 0, -dy);
}
function motifCorps(k, M, t) { // k est déjà découpé à la forme
  if (M === 'rayures') { k.strokeStyle = '#c9301f'; k.lineWidth = 5; for (let i = -6; i < 7; i++) { k.beginPath(); k.moveTo(-30, i * 12 - 8); k.lineTo(30, i * 12 - 30); k.stroke(); } }
  else if (M === 'pois') { k.fillStyle = '#fffaf0'; for (let i = 0; i < 24; i++) { k.beginPath(); k.arc(-20 + i % 5 * 10 + (Math.floor(i / 5) % 2) * 5, -4 - Math.floor(i / 5) * 10, 2.6, 0, 7); k.fill(); } }
  else if (M === 'etoiles') { k.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { k.globalAlpha = .25 + .75 * Math.abs(Math.sin(t * .05 + i * 1.9)); k.beginPath(); k.arc(-17 + (i * 37 % 34), -3 - (i * 23 % 48), .9 + i % 3 * .5, 0, 7); k.fill(); } k.globalAlpha = 1; }
}
function trait(k, c, l = 3) { k.fillStyle = c; k.fill(); k.strokeStyle = ENCRE; k.lineWidth = l; k.stroke(); }
function petiteFlamme(k, c, y, s, pen, t) { k.save(); k.translate(0, y); langue(k, s, 0, pen, t); trait(k, c[0], 2.6); langue(k, s * .66, 1, pen, t); k.fillStyle = c[1]; k.fill(); langue(k, s * .36, 1.5, pen, t); k.fillStyle = c[2]; k.fill(); k.restore(); }
const CORPS = {
  flamme(k, o, c, M, t, pen) {
    if (!o.nu && !DOUX) for (let i = 0; i < 2; i++) { const q = (t * .017 + i * .5) % 1; k.globalAlpha *= 1; k.fillStyle = i ? c[1] : c[0]; k.save(); k.globalAlpha *= 1 - q; k.beginPath(); k.ellipse(pen * (1 + q) + (i ? 5 : -4), -50 - q * 20, 2.6 * (1 - q * .6), 4.2 * (1 - q * .5), 0, 0, 7); k.fill(); k.restore(); }
    langue(k, 1, 0, pen, t); trait(k, c[0]); if (M) { k.save(); k.clip(); motifCorps(k, M, t); k.restore(); }
    k.save(); if (M) k.globalAlpha *= .55; langue(k, .74, 1.5, pen, t, .5); k.fillStyle = c[1]; k.fill(); langue(k, .48, 2, pen, t, 1); k.fillStyle = c[2]; k.fill(); k.restore();
    k.save(); k.globalAlpha *= .5; k.strokeStyle = '#ffffff'; k.lineWidth = 2.6; k.lineCap = 'round'; k.beginPath(); k.moveTo(-13.5, -13); k.quadraticCurveTo(-14.5, -22, -10, -28); k.stroke(); k.restore();
  },
  bougie(k, o, c, M, t, pen) {
    petiteFlamme(k, c, -35, .5, pen, t); k.beginPath(); k.roundRect(-14, -36, 28, 36, [9, 9, 5, 5]); trait(k, c[2]); k.save(); k.clip(); if (M) motifCorps(k, M, t); k.fillStyle = '#00000018'; k.fillRect(6, -36, 9, 36); k.fillStyle = '#ffffff90'; k.fillRect(-11, -28, 3, 20); k.restore();
    k.beginPath(); k.moveTo(-14, -32); k.quadraticCurveTo(-13, -39, 0, -39); k.quadraticCurveTo(13, -39, 14, -32); k.quadraticCurveTo(14, -22, 10.5, -22); k.quadraticCurveTo(8, -22, 7, -29); k.quadraticCurveTo(3, -32, -1, -30); k.quadraticCurveTo(-3, -25, -6, -26); k.quadraticCurveTo(-8, -31, -10, -30); k.quadraticCurveTo(-13, -26, -14, -32); trait(k, c[1], 2.2);
  },
  allumette(k, o, c, M, t, pen) { k.beginPath(); k.roundRect(-4.5, -12, 9, 12, 2); trait(k, '#e9b872'); petiteFlamme(k, c, -27, .58, pen, t); k.beginPath(); k.ellipse(0, -21, 15, 14, 0, 0, 7); trait(k, c[0]); k.save(); k.clip(); if (M) motifCorps(k, M, t); k.restore(); k.fillStyle = '#ffffff60'; k.beginPath(); k.ellipse(-7, -29, 4, 2.4, -.6, 0, 7); k.fill(); },
  comete(k, o, c, M, t, pen) {
    const d = o.dir < 0 ? -1 : 1, v = Math.min(1, Math.abs(o.vx || 0) / 4 + .35), up = clamp((o.vy || 0) * 2.2, -16, 16); for (const [e, q] of [[1, c[0]], [.68, c[1]]]) { k.beginPath(); k.moveTo(0, -19 - 14 * e); k.quadraticCurveTo(-d * 24 * v, -34 * e - 6 - up * .4, -d * (22 + 26 * v) * e, -22 - up + Math.sin(t * .25) * 4); k.quadraticCurveTo(-d * 22 * v, -20 - up * .5, -d * (18 + 18 * v) * e, -11 - up + Math.cos(t * .28) * 4); k.quadraticCurveTo(-d * 14, -8, 0, -19 + 14 * e); if (e === 1) trait(k, q); else { k.fillStyle = q; k.fill(); } }
    k.beginPath(); k.arc(0, -17, 16, 0, 7); trait(k, c[1]); k.save(); k.clip(); if (M) motifCorps(k, M, t); k.fillStyle = c[2]; k.globalAlpha *= .75; k.beginPath(); k.arc(d * 4, -14, 11, 0, 7); k.fill(); k.restore();
  },
  chat(k, o, c, M, t, pen) { const d = o.dir < 0 ? -1 : 1, q = Math.sin(t * .08) * 6; k.lineCap = 'round'; for (const [l, col] of [[10, ENCRE], [5, c[1]]]) { k.strokeStyle = col; k.lineWidth = l; k.beginPath(); k.moveTo(-d * 10, -5); k.quadraticCurveTo(-d * 28, -4, -d * 25, -20 - q); k.stroke(); } for (const s of [-1, 1]) { k.beginPath(); k.moveTo(s * 4, -28); k.lineTo(s * 15, -46 + Math.abs(pen) * .2); k.lineTo(s * 17, -22); k.closePath(); trait(k, c[0]); k.beginPath(); k.moveTo(s * 8, -29); k.lineTo(s * 13.5, -39); k.lineTo(s * 14.5, -26); k.fillStyle = c[2]; k.fill(); } CORPS.flamme(k, { ...o, nu:1 }, c, M, t, pen * .7); k.strokeStyle = ENCRE; k.lineWidth = 1.4; k.beginPath(); for (const s of [-1, 1]) for (const j of [0, 4]) { k.moveTo(s * 11, -13 + j * .5); k.lineTo(s * 22, -15 + j * 1.6); } k.stroke(); },
  fantome(k, o, c, M, t, pen) { k.beginPath(); k.moveTo(-16, -2); k.bezierCurveTo(-18, -30, -14 + pen * .3, -46, pen * .4, -46); k.bezierCurveTo(14 + pen * .3, -46, 18, -30, 16, -2); const n = 4; for (let i = 0; i < n; i++) { const x = 16 - (i + 1) * 8; k.quadraticCurveTo(x + 6, 3 + Math.sin(t * .15 + i) * 2.5, x + 4, -4); k.quadraticCurveTo(x + 2, -8, x, -2); } k.closePath(); k.save(); k.globalAlpha *= .92; trait(k, c[2]); k.clip(); if (M) motifCorps(k, M, t); k.fillStyle = c[1]; k.globalAlpha *= .55; k.fillRect(-20, -14 + Math.sin(t * .1) * 2, 40, 20); k.restore(); },
  etoile(k, o, c, M, t, pen) { const br = (R, r) => { k.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 - 1.5708 + pen * .012, q = i % 2 ? r : R + Math.sin(t * .1 + i) * .9; k[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, -21 + Math.sin(a) * q); } k.closePath(); }; k.save(); k.lineJoin = 'round'; br(23, 13.5); k.strokeStyle = ENCRE; k.lineWidth = 11; k.stroke(); k.strokeStyle = k.fillStyle = c[0]; k.lineWidth = 5; k.stroke(); k.fill(); if (M) { k.save(); k.clip(); motifCorps(k, M, t); k.restore(); } br(18, 11.5); k.fillStyle = c[1]; k.fill(); br(12, 9); k.fillStyle = c[2]; k.fill(); k.restore(); },
  pixel(k, o, c, M, t, pen) { const G = [['....1....', '...11....', '...121...', '.1.1221..', '.112221..', '112233211', '112333211', '112333211', '.1123321.', '..11111..'], ['...1.....', '...11.1..', '...1211..', '..11221..', '.112221..', '112233211', '112333211', '112333211', '.1233211.', '..11111..']][Math.floor(t / 12) % 2], p = 5; k.save(); k.translate(Math.round(pen / 5) * 2, 0); for (const q of [0, 1]) G.forEach((r, j) => [...r].forEach((v, i) => { if (v === '.') return; const x = (i - 4.5) * p, y = (j - 10) * p; if (!q) { k.fillStyle = ENCRE; k.fillRect(x - 3, y - 3, p + 6, p + 6); } else { k.fillStyle = c[v - 1]; k.fillRect(x, y, p + .4, p + .4); } })); k.restore(); },
  lanterne(k, o, c, M, t, pen) { k.strokeStyle = ENCRE; k.lineWidth = 3; k.beginPath(); k.arc(0, -47, 6, 0, 7); k.stroke(); k.beginPath(); k.roundRect(-14, -36, 28, 32, 8); k.save(); k.fillStyle = '#fff6d8'; k.globalAlpha *= .9; k.fill(); k.restore(); k.save(); k.clip(); k.translate(0, -3); k.scale(.86, .72); langue(k, 1, 0, pen * .5, t); k.fillStyle = c[0]; k.fill(); langue(k, .78, 0, pen * .5, t); k.fillStyle = c[1]; k.fill(); langue(k, .52, 0, pen * .5, t); k.fillStyle = c[2]; k.fill(); k.restore(); k.beginPath(); k.roundRect(-14, -36, 28, 32, 8); k.stroke(); k.fillStyle = '#ffffff80'; k.fillRect(-10, -31, 3, 18); k.beginPath(); k.roundRect(-16, -6, 32, 6, 2); trait(k, c[0], 2.6); k.beginPath(); k.moveTo(-15, -34); k.lineTo(-8, -42); k.lineTo(8, -42); k.lineTo(15, -34); k.closePath(); trait(k, c[0], 2.6); },
  citrouille(k, o, c, M, t, pen) { petiteFlamme(k, c, -30, .42, pen, t); for (const [x, r] of [[-10, 10], [10, 10], [0, 12]]) { k.beginPath(); k.ellipse(x, -16, r, 16, 0, 0, 7); trait(k, x ? '#e06a1a' : '#ff8a2b'); } k.beginPath(); k.moveTo(-3, -31); k.quadraticCurveTo(-4, -38, 3, -39); k.lineTo(4, -31); trait(k, '#2b8a55', 2.2); },
  dragon(k, o, c, M, t, pen) { const d = o.dir < 0 ? -1 : 1, b = Math.sin(t * .3) * 5 * ((o.vy || 0) ? 1.6 : 1); for (const s of [-1, 1]) { k.beginPath(); k.moveTo(s * 9, -20); k.quadraticCurveTo(s * 24, -40 - b, s * 33, -28 - b); k.quadraticCurveTo(s * 28, -24, s * 29, -16 - b * .4); k.quadraticCurveTo(s * 21, -19, s * 19, -11); k.quadraticCurveTo(s * 14, -14, s * 9, -12); k.closePath(); trait(k, c[1], 2.6); } for (const s of [-1, 1]) { k.beginPath(); k.moveTo(s * 5, -34); k.quadraticCurveTo(s * 8, -44, s * 16, -47); k.quadraticCurveTo(s * 15, -37, s * 12, -29); k.closePath(); trait(k, '#ffe3a0', 2.4); } CORPS.flamme(k, { ...o, nu:1 }, c, M, t, pen * .6); }
};
/* ---------- le dos ---------- */
function peindreDos(k, o, ten, devant) {
  const n = ten.d, t = o.t, pen = o.pen || 0, d = o.dir < 0 ? -1 : 1, vy = clamp((o.vy || 0) * 1.6, -14, 14), fl = i => Math.sin(t * .14 - i * .9) * (2 + Math.abs(pen) * .22) * i * .5; if (!n || n === 'rien') return; k.lineJoin = k.lineCap = 'round';
  if (n === 'echarpe' || n === 'bleue') {
    const [c1, c2] = n === 'bleue' ? ['#2f6fd0', '#fffaf0'] : ['#c9301f', '#ffcc2e'];
    if (!devant) { const P = [0, 1, 2, 3, 4].map(i => [-d * 9 - d * i * (4 + Math.abs(pen) * .42), -10 + i * (4.5 - Math.abs(pen) * .32) + fl(i) - vy * i * .28]); for (const [l, c] of [[11, ENCRE], [6.5, c1]]) { k.strokeStyle = c; k.lineWidth = l; k.beginPath(); P.forEach((p, i) => k[i ? 'lineTo' : 'moveTo'](...p)); k.stroke(); } k.strokeStyle = c2; k.lineWidth = 2.6; for (const i of [2, 3, 4]) { k.beginPath(); k.moveTo(P[i][0], P[i][1] - 3); k.lineTo(P[i][0], P[i][1] + 3); k.stroke(); } }
    else { k.strokeStyle = ENCRE; k.lineWidth = 9.5; k.beginPath(); k.moveTo(-13, -8); k.quadraticCurveTo(0, -2, 13, -8); k.stroke(); k.strokeStyle = c1; k.lineWidth = 5.5; k.stroke(); } return;
  }
  if (devant) { if (n === 'cape' || n === 'nuit') { k.beginPath(); k.arc(d * 3, -7, 3.6, 0, 7); trait(k, '#ffcc2e', 2); } return; }
  if (n === 'cape' || n === 'nuit') { const l = 15 + Math.abs(pen) * 1.5, P = i => [-d * (7 + l * i / 3) + d * (i ? 0 : 4), -34 + i * (10.5 - Math.abs(pen) * .4) + fl(i) * .6 - vy * i * .4]; k.beginPath(); k.moveTo(d * 9, -31); for (let i = 0; i < 4; i++) k.lineTo(...P(i)); const [x, y] = P(3); k.quadraticCurveTo(x + d * 8, y + 5, x + d * 14, y + 1); k.quadraticCurveTo(d * -4, y + 8 - Math.abs(pen) * .3, d * 6, -5); k.closePath(); trait(k, n === 'cape' ? '#c9301f' : '#2a1d66'); if (n === 'nuit') { k.save(); k.clip(); k.fillStyle = '#ffe26a'; for (let i = 0; i < 9; i++) { k.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * .06 + i)); k.beginPath(); k.arc(-d * (2 + i * 13 % 32), -30 + i * 17 % 30, 1.3, 0, 7); k.fill(); } k.restore(); } return; }
  if (n === 'sac') { k.save(); k.scale(d, 1); k.beginPath(); k.roundRect(-25, -30, 17, 24, 6); trait(k, '#a8602a'); k.beginPath(); k.roundRect(-26, -20, 11, 12, 4); trait(k, '#c9803f', 2.2); k.beginPath(); k.roundRect(-26, -37, 19, 8, 4); trait(k, '#43a85f', 2.4); k.restore(); return; }
  if (n === 'crayon') { k.save(); k.scale(d, 1); k.translate(-8, -20); k.rotate(-.7); k.beginPath(); k.rect(-5, -30, 10, 46); trait(k, '#ffcc2e'); k.beginPath(); k.moveTo(-5, -30); k.lineTo(0, -43); k.lineTo(5, -30); k.closePath(); trait(k, '#f4d9ae'); k.fillStyle = ENCRE; k.beginPath(); k.moveTo(-2, -38); k.lineTo(0, -43); k.lineTo(2, -38); k.fill(); k.beginPath(); k.rect(-5, 12, 10, 7); trait(k, '#ff8fb0', 2.2); k.restore(); return; }
  if (n === 'fusee') { k.save(); k.scale(d, 1); const f = 8 + Math.abs(Math.sin(t * .5)) * 7 + ((o.vy || 0) < -1 ? 12 : 0); for (const x of [-22, -13]) { k.fillStyle = '#ff9a2b'; k.beginPath(); k.moveTo(x - 3, -8); k.lineTo(x, -8 + f); k.lineTo(x + 3, -8); k.fill(); k.beginPath(); k.roundRect(x - 4.5, -31, 9, 23, [5, 5, 1, 1]); trait(k, x < -20 ? '#d5dbe8' : '#b4b8c4', 2.4); } k.fillStyle = '#e8402f'; k.fillRect(-26, -22, 17, 4); k.restore(); return; }
  const b = Math.sin(t * ((o.vy || 0) ? .5 : .12)) * .28; for (const s of [-1, 1]) { k.save(); k.translate(s * 7, -20); k.scale(s, 1); k.rotate(-b - .1);
    if (n === 'papillon') { for (const [x, y, rx, ry, r, c1, c2] of [[15, -10, 15, 11, -.5, '#ff8fb0', '#fff0f4'], [11, 7, 10, 8, .5, '#ffcc2e', '#fff6cf']]) { k.beginPath(); k.ellipse(x, y, rx, ry, r, 0, 7); trait(k, c1, 2.6); k.fillStyle = c2; k.beginPath(); k.ellipse(x + 3, y, rx * .4, ry * .4, r, 0, 7); k.fill(); } }
    else if (n === 'chauve') { k.beginPath(); k.moveTo(0, -4); k.quadraticCurveTo(12, -24, 30, -18); k.quadraticCurveTo(26, -10, 28, 0); k.quadraticCurveTo(21, -4, 18, 4); k.quadraticCurveTo(12, -1, 8, 6); k.quadraticCurveTo(4, 2, 0, 5); k.closePath(); trait(k, '#4a2a86'); k.strokeStyle = '#2a1650'; k.lineWidth = 1.6; k.beginPath(); k.moveTo(3, -3); k.lineTo(27, -15); k.moveTo(3, -2); k.lineTo(20, 0); k.stroke(); }
    else { for (let i = 3; i >= 0; i--) { k.save(); k.rotate(-.75 + i * .38); k.beginPath(); k.ellipse(15 - i * 1.5, 0, 15 - i * 2, 5, 0, 0, 7); trait(k, i % 2 ? '#e8f0ff' : '#ffffff', 2.2); k.restore(); } } k.restore(); }
}
/* ---------- le regard ---------- */
function peindreYeux(k, o, ten, c) {
  const n = ten.y || 'normal', t = o.t, dir = o.dir < 0 ? -1 : 1, cl = o.cl ?? (t % 210 < 7 ? .12 : 1), ex = o.ex ?? dir * 4, y = -19, clair = c[2] && /^#(f[0-9a-f]){3}$|^#fffaf0$/i.test(c[2]), blanc = '#fffaf0'; k.lineCap = k.lineJoin = 'round';
  const bouche = () => { k.strokeStyle = ENCRE; k.lineWidth = 2; k.beginPath(); if (o.surpris) { k.fillStyle = '#7a1f2e'; k.ellipse(ex, -9.5, 2.6, 3.4, 0, 0, 7); k.fill(); } else if (o.triste) k.arc(ex, -7, 3, Math.PI, 0); else if (n === 'malin') { k.moveTo(ex - 4, -10); k.quadraticCurveTo(ex + 1, -6, ex + 5 * dir, -11.5); } else if (n === 'colere') { k.moveTo(ex - 3, -9); k.lineTo(ex + 3, -9); } else k.arc(ex, -11, 3, .2, Math.PI - .2); k.stroke(); };
  const oeil = (x, rx = 4.6, ry = 5.8, px = 2.4, py = 3.4) => { k.fillStyle = blanc; k.beginPath(); k.ellipse(x + ex, y, rx, ry * cl, 0, 0, 7); k.fill(); if (clair) { k.strokeStyle = ENCRE; k.lineWidth = 1.2; k.stroke(); } k.fillStyle = ENCRE; k.beginPath(); k.ellipse(x + ex + dir * 1.6, y + .5, px, py * cl, 0, 0, 7); k.fill(); k.fillStyle = '#fff'; k.beginPath(); k.arc(x + ex + dir * 1.6 + 1, y - 1, .95 * cl, 0, 7); k.fill(); };
  if (n === 'cyclope') { oeil(0, 8.5, 8.5, 4, 5); k.fillStyle = '#fff'; k.beginPath(); k.arc(ex + 3, y - 3, 1.8 * cl, 0, 7); k.fill(); return bouche(); }
  if (n === 'etoiles' || n === 'coeurs') { for (const x of [-7, 7]) { k.save(); k.translate(x + ex, y); k.scale(1, cl); if (n === 'etoiles') etincelle(k, 0, 0, 5.4); else { k.fillStyle = '#ff3d5e'; k.strokeStyle = ENCRE; k.lineWidth = 1.6; k.beginPath(); k.moveTo(0, 5); k.bezierCurveTo(-9, -1, -5, -8, 0, -3); k.bezierCurveTo(5, -8, 9, -1, 0, 5); k.stroke(); k.fill(); } k.restore(); } return bouche(); }
  if (n === 'vide') { for (const x of [-6.5, 6.5]) { k.fillStyle = '#ffffff'; k.strokeStyle = ENCRE; k.lineWidth = 1.6; k.beginPath(); k.ellipse(x + ex, y, 4.4, 5.6 * cl, 0, 0, 7); k.stroke(); k.fill(); lueur(x + ex, y, 13, '#ffffff', .6, k); } return bouche(); }
  if (n === 'ninja') { k.fillStyle = '#c9301f'; k.strokeStyle = ENCRE; k.lineWidth = 1.8; k.beginPath(); k.moveTo(-16, -25); k.quadraticCurveTo(0, -28, 15, -25); k.lineTo(16.5, -13.5); k.quadraticCurveTo(0, -11.5, -17, -13.5); k.closePath(); k.fill(); k.stroke(); const s = Math.sin(t * .15) * 3; k.beginPath(); k.moveTo(-dir * 15, -20); k.lineTo(-dir * 26, -25 + s); k.lineTo(-dir * 24, -18 + s); k.closePath(); k.fill(); k.stroke(); }
  if (n === 'manga') { for (const x of [-7.5, 7.5]) { oeil(x, 6.4, 8, 4.4, 6.2); k.fillStyle = '#fff'; k.beginPath(); k.arc(x + ex + dir * 1.6 - 1.4, y - 2.6, 2 * cl, 0, 7); k.arc(x + ex + dir * 1.6 + 1.8, y + 2.6, 1.1 * cl, 0, 7); k.fill(); } k.fillStyle = '#ff5d6e66'; for (const x of [-12, 12]) { k.beginPath(); k.ellipse(x + ex, y + 9, 3, 1.8, 0, 0, 7); k.fill(); } }
  else if (n === 'pirate') { oeil(dir * 6); k.strokeStyle = ENCRE; k.lineWidth = 2; k.beginPath(); k.moveTo(-15, -28); k.lineTo(15, -17 - 8 * (dir > 0 ? 0 : 1)); k.stroke(); k.fillStyle = '#2a2033'; k.beginPath(); k.ellipse(-dir * 6 + ex, y, 5.6, 6, 0, 0, 7); k.fill(); }
  else for (const x of [-6, 6]) oeil(x);
  if (n === 'endormi') { k.fillStyle = c[1]; k.strokeStyle = ENCRE; k.lineWidth = 1.6; for (const x of [-6, 6]) { k.beginPath(); k.ellipse(x + ex, y, 5, 6.2, 0, Math.PI, 0); k.closePath(); k.fill(); k.beginPath(); k.moveTo(x + ex - 5, y); k.lineTo(x + ex + 5, y); k.stroke(); } }
  if (n === 'malin' || n === 'colere') { k.strokeStyle = ENCRE; k.lineWidth = 2.6; k.beginPath(); for (const s of [-1, 1]) { const u = n === 'malin' && s === dir ? -5 : 0; k.moveTo(ex + s * 11, y - 8 + u); k.lineTo(ex + s * 2.5, y - (n === 'malin' ? 7 : 4.5) + u); } k.stroke(); }
  if (n === 'rondes' || n === 'monocle') { k.strokeStyle = n === 'monocle' ? '#c98a2e' : ENCRE; k.lineWidth = 2.2; for (const s of n === 'monocle' ? [dir] : [-1, 1]) { k.fillStyle = '#ffffff40'; k.beginPath(); k.arc(ex + s * 6.8, y, 6.8, 0, 7); k.fill(); k.stroke(); } if (n === 'monocle') { k.lineWidth = 1.2; k.beginPath(); k.moveTo(ex + dir * 12, y + 4); k.quadraticCurveTo(ex + dir * 15, -6, ex + dir * 10, -1); k.stroke(); } }
  if (n === 'soleil') { k.fillStyle = '#1b1326'; k.strokeStyle = '#1b1326'; k.lineWidth = 2; for (const s of [-1, 1]) { k.beginPath(); k.roundRect(ex + s * 7.2 - 6.2, y - 5, 12.4, 10, [2, 2, 5, 5]); k.fill(); } k.beginPath(); k.moveTo(ex - 14, y - 4); k.lineTo(ex + 14, y - 4); k.stroke(); k.strokeStyle = '#ffffff90'; k.beginPath(); for (const s of [-1, 1]) { k.moveTo(ex + s * 7 - 3.5, y + 1.5); k.lineTo(ex + s * 7 + .5, y - 2.5); } k.stroke(); }
  bouche();
}
const POSE = { bougie:[0, -2], allumette:[0, -1, 2], comete:[0, 0, 7], fantome:[0, -5, 1], etoile:[0, -1, 1], pixel:[0, 2, 0], lanterne:[0, -1, -6], citrouille:[0, 2, 6], chat:[0, 0, 0], dragon:[0, 0, 0] };
function peindreBraise(k, o, ten) {
  if ((COULEURS[ten.c] || {}).corps === 'poisson') return peindrePoisson(k, o, ten);
  const t = o.t, pen = o.pen || 0, c = couleursDe(ten, t), f = Object.hasOwn(CORPS, ten.f ?? '') ? ten.f : 'flamme', M = (COULEURS[ten.c] || {}).motif, [, vy, hy = 0] = POSE[f] || [0, 0, 0], ex = o.ex ?? (o.dir < 0 ? -4 : 4); k.lineJoin = 'round';
  if (!o.nu) peindreDos(k, o, ten, 0); k.save(); CORPS[f](k, o, c, M, t, pen); k.restore(); if (o.nu) return;
  k.save(); k.translate(0, vy); peindreYeux(k, o, ten, c); k.restore(); peindreDos(k, o, ten, 1);
  const h = CHAPEAUX[ten.h]; if (h && h.spec) { const im = sprite(h.spec), w = h.w * U, hh = h.h * U; k.save(); k.translate(pen * .45 + ex * .35, h.y + hy + (h.y < -40 ? Math.sin(t * .07) * 1.5 : 0)); k.rotate(pen * .012); k.scale(o.dir < 0 ? -.92 : .92, .92); k.drawImage(im, -w / 2 - im.m, -hh - im.m, im.width / im.R, im.height / im.R); k.restore(); }
}
/* ---------- le compagnon ---------- */
function dessAmi(k, n, x, y, t, dir = 1) {
  const A = AMIS[n]; if (!A || n === 'rien') return; if (n === 'luciole') { const b = .6 + .4 * Math.sin(t * .1); lueur(x, y, 26, '#ffe26a', b, k); k.fillStyle = '#ffffff90'; for (const s of [-1, 1]) { k.beginPath(); k.ellipse(x + s * 4, y - 4, 5, 2.4 + Math.abs(Math.sin(t * .9)) * 2, s * -.5, 0, 7); k.fill(); } k.beginPath(); k.arc(x, y, 4.2, 0, 7); trait(k, '#fff6b0', 2); return; }
  const im = sprite(MOTS[A.m]), e = A.e; k.save(); k.translate(x, y); k.rotate(Math.sin(t * .06) * .08); k.scale(dir * e, e); k.drawImage(im, -im.width / im.R / 2, -im.height / im.R / 2, im.width / im.R, im.height / im.R); k.restore();
}
function compagnon(w) {
  if (!TENUE.a || TENUE.a === 'rien' || w.photoNu) return; const p = w.h.position, a = w.ami ??= { x:p.x - 40, y:p.y - 40, t:w.t }, n = clamp(w.t - a.t, 0, 4); a.t = w.t; let bx = p.x - w.dir * 38, by = p.y - 36 + Math.sin(w.t * .05) * 7;
  if (TENUE.a === 'luciole') { const q = w.enls.filter(e => !e.pris && !e.deja).sort((u, v) => Math.hypot(u.x * U - p.x, u.y * U - p.y) - Math.hypot(v.x * U - p.x, v.y * U - p.y))[0]; if (q) { const dx = q.x * U - p.x, dy = q.y * U - p.y, d = Math.hypot(dx, dy) || 1; if (d < 22 * U) { bx = p.x + dx / d * 58; by = p.y - 8 + dy / d * 58 + Math.sin(w.t * .08) * 5; } } }
  if (Math.hypot(bx - a.x, by - a.y) > 9 * U) { a.x = bx; a.y = by; } for (let i = 0; i < n; i++) { a.x = lerp(a.x, bx, .07); a.y = lerp(a.y, by, .07); } const v = w.dir; dessAmi(g, TENUE.a, a.x, a.y, w.t, v);
}
