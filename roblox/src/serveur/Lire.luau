-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- Du texte tapé à la chose. Rien de ce que le joueur tape n'est jamais montré : seuls les noms de notre dictionnaire le sont.
local Dico = script.Parent.Dico
local T = require(Dico.Tables)
local COULEURS = T.couleurs

local MOTS, LISTE = {}, {}
local DESSINS = {}

local function liste(s)
	local l, vu = {}, {}
	for m in string.gmatch(s, "%S+") do
		table.insert(l, m)
		vu[m] = true
	end
	return l, vu
end

for i = 1, T.dessins do
	for ligne in string.gmatch(require(Dico["Dessins" .. i]), "[^\n]+") do
		table.insert(DESSINS, ligne)
	end
end
for i = 1, T.noms do
	for ligne in string.gmatch(require(Dico["Noms" .. i]), "[^\n]+") do
		local c = string.split(ligne, "~")
		local _, pouv = liste(c[6])
		local _, tags = liste(c[7])
		local envies = {}
		for k, v in string.split(c[8], ",") do
			envies[T.histoires[k]] = v
		end
		MOTS[c[1]] = { cle = c[1], nom = c[2], dessin = tonumber(c[3]), mat = c[4], poids = tonumber(c[5]), pouv = pouv, tags = tags, envies = envies, dit = c[9] ~= "" and c[9] or nil }
		table.insert(LISTE, c[1])
	end
end

-- Un dessin, lu une seule fois : taille, couleur principale, relief du dessus, formes.
local lus = {}
local function dessin(i)
	if lus[i] then
		return lus[i]
	end
	local c = string.split(DESSINS[i], "~")
	local d = { w = tonumber(c[1]) / 100, h = tonumber(c[2]) / 100, dominante = COULEURS[tonumber(c[3]) + 1], relief = {}, formes = {} }
	for v in string.gmatch(c[4], "%S+") do
		local n = tonumber(v)
		table.insert(d.relief, n < 0 and -1 or n / 100)
	end
	for _, f in string.split(c[5], ";") do
		local m = string.split(f, " ")
		local forme = { decor = string.sub(m[1], 1, 1) == "d", couleur = COULEURS[tonumber(string.sub(m[1], 2)) + 1], prims = {} }
		local k = 2
		while k <= #m do
			local n = if m[k] == "B" then 5 elseif m[k] == "O" then 4 else 6
			local p = { m[k] }
			for j = 1, n do
				p[j + 1] = tonumber(m[k + j])
			end
			table.insert(forme.prims, p)
			k += n + 1
		end
		table.insert(d.formes, forme)
	end
	lus[i] = d
	return d
end

local ACCENTS = { ["à"] = "a", ["â"] = "a", ["ä"] = "a", ["á"] = "a", ["ã"] = "a", ["ç"] = "c", ["é"] = "e", ["è"] = "e", ["ê"] = "e", ["ë"] = "e", ["î"] = "i", ["ï"] = "i", ["í"] = "i", ["ì"] = "i", ["ô"] = "o", ["ö"] = "o", ["ó"] = "o", ["ò"] = "o", ["ù"] = "u", ["û"] = "u", ["ü"] = "u", ["ú"] = "u", ["ÿ"] = "y", ["ñ"] = "n", ["œ"] = "oe", ["æ"] = "ae",
	["À"] = "a", ["Â"] = "a", ["Ä"] = "a", ["Á"] = "a", ["Ç"] = "c", ["É"] = "e", ["È"] = "e", ["Ê"] = "e", ["Ë"] = "e", ["Î"] = "i", ["Ï"] = "i", ["Ô"] = "o", ["Ö"] = "o", ["Ù"] = "u", ["Û"] = "u", ["Ü"] = "u", ["Œ"] = "oe", ["Æ"] = "ae", ["Ñ"] = "n",
	["\u{300}"] = "", ["\u{301}"] = "", ["\u{302}"] = "", ["\u{308}"] = "", ["\u{327}"] = "" }
local function sansAccent(s)
	s = string.gsub(s, "[\194-\244][\128-\191]*", function(c)
		return ACCENTS[c] or " "
	end)
	s = string.gsub(string.lower(s), "[^a-z0-9]+", " ")
	return (string.match(s, "^%s*(.-)%s*$"))
end

local ARTICLES = { un = true, une = true, des = true, le = true, la = true, les = true, l = true, du = true }
local function sansArticle(t)
	t = string.gsub(t, "^soit (.)", "%1")
	t = string.gsub(t, "^de la (.)", "%1")
	local a, reste = string.match(t, "^(%S+) (.+)$")
	return a and ARTICLES[a] and reste or t
end

local function singulier(t)
	if MOTS[t] then
		return t
	end
	local a = string.gsub(t, "[sx]$", "")
	if MOTS[a] then
		return a
	end
	local b = string.gsub(t, "aux$", "al")
	return MOTS[b] and b or t
end

-- une lettre en trop, en moins, changée, ou deux lettres inversées
local function uneFaute(a, b)
	local i, x, y = 1, #a, #b
	while i <= x and i <= y and string.byte(a, i) == string.byte(b, i) do
		i += 1
	end
	while x >= i and y >= i and string.byte(a, x) == string.byte(b, y) do
		x -= 1
		y -= 1
	end
	local p, q = x - i + 1, y - i + 1
	return p + q <= 1 or (p == 1 and q == 1) or (p == 2 and q == 2 and string.byte(a, i) == string.byte(b, i + 1) and string.byte(a, i + 1) == string.byte(b, i))
end

local function copie(m)
	return { cle = m.cle, nom = m.nom, dessin = m.dessin, mat = m.mat, poids = m.poids, pouv = table.clone(m.pouv), tags = table.clone(m.tags), envies = m.envies, dit = m.dit, echelle = 1 }
end

local JOLIS = { geant = "géant", geante = "géante", enorme = "énorme", metal = "métal", beton = "béton", magnetique = "magnétique", gele = "gelé", gelee = "gelée", enflamme = "enflammé", enflammee = "enflammée" }
-- Renvoie la chose, ou nil si le mot est inconnu.
local function lire(texte)
	local brut = sansAccent(texte)
	local cle = MOTS[brut] and brut or sansArticle(brut) -- « la joconde » garde son article
	if cle == "" then
		return nil
	end
	local t = string.split(cle, " ")
	local base, i0, n
	for i = 1, #t do
		for k = math.min(5, #t - i + 1), 1, -1 do
			local g = k == 1 and singulier(t[i]) or table.concat(t, " ", i, i + k - 1)
			if MOTS[g] and (not T.VIDES[g] or #t == 1) and not (k == 1 and i > 1 and t[i - 1] == "en") then
				base, i0, n = MOTS[g], i, k
				break
			end
		end
		if base then
			break
		end
	end
	if not base then
		if #cle > 4 then
			for _, m in LISTE do
				if string.byte(m) == string.byte(cle) and math.abs(#m - #cle) < 2 and uneFaute(m, cle) then
					return copie(MOTS[m])
				end
			end
		end
		return nil
	end
	local s = copie(base)
	local e, avant, apres = 1, {}, {}
	for i, m in t do
		if i >= i0 and i < i0 + n then
			continue
		end
		if i > 1 and string.sub(m, -1) == "s" then
			local u = string.sub(m, 1, -2)
			if T.TAILLES[u] or T.COUL_MOTS[u] or T.PV_MOTS[u] then
				m = u
			end
		end
		if T.TAILLES[m] then
			e *= T.TAILLES[m]
		elseif T.MAT_MOTS[m] and i > 1 then
			local mat = T.MAT_MOTS[m]
			s.poids = math.clamp(s.poids * math.sqrt(T.DENSITE[mat] / T.DENSITE[s.mat]), 0.1, 99)
			s.mat, s.teinte = mat, T.MAT_COUL[mat]
			if mat == "glace" then
				s.pouv.froid = true
			elseif mat == "feu" then
				s.pouv.feu, s.pouv.lumiere = true, true
			elseif mat == "caoutchouc" then
				s.pouv.rebond = true
			elseif mat == "nourriture" then
				s.tags.mangeable = true
			elseif mat == "or" then
				s.tags.brillant = true
			end
		elseif T.COUL_MOTS[m] then
			s.teinte = T.COUL_MOTS[m]
		elseif T.PV_MOTS[m] then
			s.pouv[T.PV_MOTS[m]] = true
		else
			continue
		end
		-- l'étiquette ne reprend que des mots de nos propres listes
		local vu = JOLIS[m] or m
		if T.MAT_MOTS[m] and t[i - 1] == "en" then
			vu = "en " .. vu
		end
		table.insert(i < i0 and avant or apres, vu)
	end
	if #avant + #apres > 0 then
		table.insert(avant, base.nom)
		table.move(apres, 1, #apres, #avant + 1, avant)
		s.nom = table.concat(avant, " ")
	end
	local d = dessin(s.dessin)
	s.echelle = math.min(e, 13 / d.w, 10 / d.h)
	s.poids = math.clamp(s.poids * s.echelle ^ 1.5, 0.1, 99)
	if s.echelle ~= 1 or s.teinte then
		s.dit = nil
	end
	return s
end

return { lire = lire, dessin = dessin, sansAccent = sansAccent, MOTS = MOTS, LISTE = LISTE }
