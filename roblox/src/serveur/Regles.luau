-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- Ce que fait un mot devant un obstacle. Aucun objet Roblox ici : tout se vérifie hors de Studio.
local R = require(game:GetService("ReplicatedStorage").Soit.Reglages)
local U = R.U

-- Pourquoi ce mot est refusé sur cette page, ou nil.
local function refus(regle, s, sansAccent)
	if not regle then
		return nil
	end
	local noms = { s.cle, sansAccent(s.nom) }
	for _, n in noms do
		if regle.mots then
			for _, m in string.split(n, " ") do
				if table.find(regle.mots, m) or table.find(regle.mots, (string.gsub(m, "s$", ""))) then
					return "Barré au stylo rouge. Autre chose ?"
				end
			end
		end
		if regle.lettre and string.find(n, regle.lettre, 1, true) then
			return "Il y a un " .. string.upper(regle.lettre) .. " dans ce mot."
		end
		if regle.lmax and #string.gsub(n, " ", "") > regle.lmax then
			return "Trop long : " .. regle.lmax .. " lettres maximum."
		end
	end
	if regle.pouv then
		for _, p in regle.pouv do
			if s.pouv[p] then
				return "Rien qui vole, on a dit."
			end
		end
	end
	if regle.seul and not s.tags[regle.seul] then
		return "Ça ne respire pas, ça."
	end
	return nil
end

-- effet : pose, traverse, navette, grimpe, rebond, portail, gel, ouvre, abri, cadeau, rate
local function resoudre(o, s, l, h)
	-- l, h : la taille de la chose en studs
	local p, t = s.pouv, o.type
	if t == "gouffre" or t == "eau" then
		local trou = o.x1 - o.x0
		if p.portail then
			return "portail"
		end
		if t == "eau" and p.froid then
			return "gel", "L’eau se fige. Traverse vite."
		end
		if p.vole or p.ballon or p.glisse then
			return "navette", "Approche-toi du bord : ça t’emmène en face."
		end
		if t == "eau" and (p.nage or p.plonge) then
			return "navette", "Approche-toi du bord : ça t’emmène en face."
		end
		if l >= trou + 0.4 * U or (p.fixe and l >= trou - 3.5 * U) then
			return "traverse"
		end
		if t == "eau" then
			return "rate", "Plouf. Ça ne flotte pas, et c’est trop court pour faire un pont."
		end
		return "rate", l >= trou * 0.6 and "Presque. Il faudrait la même chose, en plus long." or "Tombé dans le trou. Il faut plus long, ou quelque chose qui vole."
	elseif t == "mur" or t == "cle" then
		if t == "cle" and p.aimant then
			return "ouvre", "La clé file droit sur l’aimant."
		end
		if t == "cle" and (p.tire or p.lance) then
			return "ouvre", "En plein dans la clé."
		end
		if p.portail then
			return "portail"
		end
		if p.vole or p.ballon then
			return "navette", "Approche-toi : ça t’emmène là-haut."
		end
		if p.rebond then
			return "rebond", "Saute dessus."
		end
		if p.grimpe and h >= o.h - 1.6 * U then
			return "grimpe", "Avance contre, tu grimpes tout seul."
		end
		return "pose", h < o.h - 1.6 * U and "Un peu bas. Ajoute autre chose par-dessus, ou trouve plus haut." or nil
	elseif t == "ronces" then
		if p.portail then
			return "portail"
		end
		if p.coupe or p.feu or p.explose then
			return "ouvre", p.coupe and "Coupé net." or p.feu and "Les ronces partent en fumée." or "Boum. Plus de ronces."
		end
		return "rate", p.eau and "Tu les arroses ? Elles sont ravies." or "Les ronces n’ont pas bougé d’une épine."
	elseif t == "roc" then
		if p.portail then
			return "portail"
		end
		if p.explose or p.perce or (p.roule and s.poids >= 8) or s.poids >= 25 then
			return "ouvre", p.explose and "Boum. Le mur était vraiment fatigué." or "Le mur cède."
		end
		return "rate", "Le mur a tremblé. Un tout petit peu."
	elseif t == "pluie" then
		if p.portail then
			return "portail"
		end
		if p.abri then
			return "abri", "À l’abri. Avance, et reste groupé si tu as de la compagnie."
		end
		return "rate", "Ça ne t’empêchera pas d’être mouillé."
	elseif t == "plaque" then
		return "poids"
	elseif t == "bete" then
		if o.qui == "chat" and s.tags.effrayant then
			return "ouvre", "Le chat a décidé d’être ailleurs."
		end
		if s.envies[o.qui] == "1" then
			return "ouvre", o.qui == "chat" and "Il se lève. Pour manger, il se lève." or "Le géant sourit, et se pousse un peu."
		end
		return "rate", o.qui == "chat" and "Il a ouvert un œil. Puis il l’a refermé." or "Le géant renifle. Ce n’est pas ça."
	elseif t == "perso" then
		return "cadeau"
	end
	return "pose"
end

-- Le cadeau touche-t-il une envie encore en attente ? (faites = { [1] = true, ... })
local function cadeau(s, qui, aime, faites, essais)
	for c in string.gmatch(s.envies[qui] or "", "%d") do
		if not faites[tonumber(c)] then
			return tonumber(c)
		end
	end
	if (s.envies[qui] or "") ~= "" then
		return nil, "Il a déjà eu quelque chose comme ça."
	end
	if essais >= 5 then -- après cinq essais, un cadeau simplement gentil suffit
		for t in string.gmatch(aime, "%S+") do
			if s.tags[t] then
				for i = 1, 3 do
					if not faites[i] then
						return i
					end
				end
			end
		end
	end
	return nil, nil
end

return { refus = refus, resoudre = resoudre, cadeau = cadeau }
