// Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
// Les pages du livre. Une page = une suite de morceaux posés de gauche à droite.
const PALETTES = {
  aube:   { ciel:'#ffd03a', soleil:'#fff1a8', loin:'#ffae34', mi:'#f26a34', sol:'#3a1033', herbe:'#e8402f', eau:'#2f7fd0' },
  maree:  { ciel:'#9be8da', soleil:'#e9fff4', loin:'#5cc3cb', mi:'#2583a6', sol:'#0f2748', herbe:'#ff7d5c', eau:'#1657b8' },
  jardin: { ciel:'#ffbfd0', soleil:'#fff0f0', loin:'#ff8dab', mi:'#cb447f', sol:'#3d1042', herbe:'#43a85f', eau:'#3d6fe0' },
  nuit:   { ciel:'#3a2a86', soleil:'#cfc4ff', loin:'#513bb0', mi:'#2a1d66', sol:'#120a30', herbe:'#ff8fb0', eau:'#2f6fd0' },
  soir:   { ciel:'#ffa06a', soleil:'#ffeaa6', loin:'#f77f55', mi:'#bd3f62', sol:'#2c1140', herbe:'#ffcc2e', eau:'#5a4fd0' },
  cahier: { ciel:'#e9f1fb', soleil:'#ffffff', loin:'#d3e2f5', mi:'#b3cdec', sol:'#1f2c5c', herbe:'#e8402f', eau:'#3d6fe0', lignes:'#b9d2ef' },
  lave:   { ciel:'#ffb347', soleil:'#fff0a8', loin:'#f58a3a', mi:'#c9442f', sol:'#33101f', herbe:'#ff6a2b', eau:'#2f6fd0' },
  espace: { ciel:'#1b1348', soleil:'#e9e5ff', loin:'#38297c', mi:'#271b5c', sol:'#0c0726', herbe:'#8adcec', eau:'#2f6fd0', etoiles:1 },
  foret:  { ciel:'#8fd8b8', soleil:'#fff6c9', loin:'#4fae93', mi:'#1f6f6a', sol:'#12293a', herbe:'#ffb43c', eau:'#2a6fc0' },
  cime:   { ciel:'#8ec9ff', soleil:'#fffbe6', loin:'#7f9ff0', mi:'#5560c4', sol:'#221a5a', herbe:'#ff7aa8', eau:'#2f6fd0' },
  glace:  { ciel:'#cfe4ff', soleil:'#ffffff', loin:'#a3bdf2', mi:'#6d7fd6', sol:'#232a66', herbe:'#f3fbff', eau:'#3f86e0' },
  rubis:  { ciel:'#ff7a6b', soleil:'#ffe3b0', loin:'#d9405c', mi:'#8a1f52', sol:'#2a0a2c', herbe:'#ffc42e', eau:'#5a4fd0' },
  or:     { ciel:'#ffe08a', soleil:'#ffffff', loin:'#ffc04d', mi:'#d9822b', sol:'#4a1f3c', herbe:'#fff0c2', eau:'#2f7fd0' },
  silence:{ ciel:'#eceaf0', soleil:'#ffffff', loin:'#d3d0dc', mi:'#a9a4b8', sol:'#1d1926', herbe:'#e8402f', eau:'#5a5670' }
};
// Les personnages. « secret » n'est lu que par Claude ; aime et déteste servent quand il ne répond pas.
const HISTOIRES = {
  roi:{ corps:'roi', nom:'Le roi Déjà', emo:'neutre', dit:'Un château ? J’en ai neuf. L’or ? J’en fais des pantoufles. Je m’ennuie…', envie:'être surpris, rire, vivre une chose simple que personne n’ose offrir à un roi', secret:'Vieux roi blasé, pompeux, drôle malgré lui. Il a tout ce qui est cher et répond « déjà » à tout luxe. Il craque pour l’absurde, le modeste, le jeu, ou qu’on le traite comme quelqu’un de normal.', aime:['vivant','musique','mangeable','doux'], deteste:['brillant'], besoins:[{ n:"qu'on le fasse vraiment rire, avec de l'absurde ou de l'autodérision", i:'Quand a-t-il ri pour la dernière fois ?', r:/canard|clown|blague|chaussette|slip|culotte|calecon|nez|banane|poule|prout|pet|singe|pingouin|perruque|tarte|dentier|crotte|cochon|moustache|grimace|chatouille|autruche|marionnette|guignol|humoriste|farce|coussin peteur|toilette|papier toilette|rire|rigol\w*/ }, { n:'goûter à une chose modeste que tout le monde connaît sauf lui', i:'Il n’a jamais connu les petites choses toutes bêtes.', r:/pain|baguette(?! magique)|sandwich|fromage|camembert|chaise|pomme|crayon|soupe|table|frite|kebab|tente|bol|pizza|burger|hamburger|hot dog|caillou|biere|banc|tabouret|pantoufle|chausson|pate|oeuf|patate|cafe|chocolat chaud|saucisson|saucisse|jambon|crepe|savon|brouette|balai|eponge|t shirt|parapluie|sardine/ }, { n:"être traité comme un ami et non comme un roi : jouer avec lui, l'inviter, l'appeler autrement que Majesté", i:'Personne ne joue jamais avec lui.', r:/balle|ballon|jeu|jouer|joue|jouons|carte(?! bancaire| bleue| de credit| de paiement)|trampoline|ami|amie|amitie|chien|velo|basket|manette|console|cabane|copain|copine|pote|partie|des?$|skate|skateboard|domino|echec|toboggan|balancoire|bille|cerf volant|pique nique|barbecue|invit\w*/ }], merci:'Ça alors. Celui-là, je ne l’avais pas.' },
  fantome:{ corps:'fantome', nom:'Pénombre', emo:'peur', dit:'Q-qui est là ? Je hante ici, mais… tu veux bien rester un peu ?', envie:'se sentir en sécurité dans le noir', secret:'Fantôme timide, très poli, qui sursaute de tout. La lumière l’aide un peu, une présence ou un rituel du soir l’aide beaucoup plus. Il a honte d’avoir peur.', aime:['doux','musique','brillant'], deteste:['effrayant'], besoins:[{ n:'avoir une lumière douce, rien qui éblouisse ni qui brûle', i:'Il y a trop de noir autour de lui.', r:/lampe|lampadaire|lanterne|bougie|veilleuse|luciole|lune|etoile(?! de mer)|ampoule|lumiere|guirlande|chandelle|lampion|aurore|ver luisant/ }, { n:'ne pas être seul : une présence, un compagnon ou une promesse de rester', i:'Le noir, à deux, ce n’est plus pareil.', r:/chat|chaton|chien|chiot|peluche|ami|amie|copain|copine|doudou|lapin|hibou|chouette|fantome|nounours|rest\w*|humain|hamster|maman|papa|compagnon|poupee|licorne|ange|robot|avec toi/ }, { n:'un rituel rassurant avant de dormir : une histoire, une berceuse, une couverture', i:'Comment fait-on pour s’endormir, chez les vivants ?', r:/livre|histoire|berceuse|chanson|lit|couverture|couette|guitare|musique|lait|tisane|piano|conte|oreiller|boite a musique|hamac|matelas|berceau|harpe|pyjama|bisou|chocolat chaud|bonne nuit|dormir|dors/ }], merci:'Oh. Il fait déjà moins noir, non ?' },
  robot:{ corps:'robot', nom:'K-7', emo:'neutre', dit:'CADEAU : objet transféré sans paiement. Fonction : inconnue. Peux-tu démontrer ?', envie:'comprendre ce qu’est un cadeau', secret:'Robot littéral et curieux qui analyse tout, avec des pourcentages farfelus. Il comprend quand le cadeau est inutile, choisi pour lui, ou accompagné d’une explication sincère. Un outil utile le laisse perplexe.', aime:['doux','musique','vivant'], deteste:['effrayant'], besoins:[{ n:'recevoir une chose parfaitement inutile mais belle', i:'Et si l’objet ne servait à rien du tout ?', r:/fleur|rose|tulipe|marguerite|tournesol|coquelicot|bouquet|nuage|papillon|arc en ciel|bulle|coquillage|caillou|tableau|peinture|poeme|paillette|plume|ballon|sculpture|statue|etoile|cerf volant|flocon|confetti|girouette|boule a neige|cristal|diamant|collier|inutile|beau|belle|joli|jolie/ }, { n:"sentir que le cadeau a été choisi pour lui en particulier, pour ce qu'il est", i:'Qu’est-ce qui ferait plaisir à un robot, à lui et pas à un autre ?', r:/robot|boulon|huile|pile|aimant|vis|prise|batterie|antenne|ordinateur|clavier|ecrou|cable|circuit|engrenage|rouage|tournevis|cle a molette|electricite|eclair|cassette|console|manette|calculatrice|chargeur|puce|pour toi/ }, { n:"comprendre l'émotion de celui qui offre : une explication sincère, une fête, un geste partagé", i:'On n’offre pas un objet, on offre quoi, au juste ?', r:/coeur|gateau|calin|amour|amitie|ami|amie|lettre|fete|bisou|anniversaire|cadeau|paquet|parce que|plaisir|aime|surprise|peluche|bague|merci|emotion|sourire|content|contente/ }], merci:'Utilité : 0 %. Envie de le garder : 100 %. Intéressant.' },
  dragonnet:{ corps:'dragonnet', nom:'Tison', emo:'triste', dit:'Ne regarde pas. Je tousse de la fumée, c’est tout. De la toute petite fumée.', envie:'reprendre confiance et recracher du feu', secret:'Petit dragon vexé et fier, vocabulaire d’enfant. On s’est moqué de sa minuscule flamme. Il craque quand on le fait rire, quand on croit en lui, ou quand une petite flamme sert à quelque chose (une bougie, un marshmallow).', aime:['mangeable','doux','vivant'], deteste:['eau'], besoins:[{ n:"rire un bon coup, d'autre chose que de lui", i:'Il est tout crispé. Il faudrait le dérider.', r:/clown|blague|canard|singe|poule|prout|pet|chatouille|plume|banane|grimace|tarte|pingouin|cochon|grenouille|chaussette|perruque|nez|bulle|chevre|marionnette|guignol|autruche|kangourou|slip|culotte|humoriste|coussin peteur|moustache|toilette|papier toilette|trampoline|lama|ane|drole|rire|rigol\w*/ }, { n:"découvrir qu'une toute petite flamme peut servir à quelque chose", i:'À quoi peut bien servir une toute petite flamme ?', r:/bougie|gateau|marshmallow|chamallow|guimauve|allumette|lanterne|lampe|lampion|barbecue|feu de camp|camp|camping|four|pizza|saucisse|chocolat|briquet|torche|cheminee|poele|poele a frire|popcorn|pop corn|crepe|gaufre|montgolfiere|marmite|chaudron|steak|viande|brochette|feu d artifice|phare|citrouille|chandelle|soupe|toast|the|encens|petite flamme|rechauff\w*|eclaire\w*/ }, { n:"que quelqu'un croie en lui : un encouragement précis, un modèle, un public", i:'Personne ne lui a jamais dit bravo.', r:/medaille|coupe(?! vent| branche)|trophee|dragon|public|ami|amie|copain|copine|bravo|capable|crois|fier|courage|confiance|podium|champion|toi aussi|couronne|cape|drapeau|etoile(?! de mer)|chevalier|miroir|diplome|super heros|heros|megaphone|micro(?! onde)|coeur|maman|papa|calin|applaud\w*|reussir|dinosaure|volcan/ }], merci:'Attends… ça chatouille… POUF ! T’as vu ? T’AS VU ?' },
  nuage:{ corps:'nuage', nom:'Cumulus', emo:'neutre', dit:'Ça va, ça va. Je suis juste un peu… chargé. Ne fais pas attention.', envie:'réussir à pleurer enfin', secret:'Nuage qui dit toujours que tout va bien. Il a besoin de lâcher prise. Le touchent : les choses tristes, nostalgiques, oubliées, belles à pleurer, ou qu’on lui dise qu’il a le droit. Les blagues et cadeaux joyeux le font se retenir davantage.', aime:['musique','doux'], deteste:['effrayant'], besoins:[{ n:'retrouver un souvenir ancien, une chose perdue ou démodée qui serre le cœur', i:'Il pense souvent à avant.', r:/photo|lettre|peluche|vieux|vieille|souvenir|jouet|enfance|album|valise|doudou|nounours|grand mere|grand pere|mamie|papi|papy|carte postale|cassette|poupee|vinyle|disque|gramophone|radio|cartable|horloge|montre a gousset|berceau|machine a ecrire|cheval a bascule|toupie|perdu|oublie\w*|nostalgie/ }, { n:'voir ou entendre une chose belle à pleurer', i:'Certaines choses sont si belles que ça déborde.', r:/violon|violoncelle|piano|guitare|harpe|flute|musique|lune|rose|fleur|bouquet|chanson|coucher de soleil|soleil|poeme|film|cinema|etoile(?! de mer)|opera|arc en ciel|papillon|aurore|tableau|flocon|cygne|ocean/ }, { n:"apprendre que sa pluie serait utile ou attendue, qu'il a le droit de pleurer", i:'Quelqu’un, en bas, attend peut-être sa pluie.', r:/arrosoir|plante|jardin|potager|desert|grenouille|parapluie|botte|graine|champ|canard|cactus|escargot|droit|pleur\w*|flaque|arbre|fermier|tournesol|salade|carotte|seau|mouchoir|impermeable|poncho|k way|ble|foret|riviere|lac|puits|poisson/ }], merci:'Oh non. Oh… oh si. Ça vient. Merci.' },
  loup:{ corps:'loup', nom:'Brume', emo:'triste', dit:'Avant, je hurlais et toute la montagne répondait. Maintenant je me tais. C’est plus simple.', envie:'oser hurler à nouveau', secret:'Louve digne, économe de mots, méfiante. Elle a perdu sa meute. La touchent : une présence, un compagnon, la lune, un écho, une promesse simple. Elle déteste la pitié et les laisses.', aime:['vivant','musique','brillant'], deteste:['effrayant'], besoins:[{ n:'retrouver la nuit et la lune, ce qui donnait envie de hurler', i:'Vers quoi hurle-t-on, d’habitude ?', r:/lune|etoile(?! de mer)|montagne|foret|nuit|neige|flocon|sapin|falaise|colline|aurore|comete|ciel|chouette|telescope/ }, { n:'ne plus être seule : un compagnon de route, sans laisse ni pitié', i:'Une meute commence à deux.', r:/loup|louve|louveteau|chien|chiot|husky|renard|ami|amie|copain|copine|meute|compagnon|corbeau|ours|cerf|famille|avec toi|ensemble/ }, { n:"entendre qu'on lui répond : un écho, une voix, une musique, quelqu'un qui hurle avec elle", i:'Elle a surtout peur du silence après.', r:/echo|musique|trompette|guitare|grotte|cor|flute|chant\w*|voix|tambour|haut parleur|enceinte|megaphone|micro(?! onde)|hurl\w*|aou+h?|ahou+|awou+|cloche|sifflet|violon|piano|radio|telephone|harmonica|saxophone|orchestre|repond\w*|ecoute\w*/ }], merci:'… Écoute. Tu entends ? Quelqu’un a répondu.' },
  silence:{ corps:'silence', nom:'Le Silence', emo:'neutre', dit:'…', envie:'recevoir enfin un mot à lui', secret:'Le Silence, ancien ennemi. Au début il répond presque sans mots : « … », un mot, puis des phrases de plus en plus longues à mesure qu’il fait confiance. Il volait les mots parce qu’on ne lui en a jamais offert. Le touchent : un nom, une amitié, une berceuse, le pardon, être choisi. À la fin, il rend au monde tous ses mots.', aime:['doux','musique','vivant'], deteste:['effrayant'], besoins:[{ n:"recevoir un nom ou un mot qui ne soit qu'à lui", i:'Personne ne lui a jamais donné de nom.', r:/livre|lettre|crayon|stylo|plume|dictionnaire|nom|appel\w*|prenom|badge|etiquette|carnet|cahier|alphabet|mot|poeme|papier|feuille|encre|pancarte|panneau|enveloppe|machine a ecrire/ }, { n:"être pardonné ou choisi comme ami malgré ce qu'il a fait", i:'Il s’attend à ce que tu lui en veuilles.', r:/coeur|ami|amie|copain|copine|calin|amitie|pardon\w*|excus\w*|desole|fleur|rose|bouquet|main|chat|chaton|chien|peluche|nounours|doudou|gateau|cadeau|bisou|colombe|bague/ }, { n:'entendre un son doux qui a justement besoin de silence autour', i:'Certaines musiques ont besoin de lui.', r:/musique|berceuse|guitare|piano|coquillage|clochette|cloche|oiseau|rouge gorge|rossignol|neige|flocon|violon|violoncelle|boite a musique|harpe|flute|harmonica|vent|pluie|carillon|hibou|chouette|mer|ruisseau/ }], merci:'Pour… moi ? Alors je peux rendre les autres.' }
};
const PAGES = [
  { titre:'Le trou', pal:'aube', par:1, texte:'Le monde a perdu ses mots, et ses lampes se sont éteintes. Toi, tu sais encore nommer les choses.', indice:'Il manque un morceau de sol. Écris quelque chose de long et de solide, puis pose-le au-dessus du trou.',
    m:[['sol',7],['gouffre',6],['sol',7]] },
  { titre:'Trop haut', pal:'aube', par:1, texte:'La falaise n’a pas été prévue pour les petites flammes.', indice:'Grimper, rebondir, s’envoler : les trois marchent.',
    m:[['sol',8],['mur',5],['sol',7]] },
  { titre:'De l’eau', pal:'maree', par:1, texte:'Tu es une flamme. Voici de l’eau. Tu vois le problème.', indice:'Ce qui flotte se pilote avec E. Ce qui est très froid change l’eau elle-même.',
    m:[['sol',7],['eau',11],['sol',7]] },
  { titre:'Ça pique', pal:'jardin', par:1, texte:'Ces ronces poussent depuis qu’on a oublié le mot jardinier.', indice:'Les ronces craignent ce qui coupe, ce qui brûle et ce qui broute.',
    m:[['sol',8],['ronces'],['sol',7]] },
  { titre:'Pas assez lourd', pal:'aube', par:1, texte:'La dalle ouvre la porte, mais elle attend quelqu’un d’important.', indice:'Pense à très lourd, et pose-le sur la dalle.',
    m:[['sol',7],['plaque',8],['sol',7]] },
  { titre:'Averse de virgules', pal:'maree', par:1, texte:'Il pleut de la ponctuation. Trop longtemps dessous et tu t’éteins.', indice:'Il existe un objet fait exactement pour ça. Attrape-le avec E et avance avec.',
    m:[['sol',7],['pluie',16],['sol',7]] },
  { titre:'Le chat', pal:'jardin', par:1, texte:'Il dort en travers du chemin. Il n’a pas l’intention d’en discuter.', indice:'Un chat, ça s’achète avec un bon repas. Ou ça s’effraie.',
    m:[['sol',8],['bete','chat','mangeable','Ronfle… J’ai faim, même en dormant.'],['sol',7]] },
  { titre:'La clé perchée', pal:'nuit', par:1, texte:'Quelqu’un a rangé la clé là où personne ne la chercherait.', indice:'La clé est en métal. Sinon, monte la chercher.',
    m:[['sol',7],['cle'],['sol',7]] },
  { titre:'Fissures', pal:'aube', par:2, texte:'Un trou, puis un mur. Le mur a l’air fatigué.', indice:'Un pont d’abord. Ensuite, de quoi casser : une explosion, un outil, ou quelque chose de lourd qui roule.',
    m:[['sol',7],['gouffre',5],['sol',7],['roc'],['sol',7]] },
  { titre:'Page noire', pal:'nuit', nuit:true, par:3, texte:'On a renversé l’encre. Il faut avancer sans voir la suite.', indice:'Commence par faire de la lumière, tu verras mieux de quoi tu as besoin.',
    m:[['sol',7],['gouffre',6],['sol',6],['mur',4],['sol',6],['eau',8],['sol',7]] },
  { titre:'Le géant qui pleure', pal:'maree', par:2, texte:'Ses larmes tombent sur tout le vallon. Personne ne lui a jamais demandé pourquoi.', indice:'Protège-toi de la pluie, puis apporte-lui quelque chose de doux, ou joue-lui un air.',
    m:[['sol',7],['pluie',12],['sol',4],['bete','geant','doux musique','Plus personne ne connaît mon nom.'],['sol',7]] },
  { titre:'Le Silence', pal:'silence', silence:1.05, par:4, texte:'Il efface tout ce qui a été dit. Il arrive derrière toi. Écris vite.', indice:'Le temps ralentit quand tu écris. Prépare des mots courts que tu connais bien.',
    m:[['sol',10],['gouffre',6],['sol',7],['mur',4],['sol',7],['eau',9],['sol',7],['ronces'],['sol',9]] },
  // Chapitre 2 : les contraintes
  { titre:'Ni pont ni ailes', pal:'aube', par:1, texte:'Quelqu’un a barré les solutions faciles au stylo rouge.', indice:'Des nuages, un arc-en-ciel, une tyrolienne… il reste du monde.', regle:{ txt:'Interdit : ponts, planches et tout ce qui vole.', mots:'pont passerelle planche poutre pontlevis viaduc route'.split(' '), pouv:['vole','ballon'] },
    m:[['sol',7],['gouffre',8],['sol',7]] },
  { titre:'La disparition', pal:'jardin', par:2, texte:'Il manque une lettre. La plus importante, évidemment.', indice:'Pont, haricot, tapis volant, ballon, dragon : ça existe, les mots sans e.', regle:{ txt:'Aucun mot contenant un E (é, è et ê compris).', lettre:'e' },
    m:[['sol',7],['gouffre',6],['sol',7],['mur',5],['sol',7]] },
  { titre:'La clé noyée', pal:'maree', par:2, texte:'La clé est au fond. Toi, tu restes au sec.', indice:'La clé est en métal, et tu n’as pas besoin de te mouiller pour l’attirer. Ou alors, descends à l’abri.',
    m:[['sol',7],['noyee',8.5],['sol',7]] },
  { titre:'L’arche', pal:'maree', par:2, texte:'Ici, on ne croit qu’aux êtres vivants.', indice:'Un animal nage, un autre broute. Un certain reptile fait les deux métiers.', regle:{ txt:'Seulement des êtres vivants.', seul:'vivant' },
    m:[['sol',7],['eau',10],['sol',7],['ronces'],['sol',7]] },
  { titre:'Poids plume', pal:'aube', par:3, texte:'Il faut 6 de poids sur la dalle jaune pour ouvrir la porte. Pose plusieurs choses : elles s’additionnent.', indice:'Une personne pèse 4, un chien 2, un glaçon 3. Deux personnes ou deux glaçons suffisent.', regle:{ txt:'Chaque objet doit peser 4 ou moins.', poids:4 },
    m:[['sol',7],['plaque',6],['sol',7]] },
  { titre:'Cinq lettres', pal:'nuit', par:3, texte:'L’encre coûte cher. On écrit court.', indice:'Pont, nuage, corde, arbre, bombe, épée.', regle:{ txt:'Cinq lettres maximum par mot.', lmax:5 },
    m:[['sol',7],['gouffre',6],['sol',7],['ronces'],['sol',7],['mur',5],['sol',7]] },
  { titre:'Marabout', pal:'jardin', par:3, texte:'Bout de ficelle, selle de cheval. Tu connais la chanson.', indice:'Pont finit par T, comme trampoline commence. Et E ouvre beaucoup de portes : échelle, escalier, épée.', regle:{ txt:'Chaque mot commence par la dernière lettre du précédent.', chaine:true },
    m:[['sol',7],['gouffre',6],['sol',7],['mur',5],['sol',7],['ronces'],['sol',7]] },
  { titre:'Le Voleur de mots', pal:'silence', silence:1.15, par:4, texte:'Le Silence est revenu. Il t’a bien observé, et il a pris tes mots préférés.', indice:'Prépare des mots que tu n’as presque jamais écrits.', regle:{ txt:'', vole:5 },
    m:[['sol',10],['gouffre',7],['sol',7],['eau',9],['sol',7],['mur',5],['sol',7],['roc'],['sol',9]] },
  // Chapitre 3 : les histoires. Ici on ne franchit plus, on aide.
  { titre:'Le roi qui a déjà tout', pal:'aube', par:3, texte:'Il barre la route parce qu’il n’a rien de mieux à faire. Offre-lui quelque chose, ou parle-lui.', indice:'Il a déjà l’or, les châteaux et les chevaux. Surprends-le avec une chose qu’un roi ne reçoit jamais.', m:[['sol',9],['perso','roi'],['sol',7]] },
  { titre:'La peur du noir', pal:'nuit', nuit:true, par:3, texte:'Un fantôme qui a peur du noir. Il sait que c’est ridicule, inutile de le lui dire.', indice:'De la lumière, bien sûr. Mais peut-être aussi de la compagnie.', m:[['sol',8],['gouffre',5],['sol',8],['perso','fantome'],['sol',7]] },
  { titre:'Qu’est-ce qu’un cadeau ?', pal:'maree', par:3, texte:'Ce robot a lu la définition. Il ne comprend toujours pas à quoi ça sert.', indice:'Un cadeau n’a pas besoin d’être utile. Explique-lui pourquoi tu l’as choisi.', m:[['sol',9],['perso','robot'],['sol',7]] },
  { titre:'Une étincelle', pal:'soir', par:3, texte:'Un petit dragon ne crache plus de feu depuis que quelqu’un s’est moqué de lui. Toi, le feu, tu connais.', indice:'Fais-le rire, montre-lui à quoi sert une petite flamme, et prouve-lui que tu crois en lui.', m:[['sol',7],['mur',4],['sol',9],['perso','dragonnet'],['sol',7]] },
  { titre:'Le nuage trop lourd', pal:'maree', par:3, texte:'Il retient tout depuis des mois. Il aimerait bien pleuvoir, mais il n’y arrive pas.', indice:'Pour une fois, n’essaie pas de le consoler trop vite. Il cherche une bonne raison de pleurer.', m:[['sol',9],['perso','nuage'],['sol',7]] },
  { titre:'Le loup sans voix', pal:'nuit', par:3, texte:'Brume n’a pas hurlé depuis qu’elle a perdu sa meute. Elle a peur que personne ne réponde.', indice:'Une meute, ça se remplace mal. Mais ça peut recommencer avec quelqu’un.', m:[['sol',7],['eau',8],['sol',9],['perso','loup'],['sol',7]] },
  { titre:'Le dernier mot', pal:'silence', par:3, texte:'Le Silence t’attend, sans courir cette fois. S’il volait tes mots, c’est que personne ne lui en a jamais donné.', indice:'Donne-lui un mot rien que pour lui : un nom, un ami, une chanson.', m:[['sol',10],['perso','silence'],['sol',8]] },
  // Chapitre 4 : les ratures. On se bat avec des mots.
  { titre:'Première rature', pal:'cahier', par:1, texte:'Une rature, c’est un mot qui a mal tourné. Elle ne te laissera pas passer. Respire : le temps ralentit quand tu écris.', indice:'Fais-lui tomber quelque chose de lourd sur la tête. Ou envoie quelqu’un se battre pour toi.', m:[['sol',8],['combat',['rature']],['sol',7]] },
  { titre:'Taches d’encre', pal:'cahier', par:2, texte:'Ne les coupe pas. Vraiment. Ne les coupe pas.', indice:'L’encre se nettoie à l’eau et se fige au froid.', m:[['sol',8],['combat',['tache','tache']],['sol',7]] },
  { titre:'Virgules sauvages', pal:'jardin', par:2, texte:'Elles volent, elles piquent, et leurs phrases n’en finissent jamais,', indice:'Le vent les décoiffe. Une épée tenue en main marche aussi, si tu es rapide.', m:[['sol',8],['combat',['virgule','virgule','virgule']],['sol',7]] },
  { titre:'La gomme', pal:'cahier', par:2, texte:'Tout ce qu’elle touche disparaît. Tes objets, surtout.', indice:'Une explosion ne s’efface pas. Et sa bague est en métal.', m:[['sol',8],['combat',['gomme']],['sol',7]] },
  { titre:'Points d’exclamation', pal:'soir', par:3, texte:'Ils crient. Fort. Et droit sur toi !', indice:'Mets un mur entre vous, ou protège-toi avec un bouclier.', m:[['sol',9],['combat',['point','point']],['sol',7]] },
  { titre:'Récréation', pal:'cahier', par:4, texte:'Toute la classe est là. Personne ne surveille.', indice:'Une musique les fait danser, un repas les distrait. Ensuite, frappe fort.', m:[['sol',9],['combat',['rature','tache','virgule','point']],['sol',7]] },
  { titre:'La Grande Rature', pal:'nuit', par:5, texte:'Une page entière de colère. Elle fonce, elle se cogne, elle recommence.', indice:'Laisse-la foncer, saute ou recule, puis frappe quand elle voit des étoiles.', m:[['sol',10],['combat',['grande']],['sol',7]] },
  // Chapitre 5 : le monde change de règles
  { titre:'Bain de lave', pal:'lave', par:0, texte:'De la lave. Tout le monde a peur de la lave. Toi aussi, par habitude.', indice:'Rappelle-toi ce que tu es.', m:[['sol',8],['lave',14],['sol',7]] },
  { titre:'Un petit pas', pal:'espace', gravite:.3, par:1, texte:'Ici, tout pèse trois fois rien. Même les éléphants.', indice:'Garde le saut appuyé : tu iras très loin. Pour le mur, il faudra quand même un mot.', m:[['sol',7],['gouffre',9],['sol',9],['mur',7],['sol',8]] },
  { titre:'Rafales', pal:'maree', vent:true, par:2, texte:'Le vent souffle par à-coups, et toujours dans le mauvais sens.', indice:'Avance pendant les accalmies. Derrière un objet lourd, le vent ne t’atteint pas. Les choses légères, elles, s’envolent.', m:[['sol',9],['gouffre',5],['sol',20],['mur',3],['sol',8]] },
  { titre:'Sens dessus dessous', pal:'jardin', envers:true, par:3, texte:'Quelqu’un a tenu la page à l’envers. Rien d’autre n’a changé, promis.', indice:'Le bas est en haut. Tout marche comme d’habitude, c’est ta tête qu’il faut retourner.', m:[['sol',8],['gouffre',6],['sol',7],['ronces'],['sol',7],['mur',4],['sol',8]] },
  { titre:'La fonderie', pal:'lave', par:3, texte:'D’abord le feu, ensuite l’eau. Entre les deux, du monde.', indice:'La lave t’accueille, l’eau non. Tes objets, c’est l’inverse.', m:[['sol',7],['lave',9],['sol',7],['combat',['rature','gomme']],['sol',7],['eau',9],['sol',7]] },
  { titre:'Le Stylo rouge', pal:'cahier', par:3, texte:'Il a barré tes solutions, volé tes facilités et raturé le monde. Il déteste les répétitions.', indice:'Regarde ce qu’il craint, en haut. Une chose différente à chaque fois. Le mieux, c’est quand il est planté dans le sol.', m:[['sol',10],['combat',['stylo']],['sol',9]] },
  // Chapitre 6 : les jeux de mots. C'est l'orthographe qui fait la règle.
  { titre:'Ça rime', pal:'soir', par:3, texte:'Le poète du village a été clair : tout doit finir pareil, sinon il pleure.', indice:'Pont, ballon, avion, lion, savon… Et une bête qui vole et crache du feu.', regle:{ txt:'Chaque mot doit finir par le son « on ».', rime:'on' },
    m:[['sol',7],['gouffre',7],['sol',7],['ronces'],['sol',7],['mur',5],['sol',7]] },
  { titre:'Boule de neige', pal:'maree', par:3, texte:'Ça commence petit. Ça ne le reste pas.', indice:'Commence par le mot le plus court possible. Un pont fait 4 lettres, une hache 5, une échelle 7.', regle:{ txt:'Chaque mot doit être plus long que le précédent.', monte:true },
    m:[['sol',7],['gouffre',6],['sol',7],['ronces'],['sol',7],['mur',5],['sol',7]] },
  { titre:'Une seule voyelle', pal:'jardin', par:3, texte:'Les autres voyelles sont parties en vacances. Ensemble, évidemment.', indice:'Pont n’a que des O, canard n’a que des A, épée n’a que des E. L’Y compte aussi.', regle:{ txt:'Une seule voyelle par mot. Elle peut se répéter.', voyelle:true },
    m:[['sol',7],['gouffre',6],['sol',7],['ronces'],['sol',7],['eau',9],['sol',7]] },
  { titre:'Jamais deux fois', pal:'aube', par:3, texte:'L’imprimeur n’a qu’un exemplaire de chaque lettre. Il y tient.', indice:'Corde, avion, barque, glaçon, pioche : que des lettres différentes.', regle:{ txt:'Dans un mot, aucune lettre ne revient deux fois.', unique:true },
    m:[['sol',7],['mur',4],['sol',7],['eau',9],['sol',7],['roc'],['sol',7]] },
  { titre:'La boîte à mots', pal:'cahier', par:3, texte:'Il ne reste que cinq mots au fond de la boîte. Il va falloir faire avec.', indice:'Un seul nage. Deux sont assez lourds pour la dalle, mais le géant attend l’un des deux.', regle:{ txt:'', boite:['canard', 'enclume', 'piano', 'banane', 'clown'] },
    m:[['sol',7],['eau',9],['sol',7],['plaque',8],['sol',7],['bete','geant','musique','On m’avait promis un concert.'],['sol',7]] },
  { titre:'Encre à usage unique', pal:'nuit', par:2, texte:'Chaque lettre écrite disparaît de l’alphabet. Pour toute la page.', indice:'Des mots courts, et pas de lettre en commun. Pont, puis hache, par exemple.', regle:{ txt:'Les lettres utilisées disparaissent.', encre:true },
    m:[['sol',7],['gouffre',6],['sol',7],['ronces'],['sol',8]] },
  { titre:'Dans le mille', pal:'jardin', par:2, texte:'Ces portes ne s’ouvrent qu’à ceux qui savent viser.', indice:'Prends un objet léger avec E, puis E encore pour le lancer. Si c’est haut, lance en plein saut.',
    m:[['sol',7],['cible',2],['sol',4],['gouffre',6],['sol',5],['cible',4],['sol',7]] },
  { titre:'Le Point final', pal:'nuit', par:4, texte:'Il termine toutes les phrases, et il a faim. Très faim.', indice:'Il avale tout, alors choisis bien son repas : explosif, coupant, brûlant, glacé ou très lourd. Les gâteaux le soignent.', regle:{ txt:'Il avale tout. Jamais deux fois le même plat.' },
    m:[['sol',10],['combat',['final']],['sol',9]] }
];
// La page du jour : la même pour tout le monde, tirée de la date.
const BAC = (al, e, k = 1) => [() => ['gouffre',e(5,7 + Math.round(k * 1.5))], () => ['mur',e(3,5 + Math.round(k))], () => ['eau',e(7,11 + Math.round(k))], () => ['ronces'], () => ['plaque',e(6,10 + Math.round(k * 2))], () => ['pluie',e(11,15 + Math.round(k))],
  () => al() < .5 ? ['bete','chat','mangeable','J’ai faim.'] : ['bete','geant','doux musique','Je me sens seul.'], () => ['cle'], () => ['roc'], () => ['noyee',e(6,9)]];
// Le mode sans fin : une page après l'autre, de plus en plus chargée.
function pageInfinie(k) {
  const al = Math.random, e = (a, b) => a + Math.floor(al() * (b - a + 1)), bac = [...BAC(al, e, Math.min(2, k / 8)), () => ['lave',e(7,12)], () => ['combat', [['rature'],['tache'],['virgule','virgule'],['point'],['gomme'],['rature','virgule']][e(0, Math.min(5, 1 + k))]], () => ['combat', [['rature','tache','mini','virgule'][e(0,3)]]]], n = k < 3 ? 1 : k < 9 ? 2 : 3, m = [['sol',7]];
  for (let i = 0; i < n; i++) { m.push(bac.splice(e(0, bac.length - 1), 1)[0]()); m.push(['sol',7]); }
  return { id:null, infini:true, titre:`Page ${k + 1}`, pal:['aube','maree','jardin','nuit','soir'][k % 5], par:n, texte:'', indice:'Garde tes mots les plus polyvalents pour la fin.', m };
}
function pageDuJour(d) {
  let g = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const cleJour = g, al = () => { g = (g * 1664525 + 1013904223) % 4294967296; return g / 4294967296; };
  for (let i = 0; i < 5; i++) al();
  const e = (a, b) => a + Math.floor(al() * (b - a + 1));
  const bac = BAC(al, e);
  const m = [['sol',7]], n = 3 + (al() < .4 ? 1 : 0);
  for (let i = 0; i < n; i++) { m.push(bac.splice(e(0, bac.length - 1), 1)[0]()); m.push(['sol',7]); }
  const regle = [null, null, { txt:'Rien qui vole aujourd’hui.', pouv:['vole','ballon'] }, { txt:'Sept lettres maximum par mot.', lmax:7 }, { txt:'Aucun mot contenant un A.', lettre:'a' }][e(0,4)];
  return { regle, id:'jour' + cleJour, titre:'Page du ' + d.toLocaleDateString('fr-FR', { day:'numeric', month:'long' }), pal:['aube','maree','jardin','nuit'][e(0,3)], par:n,
    texte:'Une page tirée de la date. Demain, elle sera remplacée.', indice:'Prends les obstacles un par un : chacun se règle avec un seul mot.', m };
}
// Une page écrite par Claude : on ne garde que ce que le moteur sait construire.
function validerPage(o) {
  if (!o || !Array.isArray(o.m)) return null;
  const lim = { gouffre:[4,9], mur:[2,6], eau:[6,13], pluie:[8,18], plaque:[4,14], noyee:[6,10], lave:[6,14], cible:[2,4] }, m = [['sol',7]];
  for (const x of o.m.slice(0, 7)) {
    if (!Array.isArray(x)) continue;
    const [t, a, b, c] = x;
    if (lim[t]) m.push([t, Math.round(Math.min(lim[t][1], Math.max(lim[t][0], +a || lim[t][0])))]);
    else if (t === 'ronces' || t === 'roc' || t === 'cle') m.push([t]);
    else if (t === 'bete') { const v = String(b || '').split(/\s+/).filter(k => ETIQ.includes(k)); m.push(['bete', a === 'chat' ? 'chat' : 'geant', v.length ? v.join(' ') : 'doux', String(c || '…').slice(0, 90)]); }
    else if (t === 'combat') { const l = (Array.isArray(a) ? a : [a]).filter(k => Object.hasOwn(ENN, k) && k !== 'mini').slice(0, 4); if (!l.length) continue; m.push(['combat', l]); }
    else if (t === 'perso' && typeof a === 'string' && Object.hasOwn(HISTOIRES, a)) m.push(['perso', a]);
    else if (t === 'perso' && a && typeof a === 'object') m.push(['perso', { corps:PERSOS[a.corps] ? a.corps : 'fantome', nom:String(a.nom || 'Quelqu’un').slice(0, 24), dit:String(a.dit || '…').slice(0, 110), envie:String(a.envie || 'un peu de compagnie').slice(0, 120), secret:String(a.secret || '').slice(0, 260), besoins:(Array.isArray(a.besoins) && a.besoins.length > 2 ? a.besoins.slice(0, 3).map(x => String(x && x.n || x)) : ['être écouté', 'recevoir une chose qui lui ressemble', 'rire ou s’émouvoir']).map((n, i) => ({ n:n.slice(0, 120), i:'Demande-toi ce qui lui manque vraiment.', r:[/ami|calin|coeur|ecoute|chien|chat/, /livre|musique|guitare|fleur|lampe/, /canard|gateau|blague|clown|peluche/][i] })), emo:'triste', aime:['doux','musique','mangeable'], deteste:['effrayant'], merci:'Merci. Vraiment.' }]);
    else continue;
    m.push(['sol',7]);
  }
  if (m.length < 3) return null;
  const q = o.regle || {}, regle = /^[a-z]$/.test(q.lettre) ? { txt:`Aucun mot contenant un ${q.lettre.toUpperCase()}.`, lettre:q.lettre } : +q.lmax >= 5 && +q.lmax <= 9 ? { txt:`${+q.lmax} lettres maximum par mot.`, lmax:+q.lmax } : q.seul === 'vivant' ? { txt:'Seulement des êtres vivants.', seul:'vivant' } : q.sansVol ? { txt:'Rien qui vole.', pouv:['vole','ballon'] } : null;
  return { regle, id:null, titre:String(o.titre || 'Page inventée').slice(0, 40), pal:PALETTES[o.pal] ? o.pal : 'jardin', nuit:!!o.nuit, par:(m.length - 1) / 2,
    texte:String(o.texte || '').slice(0, 180), indice:String(o.indice || 'Un obstacle, un mot.').slice(0, 180), m };
}

const lettresDe = t => t.replace(/[^a-z]/g, '');
// Pourquoi ce mot est refusé ici, ou null.
function refus(s, w) {
  const r = w.page.regle; if (!r) return null;
  const nu = t => sansAccent(t).replace(/^(un|une|des|le|la|les|l|du|de la|d) /, ''), noms = [s.cle, nu(s.nom)];
  if (r.mots && noms.some(n => n.split(' ').some(m => r.mots.includes(m) || r.mots.includes(m.replace(/s$/, ''))))) return 'Barré au stylo rouge. Autre chose ?';
  if (r.pouv && s.pouv.some(p => r.pouv.includes(p))) return 'Rien qui vole, on a dit.';
  if (r.lettre && noms.some(n => n.includes(r.lettre))) return `Il y a un ${r.lettre.toUpperCase()} dans ce mot.`;
  if (r.lmax && noms.some(n => n.replace(/ /g, '').length > r.lmax)) return `Trop long : ${r.lmax} lettres maximum.`;
  if (r.seul && !s.tags.includes(r.seul)) return 'Ça ne respire pas, ça.';
  if (r.poids) { const p = corps(s, 0, 0).poids; if (p > r.poids) return `Trop lourd : ça pèse ${nbr(p)}, et la limite est ${r.poids}.`; }
  if (r.chaine && w.mots.length) { const d = w.mots.at(-1).at(-1); if (s.cle[0] !== d) return `Il faut un mot en ${d.toUpperCase()}.`; }
  if (r.rime && !/(on|om|ont|ond|onc|ong|omb)$/.test(s.cle.replace(/s$/, ''))) return 'Ça ne rime pas en « on ».';
  if (r.monte && w.mots.length && lettresDe(s.cle).length <= lettresDe(w.mots.at(-1)).length) return `Trop court : il faut plus de ${lettresDe(w.mots.at(-1)).length} lettres.`;
  if (r.voyelle && new Set(s.cle.match(/[aeiouy]/g)).size > 1) return `Trop de voyelles : ${[...new Set(s.cle.match(/[aeiouy]/g))].join(', ').toUpperCase()}.`;
  if (r.unique) { const l = lettresDe(s.cle), d = [...l].find((c, i) => l.indexOf(c) !== i); if (d) return `Il y a plusieurs ${d.toUpperCase()} dans ce mot.`; }
  if (r.boite) { const n = r.boite.find(b => noms.includes(b)); if (!n) return 'Ce mot n’est pas dans la boîte.'; if (w.mots.includes(n)) return 'Celui-là, tu l’as déjà sorti de la boîte.'; }
  if (r.encre) { const u = new Set(w.mots.map(lettresDe).join('')), l = [...new Set(lettresDe(s.cle))].filter(c => u.has(c)); if (l.length) return `Plus d’encre pour : ${l.join(', ').toUpperCase()}.`; }
  if (w.page.voles && noms.some(n => w.page.voles.some(v => n === v || n.split(' ').includes(v)))) return 'Ce mot-là, le Silence te l’a volé.';
  return null;
}
const SUCCES = {
  jardin:['Main verte','Arroser une plante'], boing:['Trampoline collectif','Faire rebondir un être vivant'], gel:['Patinoire','Geler un plan d’eau'],
  boum:['Réaction en chaîne','Une explosion qui en déclenche une autre'], haut:['Hors de la page','Monter vraiment très haut'], papier:['Autodafé','Marcher sur du papier'],
  tonne:['Le poids des mots','Poser quelque chose de monumental'], dragon:['Sans selle','Voler sur le dos d’un être vivant'], ami:['Diplomate','Offrir à une bête ce qu’elle voulait'],
  peur:['Mauvaise réputation','Faire fuir une bête'], zip:['Sur le fil','Descendre un câble'], triple:['Mot-valise','Franchir trois obstacles avec un seul mot'],
  course:['Marathonien','Atteindre la page 10 en mode Sans fin'], cancre:['Têtu','S’éteindre dix fois sur la même page'],
  lave:['Bain moussant','Se rappeler qu’on est une flamme'], premier:['Correction','Vaincre une première rature'], division:['Mauvaise idée','Couper une tache en deux'], bestiaire:['Relecture complète','Vaincre chaque sorte de rature'], stylo:['Vingt sur vingt','Battre le Stylo rouge'], arene:['Dernier mot debout','Tenir cinq vagues dans l’arène'],
  portail:['Raccourci','Passer par un portail'], parole:['Beau parleur','Toucher quelqu’un rien qu’en lui parlant'], fin:['Soit','Donner au Silence son premier mot'],
  boutsardine:['Bien conservé','Un secret, au fond de la boîte'],
  point:['Fin de phrase','Faire éclater le Point final'], mille:['Œil de lynx','Toucher une cible en plein vol'],
  chaudron:['Apprenti','Réussir dix mélanges au chaudron'], alchimie:['Grand alchimiste','Trouver tout ce que cache le chaudron'], magie:['Formule','Prononcer un premier mot magique'], grimoire:['Grimoire complet','Connaître tous les mots magiques'],
  neuf:['Néologue','Faire inventer dix mots à Claude'], lexique:['Lexicographe','Cinquante mots dans la collection'], boss:['Le dernier mot','Battre le Voleur de mots'],
  double:['En l’air','Sauter une deuxième fois, sans rien sous les pieds'], pietine:['Point à la ligne','Sauter sur la tête d’une rature'], sommet:['Au sommet','Terminer l’ascension'], premot:['Le premier mot','Rallumer le ciel'], cent:['Cent mètres','Monter à cent mètres dans la tour'], intact:['Sans une rature','Finir une page d’ascension sans s’éteindre'], tresor:['Enlumineur','Trouver les trois enluminures d’une page'], elegance:['Tiré à quatre épingles','Porter quelque chose dans chaque rayon']
};

PAGES.push(...PLANS);
PAGES.forEach((q, i) => { q.eti = 1; if (i < 20) q.lettre = { i, c:PHRASE[i] }; if (i >= 20 && i < 27) q.regle = { txt:'Trois envies cachées à deviner. Un cœur chacune.' }; });
// Les temps à battre, en soixantièmes de seconde : or, argent, bronze.
const longueur = p => p.m.reduce((a, [t, n]) => a + (t === 'mur' ? 0 : typeof n === 'number' && t !== 'cible' ? n + (t === 'plaque' ? 0 : t === 'noyee' ? 6.9 : 0) : { ronces:4.4, roc:3.8, cle:16.5, combat:15.9, cible:11.9 }[t] || 7), 0);
const cibles = p => { if (p.plan) return p.or ? [p.or * 60, p.or * 96, p.or * 160] : null; if (p.libre || p.infini || p.m.some(k => k[0] === 'perso')) return null; const o = longueur(p) * U / 3.5 * 1.2 / (p.vent ? .6 : 1) + p.par * 80 + 50 + p.m.reduce((a, k) => a + (k[0] === 'combat' ? k[1].reduce((b, t) => b + (ENN[t].boss ? 1500 : 240), 0) : 0), 0); return [o, o * 1.6, o * 2.6]; };
const medaille = (p, t) => { const c = cibles(p); return !c || !t ? -1 : t <= c[0] ? 0 : t <= c[1] ? 1 : t <= c[2] ? 2 : -1; };

// L'arène : des vagues de plus en plus fournies, au même endroit.
const pageArene = () => ({ id:null, infini:true, arene:true, titre:'Vague 1', pal:'cahier', par:99, texte:'', indice:'Garde de l’encre pour la suite, et varie tes armes.', m:[['sol',9],['combat',['rature']],['sol',7]] });
function listeVague(n) { if (n % 5 === 4) return n > 8 ? ['grande','virgule'] : ['grande']; const s = ['rature','tache','virgule','point','gomme'].slice(0, 2 + Math.min(3, n)), l = []; for (let i = 0; i < Math.min(6, 1 + Math.ceil(n * .7)); i++) l.push(s[Math.floor(Math.random() * s.length)]); return l; }
