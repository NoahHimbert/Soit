-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- Les nombres qui règlent le jeu. Tout ce qui se change souvent est ici.
return {
	U = 4, -- une unité du jeu web = 4 studs
	LARGE = 16, -- largeur du chemin (profondeur), en studs
	SAUT = 7, -- hauteur de saut utile, en studs
	OBJETS_MAX = 5, -- objets posés en même temps par joueur
	DUREE_OBJET = 75, -- secondes avant qu'un objet disparaisse
	DUREE_OUVERT = 60, -- secondes avant qu'un obstacle résolu se referme (jamais si quelqu'un est à côté)
	ATTENTE = 1.2, -- secondes entre deux mots
	LETTRES_MAX = 40,
	PLUIE_VIE = 3.5, -- secondes sous la pluie avant de s'éteindre
	DUREE_ABRI = 40,
	ATTEINTE = 34, -- distance à laquelle un mot vise l'obstacle, en studs
	ECART = 360, -- vide entre deux pages : de l'une, on ne voit jamais l'autre
	MARGE = 170, -- décor de chaque côté d'une page, en studs
	BLANCHE = 150, -- longueur de la page blanche, en studs
}
