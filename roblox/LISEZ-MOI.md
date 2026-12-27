# Soit, version Roblox

Créé par Noah Himbert. © 2026, tous droits réservés.

Ce dossier est indépendant du site : rien ici n'est utilisé par le jeu web.

- `Soit-Roblox.rbxl` : le jeu, à ouvrir dans Roblox Studio.
- `src/partage` : pages, plan et réglages. `src/serveur` : mots, règles, objets, monde. `src/client` : écran et caméra.
- Le monde se construit au lancement : dans Studio, la scène est vide tant qu'on n'a pas cliqué sur Jouer.

## Refaire le fichier
1. Dictionnaire (après une modification des mots du site) : `node roblox/outils/exporter.cjs` (paquets npm `earcut` et `an-array-of-french-words`).
2. Essais, depuis `roblox/` : `lune run outils/essais.luau` (traverse chaque page et fait apparaître chaque mot).
   Lettres du titre (rarement) : `python3 outils/titre.py` depuis `roblox/`.
3. Fichier : `rojo build default.project.json -o Soit-Roblox.rbxl`.
