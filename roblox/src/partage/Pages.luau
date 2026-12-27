-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- Les vingt pages de la version Roblox. m = les morceaux, de gauche à droite (longueurs en unités du jeu web).
local PALETTES = {
	aube = { ciel = "ffd03a", soleil = "fff1a8", loin = "ffae34", mi = "f26a34", sol = "3a1033", herbe = "e8402f", eau = "2f7fd0" },
	maree = { ciel = "9be8da", soleil = "e9fff4", loin = "5cc3cb", mi = "2583a6", sol = "0f2748", herbe = "ff7d5c", eau = "1657b8" },
	jardin = { ciel = "ffbfd0", soleil = "fff0f0", loin = "ff8dab", mi = "cb447f", sol = "3d1042", herbe = "43a85f", eau = "3d6fe0" },
	nuit = { ciel = "3a2a86", soleil = "cfc4ff", loin = "513bb0", mi = "2a1d66", sol = "120a30", herbe = "ff8fb0", eau = "2f6fd0" },
	soir = { ciel = "ffa06a", soleil = "ffeaa6", loin = "f77f55", mi = "bd3f62", sol = "2c1140", herbe = "ffcc2e", eau = "5a4fd0" },
	silence = { ciel = "eceaf0", soleil = "ffffff", loin = "d3d0dc", mi = "a9a4b8", sol = "1d1926", herbe = "e8402f", eau = "5a5670" },
	blanche = { ciel = "f4efe4", soleil = "ffffff", loin = "e6dfd0", mi = "d5ccb9", sol = "241229", herbe = "e8402f", eau = "2f6fd0" },
}

-- Les personnages : leur texte, ce qu'ils aiment, et trois envies à combler.
local PERSOS = {
	roi = { nom = "Le roi Déjà", dessin = "roi", dit = "Un château ? J’en ai neuf. L’or ? J’en fais des pantoufles. Je m’ennuie…", merci = "Ça alors. Celui-là, je ne l’avais pas.", aime = "vivant musique mangeable doux",
		indices = { "Quand a-t-il ri pour la dernière fois ?", "Il n’a jamais connu les petites choses toutes bêtes.", "Personne ne joue jamais avec lui." } },
	fantome = { nom = "Pénombre", dessin = "fantome", dit = "Q-qui est là ? Je hante ici, mais… tu veux bien rester un peu ?", merci = "Oh. Il fait déjà moins noir, non ?", aime = "doux musique brillant",
		indices = { "Il y a trop de noir autour de lui.", "Le noir, à deux, ce n’est plus pareil.", "Comment fait-on pour s’endormir, chez les vivants ?" } },
	robot = { nom = "K-7", dessin = "robot", dit = "CADEAU : objet transféré sans paiement. Fonction : inconnue. Peux-tu démontrer ?", merci = "Utilité : 0 %. Envie de le garder : 100 %. Intéressant.", aime = "doux musique vivant",
		indices = { "Et si l’objet ne servait à rien du tout ?", "Qu’est-ce qui ferait plaisir à un robot, à lui et pas à un autre ?", "On n’offre pas un objet, on offre quoi, au juste ?" } },
	loup = { nom = "Brume", dessin = "loup", dit = "Avant, je hurlais et toute la montagne répondait. Maintenant je me tais. C’est plus simple.", merci = "… Écoute. Tu entends ? Quelqu’un a répondu.", aime = "vivant musique brillant",
		indices = { "Vers quoi hurle-t-on, d’habitude ?", "Une meute commence à deux.", "Elle a surtout peur du silence après." } },
	silence = { nom = "Le Silence", dessin = "fantome", teinte = "3a3046", dit = "…", merci = "Pour… moi ? Alors je peux rendre les autres.", aime = "doux musique vivant",
		indices = { "Personne ne lui a jamais donné de nom.", "Il s’attend à ce que tu lui en veuilles.", "Certaines musiques ont besoin de lui." } },
}

local PAGES = {
	{ titre = "Le trou", pal = "aube", texte = "Le monde a perdu ses mots, et ses lampes se sont éteintes. Toi, tu sais encore nommer les choses.", indice = "Il manque un morceau de sol. Écris quelque chose de long et de solide.", m = { { "sol", 7 }, { "gouffre", 6 }, { "sol", 7 } } },
	{ titre = "Trop haut", pal = "aube", texte = "La falaise n’a pas été prévue pour les petites flammes.", indice = "Grimper, rebondir, s’envoler : les trois marchent.", m = { { "sol", 8 }, { "mur", 5 }, { "sol", 7 } } },
	{ titre = "De l’eau", pal = "maree", texte = "Tu es une flamme. Voici de l’eau. Tu vois le problème.", indice = "Ce qui flotte t’emmène en face. Ce qui est très froid change l’eau elle-même.", m = { { "sol", 7 }, { "eau", 11 }, { "sol", 7 } } },
	{ titre = "Ça pique", pal = "jardin", texte = "Ces ronces poussent depuis qu’on a oublié le mot jardinier.", indice = "Les ronces craignent ce qui coupe, ce qui brûle et ce qui broute.", m = { { "sol", 8 }, { "ronces" }, { "sol", 7 } } },
	{ titre = "Pas assez lourd", pal = "aube", texte = "La dalle ouvre la porte, mais elle attend quelqu’un d’important.", indice = "Pense à très lourd. Et si ça ne suffit pas, ajoute autre chose : les poids s’additionnent.", m = { { "sol", 7 }, { "plaque", 8 }, { "sol", 7 } } },
	{ titre = "Averse de virgules", pal = "maree", texte = "Il pleut de la ponctuation. Trop longtemps dessous et tu t’éteins.", indice = "Il existe un objet fait exactement pour ça.", m = { { "sol", 7 }, { "pluie", 24 }, { "sol", 7 } } },
	{ titre = "Le chat", pal = "jardin", texte = "Il dort en travers du chemin. Il n’a pas l’intention d’en discuter.", indice = "Un chat, ça s’achète avec un bon repas. Ou ça s’effraie.", m = { { "sol", 8 }, { "bete", "chat", "mangeable", "Ronfle… J’ai faim, même en dormant." }, { "sol", 7 } } },
	{ titre = "La clé perchée", pal = "nuit", texte = "Quelqu’un a rangé la clé là où personne ne la chercherait.", indice = "La clé est en métal. Sinon, monte la chercher.", m = { { "sol", 7 }, { "cle" }, { "sol", 7 } } },
	{ titre = "Fissures", pal = "aube", texte = "Un trou, puis un mur. Le mur a l’air fatigué.", indice = "Un pont d’abord. Ensuite, de quoi casser : une explosion, un outil, ou quelque chose de lourd qui roule.", m = { { "sol", 7 }, { "gouffre", 5 }, { "sol", 7 }, { "roc" }, { "sol", 7 } } },
	{ titre = "Page noire", pal = "nuit", nuit = true, texte = "On a renversé l’encre. Il faut avancer sans voir la suite.", indice = "Commence par faire de la lumière, tu verras mieux de quoi tu as besoin.", m = { { "sol", 7 }, { "gouffre", 6 }, { "sol", 6 }, { "mur", 4 }, { "sol", 6 }, { "eau", 8 }, { "sol", 7 } } },
	{ titre = "Le géant qui pleure", pal = "maree", texte = "Ses larmes tombent sur tout le vallon. Personne ne lui a jamais demandé pourquoi.", indice = "Protège-toi de la pluie, puis apporte-lui quelque chose de doux, ou joue-lui un air.", m = { { "sol", 7 }, { "pluie", 20 }, { "sol", 4 }, { "bete", "geant", "doux musique", "Plus personne ne connaît mon nom." }, { "sol", 7 } } },
	{ titre = "Le roi qui a déjà tout", pal = "aube", texte = "Il barre la route parce qu’il n’a rien de mieux à faire. Offre-lui trois choses.", indice = "Il a déjà l’or, les châteaux et les chevaux. Surprends-le avec ce qu’un roi ne reçoit jamais.", m = { { "sol", 9 }, { "perso", "roi" }, { "sol", 7 } } },
	{ titre = "Ni pont ni ailes", pal = "aube", texte = "Quelqu’un a barré les solutions faciles au stylo rouge.", indice = "Des nuages, un arc-en-ciel, une tyrolienne… il reste du monde.", regle = { txt = "Interdit : ponts, planches et tout ce qui vole.", mots = { "pont", "passerelle", "planche", "poutre", "pontlevis", "viaduc", "route", "ponton" }, pouv = { "vole", "ballon" } }, m = { { "sol", 7 }, { "gouffre", 8 }, { "sol", 7 } } },
	{ titre = "La peur du noir", pal = "nuit", nuit = true, texte = "Un fantôme qui a peur du noir. Il sait que c’est ridicule, inutile de le lui dire.", indice = "De la lumière, bien sûr. Mais peut-être aussi de la compagnie.", m = { { "sol", 8 }, { "gouffre", 5 }, { "sol", 8 }, { "perso", "fantome" }, { "sol", 7 } } },
	{ titre = "La disparition", pal = "jardin", texte = "Il manque une lettre. La plus importante, évidemment.", indice = "Pont, haricot, tapis volant, ballon, dragon : ça existe, les mots sans e.", regle = { txt = "Aucun mot contenant un E (é, è et ê compris).", lettre = "e" }, m = { { "sol", 7 }, { "gouffre", 6 }, { "sol", 7 }, { "mur", 5 }, { "sol", 7 } } },
	{ titre = "Qu’est-ce qu’un cadeau ?", pal = "maree", texte = "Ce robot a lu la définition. Il ne comprend toujours pas à quoi ça sert.", indice = "Un cadeau n’a pas besoin d’être utile.", m = { { "sol", 9 }, { "perso", "robot" }, { "sol", 7 } } },
	{ titre = "L’arche", pal = "maree", texte = "Ici, on ne croit qu’aux êtres vivants.", indice = "Un animal nage, un autre broute. Un certain reptile fait les deux métiers.", regle = { txt = "Seulement des êtres vivants.", seul = "vivant" }, m = { { "sol", 7 }, { "eau", 10 }, { "sol", 7 }, { "ronces" }, { "sol", 7 } } },
	{ titre = "Le loup sans voix", pal = "nuit", texte = "Brume n’a pas hurlé depuis qu’elle a perdu sa meute. Elle a peur que personne ne réponde.", indice = "Une meute, ça se remplace mal. Mais ça peut recommencer avec quelqu’un.", m = { { "sol", 7 }, { "eau", 8 }, { "sol", 9 }, { "perso", "loup" }, { "sol", 7 } } },
	{ titre = "Cinq lettres", pal = "soir", texte = "L’encre coûte cher. On écrit court.", indice = "Pont, nuage, corde, arbre, bombe, épée.", regle = { txt = "Cinq lettres maximum par mot.", lmax = 5 }, m = { { "sol", 7 }, { "gouffre", 6 }, { "sol", 7 }, { "ronces" }, { "sol", 7 }, { "mur", 5 }, { "sol", 7 } } },
	{ titre = "Le dernier mot", pal = "silence", texte = "Le Silence t’attend. S’il volait tes mots, c’est que personne ne lui en a jamais donné.", indice = "Donne-lui un mot rien que pour lui : un nom, un ami, une chanson.", m = { { "sol", 10 }, { "perso", "silence" }, { "sol", 14 } } },
}

-- la scène du menu : où elle se trouve dans le monde
local ACCUEIL = { X = -1200, Y = 0 }

return { ACCUEIL = ACCUEIL, PALETTES = PALETTES, PERSOS = PERSOS, PAGES = PAGES }
