-- Essais hors de Studio : lune run outils/essais.luau [part] [parts]   (depuis le dossier roblox)
-- 1. chaque mot du dictionnaire se construit ; 2. chaque page se termine vraiment, mot par mot, avec le vrai serveur.
local process = require("@lune/process")
local F = require("./faux")
local part, parts = tonumber(process.args[1] or "1"), tonumber(process.args[2] or "1")
local Lire, Pages, R, Plan = F.requerir(F.serveur.Lire), F.requerir(F.partage.Pages), F.requerir(F.partage.Reglages), F.requerir(F.partage.Plan)
local Regles = F.requerir(F.serveur.Regles)
local rates = 0
local function verifier(b, t) if not b then rates += 1 print("RATÉ", t) end end

if part == 1 then
	for _, k in { { "un pont", "pont" }, { "Soit une Échelle", "echelle" }, { "ELEPHANT", "elephant" }, { "éléphants", "elephant" }, { "journaux", "journal" }, { "elephnat", "elephant" }, { "l'arc-en-ciel", "arc en ciel" }, { "cœur", "coeur" }, { "petit chat noir", "chat noir" }, { "ponr", nil }, { "xqzw", nil }, { "bière", nil }, { "pistolet", nil }, { "", nil }, { "🙂", nil }, { "de", "de" } } do
		local s = Lire.lire(k[1])
		verifier((s and s.cle) == k[2], "lire " .. k[1] .. " -> " .. tostring(s and s.cle))
	end
	verifier(Lire.lire("pont geant").echelle > 1.3, "pont géant")
	verifier(Lire.lire("echelle en glace").pouv.froid, "échelle en glace")
	verifier(Lire.lire("petit chat rouge").nom == "petit chat rouge", "étiquette avec adjectifs")
	verifier(Lire.lire("échelle géante zizi en glace").nom == "échelle géante en glace", "un mot inconnu n'entre pas dans l'étiquette")
	verifier(Lire.lire("pont").pouv.froid == nil, "le dictionnaire ne se modifie pas")
end

F.executer(F.serveur.Jeu)
local j = F.joueur("Essai")
F.passer(0.1)
local ecrire = F.partage.Liens.Ecrire.OnServerInvoke
local plan = Plan.construire(Pages.PAGES)
local dernier = ""
F.partage.Liens.Dire.journal = function(_, t) dernier = t end
local r = j.Character.HumanoidRootPart
local hum = j.Character.Humanoid
local V, CF = F.rbx.Vector3, F.rbx.CFrame
local function aller(x, y) r.CFrame = CF.new(x, y + 3, 0) * CF.Angles(0, math.rad(-90), 0) end
local livre = {} -- les pièces du livre qui peuvent porter ou bloquer un jour
for _, p in F.espace.Livre:GetDescendants() do
	if p:IsA("BasePart") and p.Name ~= "Bord" and (p.CanCollide or p.Name == "Glace") then table.insert(livre, p) end
end
local function solides() -- tout ce qui porte ou bloque autour de z = 0
	local l, tous = {}, table.clone(livre)
	for _, p in F.espace.Choses:GetDescendants() do if p:IsA("BasePart") then table.insert(tous, p) end end
	for _, p in tous do
		if p.CanCollide and p.Anchored then
			local c, s = p.Position, p.Size
			if math.abs(c.Z) - s.Z / 2 < 0.6 then table.insert(l, { x0 = c.X - s.X / 2, x1 = c.X + s.X / 2, y0 = c.Y - s.Y / 2, y1 = c.Y + s.Y / 2, n = p.Name, p = p }) end
		end
	end
	return l
end
-- Un petit marcheur prudent : il avance vers la droite, saute 7 de haut et 8 de long, grimpe et rebondit.
local function marcher(x, y, but)
	local l, vide, tours, air = solides(), 0, 0, 0
	F.passer(0.05)
	while x < but do
		tours += 1
		if tours > 6000 then return false, x, y, "trop long" end
		if hum.Sit then
			F.passer(0.05)
			if not hum.Sit then F.passer(0.15) F.passer(0.05) end
			x, y = r.Position.X, r.Position.Y - 3
			l = solides()
			continue
		end
		local nx, haut, bloque = x + 0.5, nil, false
		for _, b in l do
			if nx > b.x0 - 0.8 and nx < b.x1 + 0.8 and b.n == "Grimpe" and b.y0 < y + 5 and b.y1 > y then y = b.y1 + 0.5 end
		end
		for _, b in l do
			if nx > b.x0 - 0.3 and nx < b.x1 + 0.3 then
				if b.n == "Rebond" and b.y1 <= y + 7 and b.y1 >= y - 1 and air <= 0 then y += b.p:GetAttribute("Elan") ^ 2 / 392.4 air = 14 end
				if b.y1 <= y + 7 then haut = math.max(haut or -1e9, b.y1) elseif b.y0 < y + 5 then bloque = true end
			end
		end
		if bloque then
			F.passer(0.1)
			local ax = r.Position.X
			if not hum.Sit and math.abs(ax - x) < 1 then
				vide += 1
				if vide > 60 then return false, x, y, "bloqué" end
				l = solides()
			elseif not hum.Sit then x, y = ax, r.Position.Y - 3 end
			continue
		end
		air -= 0.5
		if air <= 0 and (not haut or haut < y - 1.5) then -- un trou : y a-t-il de quoi atterrir à un saut d'ici ?
			for dx = 1, 8 do
				local h
				for _, b in l do if nx + dx > b.x0 and nx + dx < b.x1 and b.y1 <= y + 6 then h = math.max(h or -1e9, b.y1) end end
				if h and h > y - 3 then haut = y break end
			end
		end
		if haut and (air <= 0 or haut > y - 12) then y = haut vide = 0 air = 0
		elseif air > 0 then vide = 0
		else
			vide += 0.5
			if vide > 8 then return false, x, y, "vide" end
		end
		x = nx
		aller(x, air <= 0 and haut and y or y + 2)
		if tours % 3 == 0 then F.passer(0.05) end
		if hum.Sit then continue end
		if math.abs(r.Position.X - x) > 1 then -- le serveur l'a déplacé : portail, ou éteint
			local ax = r.Position.X
			if ax < x then return false, x, y, "éteint " .. r.Position.X .. " : " .. dernier end
			x, y = ax, r.Position.Y - 3
		end
	end
	return true, x, y
end
local function mot(m) F.passer(R.ATTENTE + 0.1) return ecrire(j, m) end
local function vider() F.partage.Liens.Effacer.OnServerEvent.tirer(j) aller(-60, 0) for _ = 1, 4 do F.passer(R.DUREE_OUVERT / 2) end end

-- chaque obstacle, seul, avec un échantillon de mots de chaque effet
local compte, essais, vus = {}, 0, {}
local n0 = 0
for _, o in plan.obstacles do
	local P = Pages.PAGES[o.page]
	local par = {}
	for _, m in Lire.LISTE do
		local s = Lire.lire(m)
		if Regles.refus(P.regle, s, Lire.sansAccent) then continue end
		local d = Lire.dessin(s.dessin)
		local e = Regles.resoudre(o, s, d.w * s.echelle * R.U, d.h * s.echelle * R.U)
		if e == "cadeau" then e = #(s.envies[o.qui] or "") > 0 and "cadeau" or "rate" end
		par[e] = par[e] or {}
		table.insert(par[e], m)
	end
	local t = {}
	for e, l in par do table.insert(t, e .. " " .. #l) end
	table.sort(t)
	if part == 1 then print(string.format("page %2d %-8s %s", o.page, o.type, table.concat(t, ", "))) end
	for e, l in par do
		if e == "rate" or e == "pose" or e == "cadeau" or e == "poids" then continue end
		local pas = math.max(1, math.floor(#l / 14))
		for i = 1, #l, pas do
			n0 += 1
			if n0 % parts ~= part - 1 then continue end
			vider()
			aller(o.x0 - 14, o.y)
			local rep = mot(l[i])
			verifier(rep.nom ~= nil, "mot refusé " .. l[i])
			local fin = o.porte and o.porte.x1 or o.x1
			local ok, x, y, pq = marcher(o.x0 - 14, o.y, fin + 6)
			essais += 1
			if not ok then compte[o.type .. "/" .. e] = (compte[o.type .. "/" .. e] or 0) + 1 table.insert(vus, string.format("page %d %s %s « %s » : %s à %.0f (obstacle %.0f à %.0f)", o.page, o.type, e, l[i], pq, x, o.x0, o.x1)) end
		end
	end
end
print("traversées essayées :", essais, "; échecs :", #vus)
for i = 1, math.min(#vus, 40) do print("  ", vus[i]) end
rates += #vus

if part == 1 then -- le livre entier, d'une traite, avec une solution par page
	vider()
	local SOLUTIONS = { { "pont" }, { "échelle" }, { "bateau" }, { "ciseaux" }, { "éléphant" }, { "parapluie" }, { "poisson" }, { "aimant" }, { "pont", "bombe" }, { "lampe", "pont", "trampoline", "glaçon" }, { "parapluie", "guitare" }, { "canard", "fromage", "ballon de foot" }, { "arc-en-ciel" }, { "pont", "lanterne", "chien", "livre" }, { "pont", "tapis volant" }, { "fleur", "pile", "gâteau" }, { "dauphin", "chèvre" }, { "barque", "lune", "chien", "guitare" }, { "pont", "épée", "corde" }, { "livre", "cœur", "piano" } }
	local x, y = 2, 0
	local finie = 0
	F.partage.Liens.Finie.journal = function(_, i) finie = i end
	F.partage.Liens.Voyage.OnServerEvent.tirer(j, 2)
	F.passer(0.6)
	verifier(r.Position.X < 1, "une page fermée reste fermée")
	for i, l in SOLUTIONS do
		local pg = plan.pages[i]
		F.partage.Liens.Voyage.OnServerEvent.tirer(j, i)
		F.passer(1.1)
		x, y = r.Position.X, r.Position.Y - 4
		verifier(math.abs(x - pg.depart.x) < 1, "voyage vers la page " .. i)
		local k = 1
		local function devant() for _, o in pg.obstacles do local f = o.porte and o.porte.x1 or o.x1 if o.type == "mur" then f = o.x0 - 0.5 end if x < f then return o end end return nil end
		while devant() do
			local o = devant()
			local but = math.max(x, o.x0 - 12)
			local ok
			ok, x, y = marcher(x, y, but)
			verifier(ok, "page " .. i .. " avant " .. o.type)
			while l[k] do
				local rep = mot(l[k])
				k += 1
				if rep.ok and rep.effet ~= "pose" and rep.effet ~= "eclaire" and not (rep.effet == "cadeau" and string.find(rep.msg, "Encore", 1, true)) then break end
				if not rep.ok then print("  ", i, l[k - 1], rep.msg) end
			end
			local pq
			ok, x, y, pq = marcher(x, y, (o.porte and o.porte.x1 or o.x1) + 3)
			if not ok then verifier(false, "page " .. i .. " " .. o.type .. " " .. tostring(pq)) break end
		end
		local ok
		ok, x, y = marcher(x, y, pg.x1 - 3)
		F.passer(0.3)
		verifier(ok, "fin de page " .. i)
		verifier(finie == i, "panneau de fin de page " .. i)
		verifier(j:GetAttribute("Max") == i + 1, "lampe " .. i .. " : " .. tostring(j:GetAttribute("Max")))
		if rates > 8 then break end
	end
	F.partage.Liens.Voyage.OnServerEvent.tirer(j, #SOLUTIONS + 1)
	F.passer(1.1)
	verifier(r.Position.X > plan.fin.x0, "voyage vers la fin")
	verifier(#F.partage.Liens.Collection.OnServerInvoke(j) == j:GetAttribute("Mots"), "collection")
	F.partage.Liens.Voyage.OnServerEvent.tirer(j, "blanche")
	F.passer(1.1)
	verifier(r.Position.X < 0, "voyage vers la page blanche")
	print("livre parcouru jusqu'à la page", j:GetAttribute("Max") - 1, "mots :", j:GetAttribute("Mots"))
	-- les dangers sont bien des dangers
	vider()
	for _, c in { { 1, "gouffre" }, { 3, "eau" }, { 6, "pluie" }, { 4, "ronces" }, { 5, "plaque" }, { 7, "bete" }, { 9, "gouffre" }, { 2, "mur" }, { 12, "perso" } } do
		local o = plan.pages[c[1]].obstacles[1]
		F.partage.Liens.Voyage.OnServerEvent.tirer(j, c[1])
		F.passer(1.1)
		aller(o.x0 - 14, o.y)
		if c[2] == "pluie" then
			for k = 0, 60 do aller(o.x0 + 2 + k * 0.5, o.y) F.passer(0.13) if r.Position.X < o.x0 then break end end
			verifier(r.Position.X < o.x0, "la pluie éteint")
		else verifier(not marcher(o.x0 - 14, o.y, (o.porte and o.porte.x1 or o.x1) + 6), "sans mot, on ne passe pas : page " .. c[1]) end
	end
end
if part == 2 % parts + (parts == 1 and 1 or 0) then -- chaque mot apparaît sans erreur, sur la page blanche
	vider()
	local max, qui = 0, ""
	for _, m in Lire.LISTE do
		aller(-60, 0)
		local rep = mot(m)
		if not rep.nom then verifier(false, "apparition de " .. m .. " : " .. rep.msg) end
		local n = 0
		for _, p in F.espace.Choses:GetChildren()[#F.espace.Choses:GetChildren()]:GetDescendants() do if p:IsA("BasePart") then n += 1 end end
		if n > max then max, qui = n, m end
	end
	print("les", #Lire.LISTE, "mots apparaissent ; le plus lourd :", qui, max, "pièces")
	verifier(#F.espace.Choses:GetChildren() <= R.OBJETS_MAX, "objets limités")
end
print(rates == 0 and "TOUT PASSE" or "RATÉS : " .. rates)
if rates > 0 then process.exit(1) end
