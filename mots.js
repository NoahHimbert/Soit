// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Le dictionnaire de base. Chaque mot : synonymes, largeur, hauteur (1 = la taille de Braise),
// matière, pouvoirs, étiquettes, dessin. Dessin dans une boîte 0-100 × 0-100 (y vers le bas) :
// r x y l h couleur | o cx cy rx ry couleur | p x,y x,y ... couleur | l x,y x,y ... épaisseur couleur
// Un « - » devant : décor, sans collision.
const COUL = { b:'#c9803f', B:'#8a4a22', g:'#b4b8c4', G:'#666b7c', r:'#e8402f', j:'#ffcc2e', v:'#43a85f', V:'#1f6e46',
  c:'#8adcec', n:'#2a2033', w:'#fffaf0', p:'#ff8fb0', o:'#ff8a2b', m:'#7a4fc0', k:'#dcaa72', u:'#2f6fd0' };
const MATIERES = {
  bois:{d:.6,f:.7,brule:1}, pierre:{d:2.5,f:.8}, metal:{d:3,f:.5}, glace:{d:.9,f:.02}, caoutchouc:{d:.8,f:.9,rebond:.8},
  tissu:{d:.3,f:.8,brule:1}, papier:{d:.15,f:.7,brule:1,fragile:1}, verre:{d:2,f:.3}, vegetal:{d:.5,f:.8,brule:1},
  chair:{d:1,f:.8}, nourriture:{d:.8,f:.7}, nuage:{d:.1,f:.8}, feu:{d:.2,f:.6}, eau:{d:1,f:.2}, or:{d:4,f:.5}
};
const POUVOIRS = ['rebond','feu','eau','froid','vent','aimant','roule','nage','vole','ballon','grimpe','explose','coupe','perce','lumiere','fixe','abri','glisse','plonge','portail','tire','lance'];
const ETIQ = ['mangeable','musique','doux','effrayant','brillant','vivant'];
const MOTS = {};
function N(noms, w, h, mat, pouv, tags, dessin, dit) {
  const l = noms.split('|');
  const s = { nom:l[0].replace('~', ''), w, h, mat, pouv:pouv?pouv.split(' '):[], tags:tags?tags.split(' '):[], dessin:dessin.split(';').map(x=>x.trim()).filter(Boolean), dit };
  // « ~ » : dessin approché. Claude fera mieux s'il est là.
  l.forEach(n => n[0] === '~' ? MOTS[n.slice(1)] = { ...s, approx:true } : MOTS[n] = s);
}
// Traverser
N('pont|passerelle',9,.9,'bois','','','r 0 30 100 45 b;-r 0 0 3 60 B;-r 24 0 3 60 B;-r 48 0 3 60 B;-r 72 0 3 60 B;-r 97 0 3 60 B;-l 1,8 99,8 3 B;-l 0,75 100,75 3 B','Un pont. Classique. Efficace.');
N('planche|poutre|bout de bois',7,.4,'bois','','','r 0 0 100 100 b;-l 10,35 45,35 2 B;-l 50,65 88,65 2 B');
N('table',3.4,1.8,'bois','','','r 0 0 100 22 b;r 6 22 10 78 B;r 84 22 10 78 B');
N('porte',1.4,2.6,'bois','','','r 0 0 100 100 b 4;-r 18 10 64 34 B 3;-r 18 54 64 34 B 3;-o 86 52 6 4 j','Une porte. Elle ne mène nulle part, mais elle est bien faite.');
N('tapis|tapis volant',4,.4,'tissu','vole','','r 0 10 100 80 r;-r 8 30 84 14 j;-r 8 60 84 14 j');
N('arc en ciel',10,3.4,'nuage','fixe','brillant doux','p 0,100 3,70 12,42 28,18 50,8 72,18 88,42 97,70 100,100 92,100 88,76 80,52 68,36 50,28 32,36 20,52 12,76 8,100 p;-l 2,100 6,70 14,46 30,24 50,14 70,24 86,46 94,70 98,100 7 r;-l 5,100 9,73 17,50 32,30 50,21 68,30 83,50 91,73 95,100 7 j;-l 8,100 12,76 20,54 34,36 50,28 66,36 80,54 88,76 92,100 7 u','Tu marches sur de la lumière. Personne ne te dira rien.');
// Monter
N('echelle|escabeau',1.2,6.2,'bois','grimpe','','-r 0 0 16 100 b;-r 84 0 16 100 b;r 8 4 84 3 B;-r 8 16 84 3 B;-r 8 28 84 3 B;-r 8 40 84 3 B;-r 8 52 84 3 B;-r 8 64 84 3 B;-r 8 76 84 3 B;r 8 90 84 3 B','Une échelle. Appuie vers le haut pour grimper.');
N('corde|liane',.5,6,'vegetal','grimpe','','r 30 0 40 100 k;-l 30,10 70,14 9 B;-l 30,30 70,34 9 B;-l 30,50 70,54 9 B;-l 30,70 70,74 9 B;-l 30,90 70,94 9 B');
N('escalier|escaliers|marches',6,5,'pierre','','','r 0 84 100 16 g;r 16 68 84 16 g;r 32 52 68 16 g;r 48 36 52 16 g;r 64 18 36 18 g;r 82 0 18 18 g');
N('trampoline|~matelas',3,1,'caoutchouc','rebond','doux','r 0 0 100 28 u 10;-r 8 6 84 12 c;r 8 28 8 72 G;r 84 28 8 72 G','Boing.');
N('ressort',1.4,1.4,'metal','rebond','','r 0 0 100 18 r;-l 15,22 85,36 15,50 85,64 15,78 85,88 10 G;r 0 86 100 14 r;-r 0 18 4 4 r');
N('champignon',2.4,2,'vegetal','rebond','mangeable','p 0,50 8,22 30,3 50,0 70,3 92,22 100,50 r;r 34 50 32 50 w 6;-o 28 28 8 9 w;-o 62 18 9 8 w;-o 80 38 6 7 w','Il rebondit. On ne va pas le manger.');
N('arbre|chene',4,6,'vegetal','grimpe','','-o 50 26 50 26 v;-o 24 36 24 18 v;-o 76 36 24 18 V;r 40 40 20 60 B;-o 36 20 10 7 w');
N('haricot magique|haricot|plante',1.6,8,'vegetal','grimpe fixe','','-l 50,100 30,86 65,72 35,56 65,42 35,26 55,10 50,0 22 v;-o 20 80 20 4 V;-o 82 66 18 4 V;-o 16 50 18 4 V;-o 84 34 18 4 V;-o 24 16 18 4 V;r 44 2 12 96 v','Jacques avait raison d’échanger la vache.');
N('montgolfiere|~ascenseur|~dirigeable',3.4,4.4,'tissu','vole','','o 50 34 46 34 r;-p 36,2 26,34 40,66 60,66 74,34 64,2 j;-l 26,62 36,80 3 B;-l 74,62 64,80 3 B;r 32 80 36 20 b 4');
N('ballon de baudruche|ballon|baudruche|ballons',1.3,1.8,'nuage','ballon','','o 50 38 46 38 r;-p 42,78 58,78 50,70 r;-l 50,78 44,88 54,100 4 n;-o 34 24 9 10 w','Attrape-le (E) et laisse-toi monter.');
N('nuage',4,1.6,'nuage','fixe','doux','o 26 62 26 36 w;o 52 42 28 42 w;o 78 62 22 34 w;r 20 60 62 38 w','Doux comme prévu.');
N('tyrolienne|cable|~telepherique|~telesiege',13,5.5,'metal','glisse','','r 0 0 2.5 100 B;r 97.5 52 2.5 48 B;-l 1,5 99,57 1.6 G;-o 1.5 5 1.5 3.5 r;-o 98.5 57 1.5 3.5 r','Place-toi dessous et appuie sur E.');
N('portail|portail magique|teleporteur|portails|~vortex|~trou de ver',2,3,'pierre','portail lumiere','brillant','o 50 50 50 50 G;-o 50 50 38 40 #5b2fd0;-o 50 50 28 31 #8d5cff;-o 50 50 17 20 #d9c4ff;-r 44 1 12 8 j;-r 44 91 12 8 j;-o 5 50 4 3 j;-o 95 50 4 3 j','Pose un second portail, et ils se relieront.');
// Eau
N('arrosoir|~seau|~fontaine|~robinet|~tuyau',2,1.7,'metal','eau','','r 24 30 46 70 v 6;p 68,62 94,18 100,26 72,84 v;-o 96 20 7 12 V;-l 26,40 4,46 6,82 26,86 9 V;-r 30 20 34 10 V','Ce qui est vert risque de prendre ses aises.');
N('bateau|barque|~navire|voilier',4,3,'bois','nage','','p 0,62 100,62 82,100 16,100 b;-r 47 4 5 58 B;-p 54,6 54,54 88,54 w;-p 45,14 45,54 18,54 r','Monte à bord avec E, puis mets le cap.');
N('radeau',4.4,.7,'bois','nage','','r 0 0 100 70 b 6;-r 22 0 3 70 B;-r 47 0 3 70 B;-r 72 0 3 70 B;-r 4 70 92 28 B');
N('canard|canard en plastique',2.4,2.2,'caoutchouc','nage','doux','o 48 72 46 28 j;-o 66 32 25 28 j;-p 86,28 100,36 86,44 o;-o 72 26 5 6 n;-o 34 68 18 14 o','Coin.');
N('glacon|glace|~iceberg|bloc de glace',2,2,'glace','froid','brillant','p 8,12 60,0 96,14 100,88 56,100 0,90 c;-p 16,20 56,10 50,40 20,46 w','L’eau se fige à son contact.');
N('eponge',2,1.4,'tissu','','doux','r 0 0 100 100 j 10;-o 20 30 7 9 o;-o 54 22 6 8 o;-o 76 56 9 12 o;-o 36 68 8 10 o');
N('baleine',6.5,3,'chair','nage plonge','vivant','p 0,52 10,24 34,8 62,10 82,34 90,20 100,14 97,52 82,70 60,94 26,96 6,78 u;-p 4,64 40,74 66,86 28,94 9,80 w;-o 20 48 3 6 n;-l 30,6 30,-1 6 c','Une baleine. Au cas où.');
N('poisson',1.6,1,'chair','','mangeable vivant','o 42 50 42 46 o;p 76,50 100,8 100,92 r;-o 22 40 6 9 n');
// Feu, coupe, perce
N('feu|flamme|~torche|~incendie',1.2,1.8,'feu','feu lumiere','effrayant brillant','p 50,0 74,28 92,58 84,86 60,100 36,100 12,84 8,56 30,34 r;-p 50,30 70,62 62,92 40,92 28,64 j','De la famille, en quelque sorte.');
N('bougie|~allumette|~briquet',.6,1.6,'bois','feu lumiere','brillant','r 30 36 40 64 w;-o 50 18 24 18 o;-o 50 22 10 10 j');
N('dragon',5,3.6,'chair','vole feu lumiere','effrayant vivant','p 18,62 34,46 66,44 84,60 76,86 28,86 v;-p 36,50 20,4 60,14 62,48 V;p 74,50 82,20 100,22 100,38 88,42 86,64 v;-p 0,76 24,60 26,78 V;-o 88 27 2 3 n;r 32 82 8 18 V;r 64 82 8 18 V;-p 80,20 78,6 86,18 j','On ne monte pas sur un dragon. Enfin, si. Avec E.');
N('soleil|~etoile',2.6,2.6,'feu','lumiere feu ballon','brillant','o 50 50 34 34 j;-p 50,0 57,16 43,16 o;-p 50,100 57,84 43,84 o;-p 0,50 16,43 16,57 o;-p 100,50 84,43 84,57 o;-p 14,14 30,22 22,30 o;-p 86,14 70,22 78,30 o;-p 14,86 30,78 22,70 o;-p 86,86 70,78 78,70 o;-o 40 46 4 5 n;-o 60 46 4 5 n','Un peu gros pour la pièce.');
N('epee|sabre|~couteau',.8,2.4,'metal','coupe','brillant','p 40,0 60,0 64,66 36,66 g;-r 48 6 5 58 w;r 8 66 84 8 j;r 38 74 24 26 B');
N('ciseaux|~secateur|cisaille',1.4,2,'metal','coupe','','p 24,0 60,54 48,62 g;p 76,0 40,54 52,62 G;o 24 80 22 18 r;o 76 80 22 18 r;-o 24 80 11 9 w;-o 76 80 11 9 w');
N('tronconneuse|~tondeuse|~scie',2.6,1.1,'metal','coupe','effrayant','r 0 20 46 80 r 8;r 44 40 56 34 g;-r 46 34 52 7 G;-r 46 74 52 7 G;-l 8,18 14,2 36,2 40,18 9 n');
N('hache',1.4,2.2,'bois','coupe','','r 40 0 16 100 b;p 56,6 98,0 100,46 56,38 g');
N('chevre|mouton|~vache',2.6,2,'chair','roule coupe','vivant doux','o 46 46 36 30 w;r 18 66 9 34 n;r 62 66 9 34 n;o 84 32 15 17 n;-o 88 28 3 4 w;-p 78,18 74,0 84,16 g','Elle broute tout ce qui pique.');
N('bombe|~dynamite|~petard|explosif',1.3,1.4,'metal','explose','effrayant','o 48 58 44 40 n;-r 40 8 18 14 G;-l 50,8 62,0 78,6 6 k;-o 82 8 10 9 o;-o 34 44 9 9 w','Recule.');
N('fusee|~missile',1.6,3.6,'metal','vole','effrayant','p 50,0 78,24 78,78 22,78 22,24 w;-p 50,0 74,20 26,20 r;-p 22,58 0,92 22,80 r;-p 78,58 100,92 78,80 r;-o 50 40 14 7 c;r 34 78 32 8 G','Trois, deux, un.');
N('pioche|~marteau|~masse|~foreuse|~perceuse|~marteau piqueur',1.8,2,'metal','perce','','r 43 10 14 90 b;p 0,26 20,6 50,0 80,6 100,26 76,20 50,16 24,20 G');
N('boulet|boule de demolition|boulet de canon',2,2,'metal','perce','','o 50 50 50 50 G;-o 34 32 11 10 g','Subtil.');
// Lourd
N('elephant|~mammouth',4.2,3.2,'chair','roule','vivant','o 46 42 36 38 g;r 18 64 14 36 g;r 54 64 14 36 g;o 82 34 18 26 g;-o 72 34 12 24 G;-l 94,46 97,74 90,86 9 g;-o 88 28 2 3 n;-p 88,54 92,54 98,64 w','Il a l’air de se souvenir de toi.');
N('rocher|pierre|caillou|roche|bloc',2.2,2,'pierre','','','p 14,20 46,0 84,12 100,54 88,94 34,100 2,76 g;-p 24,26 48,10 60,34 34,48 w');
N('enclume',2.2,1.4,'metal','','','p 0,8 100,0 100,30 70,42 66,70 88,100 14,100 34,70 30,42 G;-r 14 8 80 8 g','ACME, je présume.');
N('colonne|~statue|~tour|pilier',1.8,4.6,'pierre','','','r 0 0 100 10 g;r 14 10 72 78 g;-r 26 12 8 74 G;-r 46 12 8 74 G;-r 66 12 8 74 G;r 0 88 100 12 g');
N('voiture|auto|~camion|~bus',4.4,2,'metal','roule','','p 0,48 18,44 30,8 70,8 84,44 100,50 100,80 0,80 r;-p 24,44 34,16 48,16 48,44 c;-p 53,44 53,16 66,16 76,44 c;o 22 82 10 18 n;o 78 82 10 18 n;-o 22 82 4 8 g;-o 78 82 4 8 g','Pas de permis exigé ici.');
N('maison|~cabane|~chateau',4.6,4.2,'pierre','abri','','p 50,0 100,40 0,40 r;r 8 40 84 60 w;-r 42 62 18 38 B;-r 16 52 18 18 c;-r 68 52 18 18 c');
N('piano',3.4,2.6,'bois','','musique','r 0 0 100 60 n 4;r 0 50 100 16 n;-r 4 50 92 10 w;-r 12 50 4 7 n;-r 26 50 4 7 n;-r 46 50 4 7 n;-r 60 50 4 7 n;-r 80 50 4 7 n;r 6 66 8 34 n;r 86 66 8 34 n','Il est même accordé.');
N('caisse|~coffre|boite|cube',1.8,1.8,'bois','','','r 0 0 100 100 b 3;-r 0 0 100 13 B;-r 0 87 100 13 B;-l 10,84 90,16 10 B');
N('lingot|~tresor|or',1.6,.9,'or','','brillant','p 14,0 86,0 100,100 0,100 j;-p 20,14 60,14 56,34 16,34 w');
// Air
N('parapluie|~ombrelle|parasol|~parachute',3,2,'tissu','abri','','p 0,46 10,20 32,3 50,0 68,3 90,20 100,46 r;-p 34,46 40,6 50,0 60,6 66,46 w;-l 50,44 50,90 58,98 66,88 5 n','Attrape-le avec E et garde-le au-dessus de toi.');
N('chapeau|~casque',1.8,1,'tissu','abri','','r 0 70 100 30 n;r 18 0 64 74 n 6;-r 18 52 64 16 r');
N('helicoptere|~avion|~drone',4,2.2,'metal','vole','','o 34 60 34 34 u;-o 22 54 16 20 c;p 58,46 98,40 98,56 60,70 u;-r 32 8 5 20 G;r 0 4 72 6 G;-r 90 20 8 34 r;-l 12,98 60,98 5 G;-r 20 90 4 8 G;-r 46 90 4 8 G','L’artillerie lourde. Attention au carburant.');
N('oiseau|~aigle|~pigeon|~hibou',2.8,1.6,'chair','vole','vivant','o 48 60 34 30 w;-p 34,56 10,2 62,40 g;-p 0,46 20,56 14,76 g;o 80 42 16 22 w;-p 94,38 100,48 92,54 o;-o 84 38 3 5 n');
N('ventilateur|~vent|helice|souffleur',1.8,2.6,'metal','vent','','o 50 36 48 34 G;-o 50 36 40 28 c;-p 50,36 40,12 60,12 w;-p 50,36 80,40 74,54 w;-p 50,36 20,40 26,54 w;-o 50 36 7 5 n;r 43 70 14 22 G;r 18 92 64 8 G');
N('licorne|~cheval|~velo|~moto|~trottinette|~skateboard',3,2.2,'chair','roule','vivant','o 42 42 32 24 w;r 16 56 8 44 w;r 58 56 8 44 w;p 66,40 78,6 92,4 100,24 88,30 78,50 w;-l 78,6 70,24 64,38 9 p;-p 86,4 94,-2 90,8 j;-o 88 14 2 3 n;-l 10,38 2,66 9 p','Une monture tout à fait raisonnable.');
N('crayon|~stylo|~plume|~pinceau',3.4,.7,'bois','','','r 14 10 66 80 j;p 80,10 100,50 80,90 k;-p 92,34 100,50 92,66 n;r 0 10 15 80 p 20;-r 13 10 5 80 g;-r 18 40 62 18 o','Il en a écrit, des bêtises.');
// Aimant, lumière
N('aimant',2,2,'metal','aimant','','p 0,0 30,0 30,56 40,70 60,70 70,56 70,0 100,0 100,60 82,92 50,100 18,92 0,60 r;-r 0 0 30 20 w;-r 70 0 30 20 w','Tout ce qui est en métal va l’adorer.');
N('lampe|lanterne|~ampoule|~lampadaire|~phare|lumiere',1,1.7,'metal','lumiere','brillant','r 14 24 72 60 j 6;r 4 12 92 12 G;r 4 84 92 14 G;-l 30,12 36,1 64,1 70,12 8 G;-o 50 54 14 18 w');
N('lune|~luciole',2,2,'nuage','lumiere ballon','brillant doux','o 50 50 48 48 w;-o 34 34 9 9 g;-o 66 58 12 12 g;-o 40 72 6 6 g','Elle remonte toujours.');
// Bêtes et cadeaux
N('gateau|~tarte|gateau au chocolat',2,1.7,'nourriture','','mangeable doux','r 0 46 100 54 k 5;-r 0 62 100 9 r;-p 0,46 0,36 100,36 100,46 90,60 78,48 62,62 44,48 26,60 12,48 w;-r 46 12 7 24 p;-o 50 6 5 7 o','Avec une bougie, pour l’occasion.');
N('fromage|~pizza|~pain|~sandwich|~burger|~croquettes|~viande|~steak|repas|nourriture',1.8,1,'nourriture','','mangeable','p 0,30 100,0 96,100 4,100 j;-r 4 84 92 16 k;-o 30 56 9 13 o;-o 62 42 10 14 o;-o 76 70 7 11 o','De quoi amadouer bien du monde.');
N('pomme|~fruit|~orange|~banane',1,1,'nourriture','','mangeable','o 50 56 46 44 r;-l 50,14 56,0 8 B;-o 70 8 14 7 v;-o 32 42 9 11 w');
N('souris',1,.7,'chair','','vivant mangeable','o 46 60 40 38 g;-o 66 24 16 20 p;-o 82 56 4 6 n;-l 8,66 -2,40 7 p');
N('pelote|pelote de laine|laine',1.1,1.1,'tissu','','doux','o 50 50 48 48 p;-l 8,42 50,20 92,44 7 r;-l 6,60 50,40 94,62 7 r;-l 20,82 54,62 86,80 7 r');
N('guitare|~violon|musique|~tambour|~radio|chanson|~trompette|~orchestre',1.3,2.8,'bois','','musique doux','o 50 78 46 21 b;o 50 56 34 16 b;-o 50 66 12 6 n;r 42 4 16 50 B;-r 34 0 32 9 n;-r 47 8 2 74 w','Ça sonne juste.');
N('peluche|~couverture|~doudou|nounours|ours en peluche',1.7,2,'tissu','','doux','o 50 68 36 32 k;o 50 28 30 26 k;-o 24 8 12 9 k;-o 76 8 12 9 k;-o 50 36 12 9 w;-o 40 24 4 4 n;-o 60 24 4 4 n;-o 50 33 5 3 n;-o 12 66 12 10 k;-o 88 66 12 10 k','Il ne juge personne.');
N('fleur|~bouquet|~rose|~tulipe',1.1,2,'vegetal','','doux','r 44 40 12 60 v;-o 26 70 18 6 v;o 50 22 22 14 p;-o 28 22 18 10 r;-o 72 22 18 10 r;-o 50 8 16 9 r;-o 50 36 16 9 r;-o 50 22 11 7 j');
N('coeur|amour|~calin|~amitie',2,1.8,'tissu','','doux brillant','p 50,100 4,46 2,20 16,2 36,2 50,18 64,2 84,2 98,20 96,46 r;-o 26 24 9 9 w','Tu viens de matérialiser ça. Prends une seconde.');
N('chien|~loup|~renard',2.4,1.8,'chair','roule','vivant effrayant','p 12,40 66,36 74,66 60,72 18,74 g;r 16 66 9 34 g;r 58 66 9 34 g;p 62,40 70,6 80,20 100,34 98,48 80,56 g;-o 82 30 3 4 n;-p 14,46 0,20 6,18 24,42 G;-o 98 38 4 5 n','Il te suit du regard.');
N('chat|chaton',1.8,1.6,'chair','','vivant doux','o 42 66 36 34 o;o 74 38 22 24 o;-p 56,24 58,0 72,16 o;-p 76,16 90,0 92,26 o;-o 68 36 3 5 n;-o 82 36 3 5 n;-l 8,70 -2,40 9 o','Il fait semblant de ne pas t’appartenir.');
N('fantome|~monstre|~araignee|~requin|~dinosaure|~squelette|~sorciere',2.6,2.8,'tissu','','effrayant vivant','p 4,100 4,36 22,8 50,0 78,8 96,36 96,100 80,88 66,100 50,88 34,100 20,88 w;-o 34 36 8 11 n;-o 66 36 8 11 n;-o 50 60 10 13 n','Bouh, à ce qu’il paraît.');
N('robot',2,2.8,'metal','roule','brillant','r 18 0 64 34 g 6;-r 28 9 44 14 n;-o 38 16 5 4 c;-o 62 16 5 4 c;r 8 38 84 40 u 5;-r 34 46 32 18 c;r 16 78 24 22 G;r 60 78 24 22 G','Un lointain cousin.');
N('humain|homme|femme|~roi|~reine|~chevalier|~pirate|~enfant|ami|personne|~magicien',1.4,2.8,'chair','','vivant doux','o 50 16 26 15 k;-p 24,10 30,-2 70,-2 76,10 B;p 26,34 74,34 84,74 16,74 r;r 26 74 18 26 n;r 56 74 18 26 n;-o 42 16 4 3 n;-o 60 16 4 3 n','Quelqu’un. Enfin.');
N('mur|muraille|~barriere',1,4,'pierre','','','r 0 0 100 100 g;-l 0,20 100,20 4 G;-l 0,40 100,40 4 G;-l 0,60 100,60 4 G;-l 0,80 100,80 4 G;-l 50,0 50,20 6 G;-l 30,20 30,40 6 G;-l 66,40 66,60 6 G;-l 36,60 36,80 6 G','Tu avais déjà pas mal d’obstacles, mais soit.');
N('balle|ballon de foot|ballon de basket|basket',1.2,1.2,'caoutchouc','','','o 50 50 50 50 o;-l 50,0 50,100 6 n;-l 0,50 100,50 6 n;-l 16,14 32,50 16,86 6 n;-l 84,14 68,50 84,86 6 n');
N('chaise|fauteuil|~canape|~lit|~banc|~trone',2.2,2.2,'tissu','','doux','r 0 0 24 80 r 6;r 14 46 86 34 r 6;-r 24 40 72 18 p;r 6 80 10 20 B;r 82 80 10 20 B');
N('livre|dictionnaire|papier|~lettre|~journal',2,.6,'papier','','','r 0 0 100 100 u 4;-r 6 20 94 60 w;-l 8,40 98,40 5 g;-l 8,60 98,60 5 g','Attention, tu es une flamme.');

// Adjectifs et matières que le jeu comprend seul
const TAILLES = { geant:1.7, geante:1.7, enorme:1.7, immense:1.9, gros:1.35, grosse:1.35, grand:1.4, grande:1.4, long:1.4, longue:1.4, haut:1.4, haute:1.4,
  petit:.62, petite:.62, minuscule:.42, mini:.5 };
const MAT_MOTS = { bois:'bois', pierre:'pierre', beton:'pierre', marbre:'pierre', metal:'metal', fer:'metal', acier:'metal', glace:'glace', caoutchouc:'caoutchouc',
  tissu:'tissu', papier:'papier', carton:'papier', paille:'papier', verre:'verre', cristal:'verre', or:'or', feu:'feu', flammes:'feu', nuage:'nuage', coton:'nuage', chocolat:'nourriture', fromage:'nourriture', gomme:'caoutchouc' };
const MAT_COUL = { bois:'#c9803f', pierre:'#a9adb8', metal:'#8d93a8', glace:'#8adcec', caoutchouc:'#ff8fb0', tissu:'#e8402f', papier:'#fffaf0', verre:'#c6f1f7', or:'#ffcc2e', feu:'#ff6a2b', nuage:'#ffffff', nourriture:'#7a4526' };
const COUL_MOTS = { rouge:'#e8402f', bleu:'#2f6fd0', bleue:'#2f6fd0', vert:'#43a85f', verte:'#43a85f', jaune:'#ffcc2e', rose:'#ff8fb0', noir:'#3a3046', noire:'#3a3046', blanc:'#fffaf0', blanche:'#fffaf0', violet:'#7a4fc0', violette:'#7a4fc0', orange:'#ff8a2b' };
const PV_MOTS = { volant:'vole', volante:'vole', rebondissant:'rebond', rebondissante:'rebond', flottant:'nage', flottante:'nage', magnetique:'aimant', lumineux:'lumiere', lumineuse:'lumiere', gele:'froid', gelee:'froid', explosif:'explose', explosive:'explose', enflamme:'feu', enflammee:'feu' };
const VIDES = new Set('un une des le la les l d du de en a au aux et tres vraiment mon ma mes ce cette avec'.split(' '));

const sansAccent = s => s.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const singulier = t => MOTS[t] ? t : MOTS[t.replace(/[sx]$/,'')] ? t.replace(/[sx]$/,'') : MOTS[t.replace(/aux$/,'al')] ? t.replace(/aux$/,'al') : t;

function ecart(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; let v = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = v[0]; v[0] = i; for (let j = 1; j <= b.length; j++) { const q = v[j]; v[j] = Math.min(v[j] + 1, v[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = q; } } return v[b.length]; }
// une lettre en trop, en moins, changée, ou deux lettres inversées
function uneFaute(a, b) {
  if (a === b) return true; let i = 0; while (i < a.length && a[i] === b[i]) i++; let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; }
  const p = x - i + 1, q = y - i + 1; return p + q <= 1 || (p === 1 && q === 1) || (p === 2 && q === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]);
}
// Renvoie { spec, sur } : sur = tous les mots ont été compris.
function lireMot(texte) {
  const cle = sansAccent(texte).replace(/^soit /,'').replace(/^(un|une|des|le|la|les|l|du|de la) /,'');
  if (!cle) return null;
  const t = cle.split(' '), de = t[0] === 'de' && (t.length === 1 || /(^|\s)dés?(\s|$)/i.test(texte)); // « dé » se confond avec « de » sans son accent
  let base = null, i0 = 0, n = 0;
  for (let i = 0; i < t.length && !base; i++) for (let k = Math.min(5, t.length - i); k > 0; k--) {
    const g = k === 1 ? singulier(t[i]) : t.slice(i, i + k).join(' ');
    // « grand en or » : une matière précédée de « en » n'est pas le nom
    if (Object.hasOwn(MOTS, g) && (!VIDES.has(g) || (de && !i)) && !(k === 1 && i > 0 && t[i-1] === 'en')) { base = MOTS[g]; i0 = i; n = k; break; }
  }
  if (!base) { // une seule faute de frappe : on corrige
    const c = cle.length > 4 && Object.keys(MOTS).find(n => n[0] === cle[0] && Math.abs(n.length - cle.length) < 2 && uneFaute(n, cle));
    if (!c) { // deux fautes dans un mot long : on propose, mais Claude passe d'abord s'il est là
      const e = cle.length > 6 && Object.keys(MOTS).find(n => n.length > 6 && n[0] === cle[0] && ecart(n, cle) < 3); return e ? { cle, sur:false, spec:{ ...MOTS[e], pouv:[...MOTS[e].pouv], tags:[...MOTS[e].tags], cle, nom:e } } : { cle, spec:null, sur:false };
    }
    return { cle:c, sur:!MOTS[c].approx, spec:{ ...MOTS[c], pouv:[...MOTS[c].pouv], tags:[...MOTS[c].tags], cle:c, nom:MOTS[c].nom === c || c.length < 20 ? c : MOTS[c].nom } };
  }
  const s = { ...base, pouv:[...base.pouv], tags:[...base.tags], nom:texte.trim().replace(/^soit\s+/i,''), cle };
  let sur = !base.approx, e = 1;
  t.forEach((m, i) => {
    if (i >= i0 && i < i0 + n) return;
    if (i > 0 && /s$/.test(m) && [TAILLES, COUL_MOTS, PV_MOTS].some(o => Object.hasOwn(o, m.slice(0, -1)))) m = m.slice(0, -1);
    const has = o => Object.hasOwn(o, m);
    if (has(TAILLES)) e *= TAILLES[m];
    else if (has(MAT_MOTS) && i > 0) {
      if (s.kg) s.kg *= MATIERES[MAT_MOTS[m]].d / MATIERES[s.mat].d;
      s.mat = MAT_MOTS[m]; s.teinte = MAT_COUL[s.mat];
      if (s.mat === 'glace') s.pouv.push('froid'); if (s.mat === 'feu') s.pouv.push('feu','lumiere');
      if (s.mat === 'caoutchouc') s.pouv.push('rebond'); if (s.mat === 'nourriture') s.tags.push('mangeable'); if (s.mat === 'or') s.tags.push('brillant');
    }
    else if (has(COUL_MOTS)) s.teinte = COUL_MOTS[m];
    else if (has(PV_MOTS)) s.pouv.push(PV_MOTS[m]);
    else if (!VIDES.has(m)) sur = false;
  });
  e = Math.min(e, 13 / s.w, 10 / s.h); s.w *= e; s.h *= e; if (s.kg) s.kg *= e ** 3;
  if (e !== 1 || s.teinte) s.dit = undefined;
  return { cle, spec:s, sur };
}

// Tout ce qui vient de Claude ou du dictionnaire commun passe par ici.
function valider(o, cle) {
  if (!o || typeof o !== 'object') return null;
  const nb = (v, a, b, d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d;
  const dessin = (Array.isArray(o.dessin) ? o.dessin : []).filter(x => typeof x === 'string' && x.length < 400).slice(0, 26).filter(x => lirePart(x));
  if (!dessin.some(x => !/^[-=lk]/.test(x.trim()))) return null;
  const liste = (v, ok, n) => [...new Set(Array.isArray(v) ? v : [])].filter(x => ok.includes(x)).slice(0, n);
  const pouv = liste(o.pouv, POUVOIRS, 4); // les mots inventés avant l'arrivée de la plongée
  if (/sous marin|submersible|bathyscaphe|dauphin|requin|orque|poulpe|pieuvre|tortue/.test(cle)) for (const p of ['nage', 'plonge']) if (!pouv.includes(p)) pouv.push(p);
  if (/portail|teleport|trou de ver|vortex/.test(cle) && !pouv.includes('portail')) pouv.push('portail');
  return { cle, nom:String(o.nom || cle).slice(0, 48), w:nb(o.w,.4,13,2), h:nb(o.h,.3,10,2), mat:Object.hasOwn(MATIERES, o.mat) ? o.mat : 'bois',
    pouv, tags:liste(o.tags, ETIQ, 4), dessin, kg:+o.kg > 0 ? nb(o.kg, .01, 4e4) : undefined, dit:o.dit ? String(o.dit).slice(0, 140) : undefined };
}
function lirePart(txt) {
  let t = txt.trim(), decor = false, bord = false;
  if (t[0] === '-' || t[0] === '=') { decor = true; bord = t[0] === '='; t = t.slice(1).trim(); }
  const m = t.split(/\s+/), f = m.shift();
  const col = c => COUL[c] || (/^#[0-9a-f]{6}$/i.test(c || '') ? c : null), num = a => a.every(Number.isFinite);
  if (f === 'c') { const c = col(m.pop()), pts = m.map(p => p.split(',').map(Number)); return c && pts.length > 2 && pts.length < 40 && pts.every(p => p.length === 2 && num(p)) ? { f, pts, c, decor, bord } : null; }
  if (f === 'r') { const v = m.slice(0,4).map(Number), c = col(m[4]); return num(v) && v.length === 4 && v[2] > 0 && v[3] > 0 && c ? { f, v, c, rad:+m[5] || 0, decor, bord } : null; }
  if (f === 'o') { const v = m.slice(0,4).map(Number), c = col(m[4]); return num(v) && v.length === 4 && v[2] > 0 && v[3] > 0 && c ? { f, v, c, decor, bord } : null; }
  if (f === 'p' || f === 'l' || f === 'k') {
    const c = col(m.pop()), ep = f !== 'p' ? Number(m.pop()) : 0, pts = m.map(p => p.split(',').map(Number));
    if (!c || pts.length < (f === 'p' ? 3 : 2) || !pts.every(p => p.length === 2 && num(p)) || !Number.isFinite(ep)) return null;
    return { f, pts, c, ep, decor:decor || f !== 'p', bord:bord && f !== 'l' };
  }
  return null;
}
