-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- La progression, gardée par Roblox. Si le service ne répond pas, on joue quand même, et on n'écrase jamais rien.
local DataStoreService = game:GetService("DataStoreService")
local magasin
pcall(function()
	magasin = DataStoreService:GetDataStore("Soit_v1")
end)

local function lire(id)
	if not magasin then
		return nil, false
	end
	for essai = 1, 3 do
		local ok, v = pcall(magasin.GetAsync, magasin, "joueur_" .. id)
		if ok then
			return v, true
		end
		task.wait(essai)
	end
	return nil, false
end

-- On fusionne avec ce qui est déjà gardé : la page la plus loin et tous les mots connus restent acquis.
local function garder(id, page, mots)
	if not magasin then
		return false
	end
	local ok = pcall(magasin.UpdateAsync, magasin, "joueur_" .. id, function(v)
		v = type(v) == "table" and v or {}
		local tous = {}
		for m in string.gmatch(type(v.mots) == "string" and v.mots or "", "[^|]+") do
			tous[m] = true
		end
		for m in mots do
			tous[m] = true
		end
		local l = {}
		for m in tous do
			table.insert(l, m)
		end
		table.sort(l)
		return { v = 1, page = math.max(tonumber(v.page) or 1, page), mots = table.concat(l, "|") }
	end)
	return ok
end

return { lire = lire, garder = garder }
