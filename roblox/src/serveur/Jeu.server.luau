-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- Le serveur : il reçoit les mots, fait apparaître les choses, ouvre les obstacles et garde la progression.
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local CollectionService = game:GetService("CollectionService")

local Partage = ReplicatedStorage.Soit
local R = require(Partage.Reglages)
local Pages = require(Partage.Pages)
local Plan = require(Partage.Plan)
local Lire = require(script.Parent.Lire)
local Regles = require(script.Parent.Regles)
local Objets = require(script.Parent.Objets)
local Monde = require(script.Parent.Monde)
local Sauvegarde = require(script.Parent.Sauvegarde)
local U, Z = R.U, R.LARGE
local NB = #Pages.PAGES

Players.CharacterAutoLoads = false
local plan = Plan.construire(Pages.PAGES)
local monde, vues = Monde.construire(plan)
monde.Parent = workspace
local dossier = Instance.new("Folder")
dossier.Name = "Choses"
dossier.Parent = workspace

-- La liaison avec l'écran du joueur
local liens = Instance.new("Folder")
liens.Name = "Liens"
local function lien(classe, nom)
	local e = Instance.new(classe)
	e.Name = nom
	e.Parent = liens
	return e
end
local rEcrire = lien("RemoteFunction", "Ecrire")
local rVoyage = lien("RemoteEvent", "Voyage")
local rEffacer = lien("RemoteEvent", "Effacer")
local rDire = lien("RemoteEvent", "Dire")
local rFinie = lien("RemoteEvent", "Finie")
local rCollection = lien("RemoteFunction", "Collection")
liens.Parent = Partage

local joueurs = {}
local choses = {} -- tout ce qui est posé, dans l'ordre
local etats = {} -- par obstacle
for _, o in plan.obstacles do
	etats[o.i] = { ouvert = false, fin = 0, poids = 0, faites = {}, essais = 0 }
end

local function dire(j, texte, genre)
	rDire:FireClient(j, texte, genre)
end

local function racine(j)
	local c = j.Character
	local h = c and c:FindFirstChildOfClass("Humanoid")
	local r = c and c:FindFirstChild("HumanoidRootPart")
	if r and h and h.Health > 0 then
		return r, h, c
	end
	return nil
end

local function placer(j, x, y)
	local r, h, c = racine(j)
	if r then
		h.Sit = false
		c:PivotTo(CFrame.new(x, y + 4, 0) * CFrame.Angles(0, math.rad(-90), 0))
		r.AssemblyLinearVelocity = Vector3.zero
	end
end

local function reprise(e)
	if e.blanche then
		return -30, 0
	elseif e.page > NB then
		return plan.fin.x0 + 12, plan.fin.y
	end
	local d = plan.pages[e.page].depart
	return d.x, d.y
end

local function eteindre(j, texte)
	local e = joueurs[j]
	if not e or os.clock() - e.eteint < 1 then
		return
	end
	e.eteint = os.clock()
	e.pluie = 0
	local x, y = reprise(e)
	placer(j, x, y)
	dire(j, texte or "Pschitt. On reprend.", "eteint")
end

---------------------------------------------------------------- obstacles

local function transparence(modele, t, duree)
	for _, p in modele:GetDescendants() do
		if p:IsA("BasePart") and p.Name ~= "Racine" then
			TweenService:Create(p, TweenInfo.new(duree or 0.5), { Transparency = t }):Play()
		end
	end
end

local function ouvrir(o, genre)
	local e, v = etats[o.i], vues[o.i]
	e.fin = os.clock() + R.DUREE_OUVERT
	if e.ouvert then
		return
	end
	e.ouvert = true
	if o.type == "eau" then
		v.glace.Transparency = 0.15
		v.glace.CanCollide = true
		return
	end
	if v.barre then
		v.barre.CanCollide = false
	end
	if v.porte then
		v.porte:PivotTo(v.porte:GetPivot() + Vector3.new(0, 13, 0))
	end
	if v.cle then
		transparence(v.cle, 1)
	end
	if v.corps then
		if o.type == "bete" or o.type == "perso" then -- ils se poussent au fond
			v.recul = v.recul or v.corps:GetPivot()
			v.corps:PivotTo(v.recul + Vector3.new(0, 0, -Z / 2 - 5))
		else
			transparence(v.corps, 1)
			if genre == "explose" then
				local b = Instance.new("Explosion")
				b.BlastPressure = 0
				b.DestroyJointRadiusPercent = 0
				b.Position = Vector3.new((o.x0 + o.x1) / 2, o.y + 6, 0)
				b.Parent = workspace
			end
		end
	end
end

local function fermer(o)
	local e, v = etats[o.i], vues[o.i]
	e.ouvert = false
	if o.type == "eau" then
		v.glace.Transparency = 1
		v.glace.CanCollide = false
		return
	end
	if v.barre then
		v.barre.CanCollide = true
	end
	if v.porte then
		v.porte:PivotTo(v.porte:GetPivot() - Vector3.new(0, 13, 0))
	end
	if v.cle then
		transparence(v.cle, 0)
	end
	if v.recul then
		v.corps:PivotTo(v.recul)
	elseif v.corps then
		transparence(v.corps, 0)
	end
	if o.type == "perso" then
		e.faites, e.essais = {}, 0
		v.texte.Text = Pages.PERSOS[o.qui].dit
		v.coeurs.Text = Pages.PERSOS[o.qui].nom .. "   ♡ ♡ ♡"
	elseif o.type == "bete" then
		v.texte.Text = o.dit
	end
end

local function peser(o)
	local t = 0
	for _, c in choses do
		if c.dalle == o then
			t += c.poids
		end
	end
	etats[o.i].poids = t
	vues[o.i].texte.Text = (string.gsub(string.format("%.1f", t), "%.0$", "")) .. " / " .. o.besoin
	if t >= o.besoin then
		ouvrir(o)
	end
end

---------------------------------------------------------------- choses

local function retirer(c)
	if c.fini then
		return
	end
	c.fini = true
	local i = table.find(choses, c)
	if i then
		table.remove(choses, i)
	end
	local e = joueurs[c.qui]
	if e then
		local k = table.find(e.objets, c)
		if k then
			table.remove(e.objets, k)
		end
	end
	for _, s in c.sieges or {} do
		if s.Occupant then
			s.Occupant.Sit = false
		end
	end
	for _, m in c.modeles do
		m:Destroy()
	end
	if c.dalle then
		peser(c.dalle)
	end
end

local function etiquette(m, nom, haut)
	local t = Monde.bulle(m, m.PrimaryPart, nom, haut + 2.5, math.clamp(#nom * 0.9 + 2, 6, 20))
	t.Parent.Size = UDim2.fromScale(math.clamp(#nom * 0.9 + 2, 6, 20), 2)
	t.Parent.Name = "Nom"
end

-- Fait apparaître la chose en (x, y), avec un petit rebond.
local function creer(c, x, y, o)
	o = o or {}
	local d = Lire.dessin(c.s.dessin)
	local m, l, h = Objets.fabriquer(d, { echelle = c.s.echelle, teinte = c.s.teinte, lumiere = c.s.pouv.lumiere or c.s.pouv.feu, epaisseur = o.epaisseur })
	if o.solide then
		local dessus = Objets.dessus(d, c.s.echelle)
		if o.marche then -- jamais de marche plus haute qu'un saut, dans un sens comme dans l'autre
			for i = 2, #dessus do
				dessus[i].y = math.min(dessus[i].y, dessus[i - 1].y + 4)
			end
			for i = #dessus - 1, 1, -1 do
				dessus[i].y = math.min(dessus[i].y, dessus[i + 1].y + 4)
			end
		end
		Objets.solides(m, dessus, o.epaisseur or 7)
	end
	etiquette(m, c.s.nom, h)
	table.insert(c.modeles, m)
	m:PivotTo(CFrame.new(x, y, o.z or 0))
	m.Parent = dossier
	return m, l, h
end

local function siegesSur(c, m, l, h)
	c.sieges = {}
	-- sous un ballon, on se tient devant la nacelle, pas au milieu de la toile
	local sy, sz = math.max(h * 0.62, 0.6), 1.6
	if c.s.pouv.ballon or c.s.dessin == Lire.MOTS.montgolfiere.dessin then
		sy, sz = math.max(h * 0.12, 0.6), 3.4
	end
	for i = 1, 4 do
		local s = Instance.new("Seat")
		s.Name = "Place"
		s.Size = Vector3.new(1.6, 0.4, 1.6)
		s.Transparency = 1
		s.CanCollide = false
		s.CanTouch = false -- on s'assoit quand le serveur le décide
		s.Anchored = true
		s.CFrame = m:GetPivot() * CFrame.new(((i - 1) % 2 - 0.5) * math.min(l * 0.5, 4), sy, i <= 2 and sz or -sz) * CFrame.Angles(0, math.rad(-90), 0)
		s.Parent = m
		table.insert(c.sieges, s)
	end
	Objets.souder(m)
end

-- Une chose qui transporte : elle attend au bord, part dès que quelqu'un est assis, dépose, et revient.
local function navette(c, m, l, h, o, chemin, arrivee)
	siegesSur(c, m, l, h)
	c.navette = { chemin = chemin, k = 1, t = 0, etat = "attend", depuis = 0, bord = o.x0, y = o.y, arrivee = arrivee, page = o.page }
	c.racine = m.PrimaryPart
end

local function longueurDe(chemin)
	local n = 0
	for i = 2, #chemin do
		n += (chemin[i] - chemin[i - 1]).Magnitude
	end
	return n
end

local function pointSur(chemin, d)
	for i = 2, #chemin do
		local s = (chemin[i] - chemin[i - 1]).Magnitude
		if d <= s or i == #chemin then
			return chemin[i - 1]:Lerp(chemin[i], s > 0 and math.clamp(d / s, 0, 1) or 1)
		end
		d -= s
	end
	return chemin[1]
end

local function avancerNavette(c, dt)
	local n = c.navette
	n.depuis += dt
	if n.etat == "attend" then
		local assis = 0
		for j in joueurs do
			local r, hum = racine(j)
			if r and not hum.Sit and r.Position.X > n.bord - 9 and r.Position.X < n.bord + 6 and math.abs(r.Position.Y - n.y) < 9 then
				for _, s in c.sieges do
					if not s.Occupant then
						s:Sit(hum)
						break
					end
				end
			end
		end
		for _, s in c.sieges do
			if s.Occupant then
				assis += 1
			end
		end
		n.assisDepuis = assis > 0 and (n.assisDepuis or 0) + dt or 0
		if n.assisDepuis > 1.2 or assis == #c.sieges then
			n.etat, n.t, n.assisDepuis = "va", 0, 0
		end
		return
	end
	local L = longueurDe(n.chemin)
	n.t = math.min(n.t + dt * 20, L)
	local p = pointSur(n.chemin, n.etat == "va" and n.t or L - n.t)
	c.racine.CFrame = CFrame.new(p + Vector3.new(0, math.sin(n.depuis * 3) * 0.3, 0))
	if n.t >= L then
		if n.etat == "va" then
			local k = 0
			for _, s in c.sieges do
				local hum = s.Occupant
				local j = hum and Players:GetPlayerFromCharacter(hum.Parent)
				if j then
					hum.Sit = false
					local dx = k * 2
					k += 1
					task.delay(0.1, function() -- le temps que Roblox le lève de son siège
						placer(j, n.arrivee.X + dx, n.arrivee.Y)
					end)
				end
			end
			c.nee = os.clock()
			n.etat, n.t = "vient", 0
		else
			n.etat, n.t = "attend", 0
		end
	end
end

local function portails(c, a, b)
	creer(c, a.X, a.Y, {})
	creer(c, b.X, b.Y, {})
	c.portail = { a = a, b = b }
end

-- La hauteur de ce qui est déjà posé sous [x0, x1]
local function pile(x0, x1, y)
	local h = y
	for _, c in choses do
		if c.pose and c.pose.x1 > x0 + 0.5 and c.pose.x0 < x1 - 0.5 and c.pose.y1 > h and c.pose.y0 >= y - 1 then
			h = c.pose.y1
		end
	end
	return h
end

local function grimper(c, m, x, y, haut)
	local n = math.max(2, math.ceil(haut / 2)) * 2
	local t = Instance.new("TrussPart")
	t.Name = "Grimpe"
	t.Anchored = true
	t.Transparency = 1
	t.Size = Vector3.new(2, n, 2)
	t.CFrame = CFrame.new(x, y + n / 2, 0)
	t.Parent = m
	for _, z in { -2, 2 } do -- assez large pour ne pas passer à côté
		local u = t:Clone()
		u.CFrame = CFrame.new(x, y + n / 2, z)
		u.Parent = m
	end
end

local function ressort(m, x, y, l, h, elan, avance)
	local p = Objets.piece("Part", m, Vector3.new(l, 0.8, 8), CFrame.new(x, y + math.min(h, 5) - 0.4, 0), Color3.new(1, 1, 1))
	p.Name = "Rebond"
	p.Transparency = 1
	p.CanCollide = true
	p.CanTouch = true
	p:SetAttribute("Elan", elan)
	p:SetAttribute("Avance", avance)
	CollectionService:AddTag(p, "Rebond")
end

-- L'obstacle que ce joueur a devant lui : le premier encore fermé, à portée.
local function cible(page, x)
	local pg = plan.pages[page]
	if not pg then
		return nil
	end
	for _, o in pg.obstacles do
		local fini = o.x1
		if o.porte then
			fini = o.porte.x1
		elseif o.type == "mur" then
			fini = o.x0 - 0.5
		end
		if x < fini and not (etats[o.i].ouvert and o.type ~= "eau") then
			return x > o.x0 - R.ATTEINTE and o or nil
		end
	end
	return nil
end

local function coeurs(o)
	local q, e = Pages.PERSOS[o.qui], etats[o.i]
	local t = ""
	for i = 1, 3 do
		t ..= e.faites[i] and " ♥" or " ♡"
	end
	vues[o.i].coeurs.Text = q.nom .. "  " .. t
end

local function offrir(o, s)
	local q, e, v = Pages.PERSOS[o.qui], etats[o.i], vues[o.i]
	local i, msg = Regles.cadeau(s, o.qui, q.aime, e.faites, e.essais)
	local function manque()
		for k = 1, 3 do
			if not e.faites[k] then
				return q.indices[k]
			end
		end
		return ""
	end
	if not i then
		e.essais += 1
		v.texte.Text = msg or manque()
		return (msg or "Ce n’est pas ce qu’il lui faut.") .. " Indice : " .. manque()
	end
	e.faites[i] = true
	coeurs(o)
	if e.faites[1] and e.faites[2] and e.faites[3] then
		v.texte.Text = q.merci
		ouvrir(o)
		return q.merci
	end
	v.texte.Text = "♥  " .. manque()
	return "Touché. Encore une envie à deviner."
end

local function ecrire(j, texte)
	local e = joueurs[j]
	if not e or type(texte) ~= "string" or #texte > R.LETTRES_MAX * 3 or not utf8.len(texte) then
		return { ok = false, msg = "Hein ?" }
	end
	if os.clock() - e.dernier < R.ATTENTE then
		return { ok = false, msg = "Doucement. L’encre sèche." }
	end
	local r, hum = racine(j)
	if not r then
		return { ok = false, msg = "" }
	end
	e.dernier = os.clock()
	e.essais += 1
	local s = Lire.lire(texte)
	if not s then
		-- le mot tapé n'est jamais répété : seuls nos propres textes s'affichent
		return { ok = false, msg = "Ce mot-là n’est pas dans le livre. Essaie-en un autre." }
	end
	local x = r.Position.X
	local page = Plan.pageEn(plan, x)
	local P = Pages.PAGES[page]
	local non = Regles.refus(P and P.regle, s, Lire.sansAccent)
	if non then
		return { ok = false, msg = non }
	end

	local nouveau = not e.mots[s.cle]
	if nouveau then
		e.mots[s.cle] = true
		e.nbMots += 1
		e.sale = true
		j.leaderstats.Mots.Value = e.nbMots
		j:SetAttribute("Mots", e.nbMots)
	end

	local d = Lire.dessin(s.dessin)
	local l, h = d.w * s.echelle * U, d.h * s.echelle * U
	local c = { s = s, qui = j, nee = os.clock(), modeles = {}, poids = s.poids }
	while #e.objets >= R.OBJETS_MAX do
		retirer(e.objets[1])
	end
	table.insert(choses, c)
	table.insert(e.objets, c)

	local o = cible(page, x)
	local effet, msg = "pose", nil
	if o then
		effet, msg = Regles.resoudre(o, s, l, h)
	end
	if effet == "rate" and P and P.nuit and (s.pouv.lumiere or s.pouv.feu) then
		effet, msg = "eclaire", "On y voit plus clair." -- dans le noir, une lumière se pose au bord au lieu de tomber
	end
	if o and (o.type == "mur" or o.type == "cle") and (effet == "grimpe" or effet == "rebond" or effet == "navette") then
		-- le moyen de monter précédent laisse la place au nouveau
		for _, a in table.clone(e.objets) do
			if a.monte == o and not (a.navette and a.navette.etat == "va") then
				retirer(a)
			end
		end
		c.monte = o
	end
	local cx = o and (o.x0 + o.x1) / 2

	if effet == "traverse" then
		local bords = Objets.dessus(d, s.echelle)
		local bas = math.huge -- on enfonce la chose pour que ses bouts affleurent le sol
		for _, b in bords do
			local g = cx + (b.x0 + b.x1) / 2
			if g < o.x0 + U or g > o.x1 - U then
				bas = math.min(bas, b.y)
			end
		end
		if bas == math.huge then
			bas = bords[1] and bords[1].y or 0
		end
		creer(c, cx, o.y - bas + 0.15, { solide = true, epaisseur = 11, marche = true })
	elseif effet == "navette" then
		local demi = math.min(l / 2, (o.x1 - o.x0) / 2)
		local bas = o.type == "eau" and not (s.pouv.vole or s.pouv.ballon) and o.surface - h * 0.3 or o.y - math.min(h * 0.3, 2)
		local chemin, arrivee
		if o.type == "mur" or o.type == "cle" then
			local x0 = o.x0 - l / 2 - 1.5
			local haut = o.y + o.h + 2
			chemin = { Vector3.new(x0, o.y + 0.3, 0), Vector3.new(x0, haut, 0), Vector3.new(o.x0 + 4, haut, 0) }
			arrivee = Vector3.new(o.x0 + (o.type == "cle" and 5 or 7), o.y + o.h, 0)
		else
			chemin = { Vector3.new(o.x0 + demi, bas, 0), Vector3.new(o.x1 - demi, bas, 0) }
			arrivee = Vector3.new(o.x1 + 5, o.y, 0)
		end
		local m = creer(c, chemin[1].X, chemin[1].Y, {})
		navette(c, m, l, h, o, chemin, arrivee)
	elseif effet == "grimpe" then
		local m = creer(c, o.x0 - math.min(l / 2, 3), o.y, { z = -2 })
		grimper(c, m, o.x0 - 1, o.y, o.h)
	elseif effet == "rebond" then
		local m = creer(c, o.x0 - l / 2 - 1, o.y, {})
		local pl = math.clamp(l * 0.9, 3, 9) -- la zone de rebond reste près du mur, pour retomber dessus
		ressort(m, o.x0 - 1 - pl / 2, o.y, pl, h, math.sqrt(2 * workspace.Gravity * (o.h + 12)), 26)
	elseif effet == "portail" then
		local haut = (o.type == "mur" or o.type == "cle") and o.h or 0
		portails(c, Vector3.new(o.x0 - 7, o.y, 0), Vector3.new(o.type == "cle" and cx or o.x1 + 8, o.y + haut, 0))
	elseif effet == "poids" then
		c.dalle = o
		local y = pile(o.x0, o.x1, o.y + 0.5)
		creer(c, cx, y, { z = -3 })
		c.pose = { x0 = cx - l / 2, x1 = cx + l / 2, y0 = y, y1 = y + h }
		peser(o)
		msg = etats[o.i].ouvert and "La dalle s’enfonce. La porte s’ouvre." or "Ça pèse " .. string.format("%.1f", s.poids) .. ". Il en faut encore."
	elseif effet == "abri" then
		if e.abri then
			retirer(e.abri)
		end
		local m = creer(c, r.Position.X, r.Position.Y + 4, {})
		Objets.souder(m)
		m.PrimaryPart.CFrame = CFrame.new(r.Position + Vector3.new(0, 3.2, 0))
		m.PrimaryPart.Massless = true
		m.PrimaryPart.Anchored = false
		local w = Instance.new("WeldConstraint")
		w.Part0, w.Part1 = r, m.PrimaryPart
		w.Parent = m.PrimaryPart
		c.abriFin = os.clock() + R.DUREE_ABRI
		c.abriDe = o
		e.abri = c
	else
		-- posé devant soi, ou contre l'obstacle
		local dir = r.CFrame.LookVector.X < -0.3 and -1 or 1
		local px = x + dir * (l / 2 + 4)
		if o and effet == "pose" then
			px = o.x0 - l / 2 - 0.2
		elseif o then
			px = math.min(px, o.x0 - l / 2 - 1)
		end
		local pg = plan.pages[page]
		px = math.clamp(px, (pg and pg.x0 or plan.blanche.x0) + l / 2, (pg and pg.x1 or page == 0 and 0 or plan.fin.x1) - l / 2)
		local sol = Plan.solEn(plan, px) or (o and o.y) or Plan.solEn(plan, x) or r.Position.Y - 3
		local mur = o and effet == "pose"
		local y = pile(px - l / 2, px + l / 2, sol)
		if y - sol > 90 then
			y = sol
		end
		-- hors obstacle, la chose se met au fond : on peut toujours passer devant
		local m = creer(c, px, y, { solide = mur, z = mur and 0 or -4.5, epaisseur = mur and 9 or nil })
		c.pose = { x0 = px - l / 2, x1 = px + l / 2, y0 = y, y1 = y + h }
		if not o and s.pouv.rebond then
			ressort(m, px, y, math.max(l * 0.9, 3), h, 95, 0)
		end
		if effet == "ouvre" then
			ouvrir(o, s.pouv.explose and "explose" or nil)
			if o.type == "bete" then
				vues[o.i].texte.Text = "♥"
			end
			if s.pouv.explose then
				task.delay(0.6, retirer, c)
			end
		elseif effet == "gel" then
			ouvrir(o)
		elseif effet == "cadeau" then
			msg = offrir(o, s)
		elseif effet == "rate" and (o.type == "gouffre" or o.type == "eau") then
			-- la chose tombe pour de vrai
			c.pose = nil
			m:PivotTo(CFrame.new(cx, o.y + 6, 0))
			Objets.souder(m)
			TweenService:Create(m.PrimaryPart, TweenInfo.new(1.1, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { CFrame = CFrame.new(cx, o.y - 60, 0) * CFrame.Angles(0, 0, 0.7) }):Play()
			task.delay(1.2, retirer, c)
		end
	end
	-- certaines phrases du jeu web parlent de la touche E, qui n'existe pas ici
	local dit = s.dit and not string.find(s.dit, "%f[%w]E%f[%W]") and s.dit or ""
	return { ok = effet ~= "rate", nom = s.nom, msg = msg or dit, nouveau = nouveau, effet = effet }
end

rEcrire.OnServerInvoke = ecrire

rEffacer.OnServerEvent:Connect(function(j)
	local e = joueurs[j]
	while e and #e.objets > 0 do
		retirer(e.objets[1])
	end
end)

local fermerSiVide
rVoyage.OnServerEvent:Connect(function(j, ou)
	local e = joueurs[j]
	if not e or os.clock() - e.voyage < 0.5 then
		return
	end
	if ou == "blanche" then
		e.blanche = true
	elseif type(ou) == "number" and ou % 1 == 0 and ou >= 1 and ou <= math.min(e.max, NB + 1) then
		e.blanche = false
		e.page = ou
	else
		return
	end
	e.voyage = os.clock()
	while #e.objets > 0 do
		retirer(e.objets[1])
	end
	e.finie, e.pluie, e.essais = false, 0, 0
	fermerSiVide(j, e)
	placer(j, reprise(e))
end)

-- Les mots connus, pour la Collection : seulement des noms de notre dictionnaire.
rCollection.OnServerInvoke = function(j)
	local e, l = joueurs[j], {}
	for m in e and e.mots or {} do
		table.insert(l, m)
	end
	table.sort(l) -- les clés n'ont pas d'accent : « échelle » se range à E
	for i, m in l do
		l[i] = Lire.MOTS[m].nom
	end
	return l
end

---------------------------------------------------------------- la vie du livre

local function avancerPage(j, e, i)
	e.finie = true
	rFinie:FireClient(j, i, e.essais)
	if i + 1 > e.max then
		e.max = i + 1
		e.sale = true
		j.leaderstats.Page.Value = math.min(e.max, NB)
		j:SetAttribute("Max", e.max)
	end
end

-- En arrivant sur une page où il n'y a personne d'autre, on la retrouve neuve.
fermerSiVide = function(j, e)
	local pg = not e.blanche and plan.pages[e.page]
	if not pg then
		return
	end
	for k in joueurs do
		local r = k ~= j and racine(k)
		if r and Plan.pageEn(plan, r.Position.X) == e.page then
			return
		end
	end
	for _, o in pg.obstacles do
		local v = etats[o.i]
		if v.ouvert then
			fermer(o)
		elseif o.type == "perso" and (v.essais > 0 or next(v.faites)) then
			fermer(o)
		end
	end
end

local function protege(j, x)
	for k, e in joueurs do
		local a = e.abri
		if a and not a.fini then
			local r = racine(k)
			if r and (k == j or math.abs(r.Position.X - x) < 14) then
				return true
			end
		end
	end
	return false
end

local function surveiller(j, e, dt)
	local r, hum = racine(j)
	if not r then
		return
	end
	local x, y = r.Position.X, r.Position.Y
	local page = Plan.pageEn(plan, x)
	local sol = page == 0 and 0 or plan.pages[page] and plan.pages[page].y0 or plan.fin.y
	if y < sol - 24 then
		return eteindre(j, "Tombé entre deux lignes. On reprend.")
	end
	local pg = plan.pages[page]
	if not pg then
		return
	end
	if x > pg.lampe.x - 4 and y > pg.lampe.y - 3 and e.page == page and not e.finie then
		avancerPage(j, e, page)
	end
	local mouille = false
	for _, o in pg.obstacles do
		if x > o.x0 and x < o.x1 then
			if o.type == "eau" and y < o.y - 0.5 and not hum.Sit then
				return eteindre(j, "Pschitt. L’eau et toi, ça fait deux.")
			elseif o.type == "pluie" and y < o.y + 26 then
				mouille = true
			elseif o.type == "cle" and not etats[o.i].ouvert and y > o.y + o.h then
				ouvrir(o)
				dire(j, "Tu as la clé. La porte s’ouvre.", "bien")
			end
		end
	end
	if mouille and not protege(j, x) then
		e.pluie += dt
		if e.pluie > R.PLUIE_VIE then
			return eteindre(j, "Pschitt. Il te faut un abri.")
		end
	else
		e.pluie = math.max(0, e.pluie - dt * 2)
	end
	j:SetAttribute("Mouille", math.clamp(e.pluie / R.PLUIE_VIE, 0, 1))
	if os.clock() - e.portail > 1.5 then
		for _, c in choses do
			local p = c.portail
			if p then
				for _, q in { { p.a, p.b, 5 }, { p.b, p.a, -5 } } do
					if math.abs(x - q[1].X) < 2.2 and math.abs(y - q[1].Y) < 9 then
						e.portail = os.clock()
						local vers = q[2].X + q[3]
						if (Plan.solEn(plan, vers) or q[2].Y) ~= q[2].Y then
							vers = q[2].X -- le perchoir de la clé est étroit
						end
						return placer(j, vers, q[2].Y)
					end
				end
			end
		end
	end
end

local lent = 0
RunService.Heartbeat:Connect(function(dt)
	for _, c in table.clone(choses) do
		if c.navette then
			avancerNavette(c, dt)
		end
	end
	lent += dt
	if lent < 0.12 then
		return
	end
	local pas = lent
	lent = 0
	for j, e in joueurs do
		surveiller(j, e, pas)
	end
	local t = os.clock()
	for _, c in table.clone(choses) do
		if c.abriDe then
			local r = joueurs[c.qui] and racine(c.qui)
			if not r or t > c.abriFin or r.Position.X > c.abriDe.x1 + 6 then
				retirer(c)
			end
		elseif t - c.nee > R.DUREE_OBJET and not (c.navette and c.navette.etat == "va") then
			retirer(c)
		end
	end
	for _, o in plan.obstacles do
		local e = etats[o.i]
		if e.ouvert and t > e.fin then
			local pris = o.type == "plaque" and e.poids >= o.besoin
			local fin = (o.porte and o.porte.x1 or o.x1) + 8
			for j in joueurs do
				local r = racine(j)
				if r and r.Position.X > o.x0 - 24 and r.Position.X < fin then
					pris = true
				end
			end
			if not pris then
				fermer(o)
			end
		end
	end
end)

---------------------------------------------------------------- les joueurs

local function allumer(tete)
	local a = Instance.new("Attachment")
	a.Name = "Flamme"
	a.Position = Vector3.new(0, 1.5, 0)
	a.Parent = tete
	local f = Instance.new("ParticleEmitter")
	f.Rate = 26
	f.Lifetime = NumberRange.new(0.35, 0.6)
	f.Speed = NumberRange.new(2.5, 4)
	f.SpreadAngle = Vector2.new(12, 12)
	f.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.9), NumberSequenceKeypoint.new(1, 0) })
	f.Color = ColorSequence.new(Color3.fromHex("ffcc2e"), Color3.fromHex("e8402f"))
	f.LightEmission = 0.6
	f.LightInfluence = 0
	f.Parent = a
	local l = Instance.new("PointLight")
	l.Range = 18
	l.Brightness = 0.9
	l.Color = Color3.fromHex("ffb35a")
	l.Parent = a
end

-- Roblox remplace la tête quand l'apparence du joueur arrive : on rallume la flamme sur la nouvelle.
local function flamme(c)
	c.ChildAdded:Connect(function(p)
		if p.Name == "Head" then
			allumer(p)
		end
	end)
	local tete = c:FindFirstChild("Head")
	if tete then
		allumer(tete)
	end
end

local function garder(j)
	local e = joueurs[j]
	if e and e.pret and e.sale then
		e.sale = false
		if not Sauvegarde.garder(j.UserId, e.max, e.mots) then
			e.sale = true
		end
	end
end

local function arrive(j)
	if joueurs[j] then
		return
	end
	local e = { page = 1, max = 1, mots = {}, nbMots = 0, objets = {}, essais = 0, finie = false, dernier = 0, eteint = 0, pluie = 0, voyage = 0, portail = 0, blanche = true }
	joueurs[j] = e
	local stats = Instance.new("Folder")
	stats.Name = "leaderstats"
	for _, n in { "Page", "Mots" } do
		local v = Instance.new("IntValue")
		v.Name = n
		v.Value = n == "Page" and 1 or 0
		v.Parent = stats
	end
	stats.Parent = j
	j:SetAttribute("Max", 1)
	j:SetAttribute("Mots", 0)

	j.CharacterAdded:Connect(function(c)
		task.spawn(flamme, c)
		c:WaitForChild("HumanoidRootPart", 10)
		local hum = c:WaitForChild("Humanoid", 10)
		hum.Died:Once(function()
			task.wait(2)
			if j.Parent then
				j:LoadCharacter()
			end
		end)
		task.wait()
		placer(j, reprise(e))
	end)
	j:LoadCharacter()

	local v, ok = Sauvegarde.lire(j.UserId)
	if not joueurs[j] then
		return
	end
	e.pret = ok -- si la lecture a échoué, on n'écrit rien par-dessus
	if type(v) == "table" then
		e.max = math.max(e.max, math.clamp(tonumber(v.page) or 1, 1, NB + 1))
		for m in string.gmatch(type(v.mots) == "string" and v.mots or "", "[^|]+") do
			if Lire.MOTS[m] and not e.mots[m] then
				e.mots[m] = true
				e.nbMots += 1
			end
		end
		stats.Page.Value = math.min(e.max, NB)
		stats.Mots.Value = e.nbMots
		j:SetAttribute("Max", e.max)
		j:SetAttribute("Mots", e.nbMots)
	end
	j:SetAttribute("Pret", true)
	if not ok then
		dire(j, "La sauvegarde ne répond pas : ta progression ne sera pas gardée cette fois.", "alerte")
	end
end

Players.PlayerAdded:Connect(arrive)
for _, j in Players:GetPlayers() do
	task.spawn(arrive, j)
end
Players.PlayerRemoving:Connect(function(j)
	garder(j)
	local e = joueurs[j]
	while e and #e.objets > 0 do
		retirer(e.objets[1])
	end
	joueurs[j] = nil
end)
game:BindToClose(function()
	for j in table.clone(joueurs) do
		task.spawn(garder, j)
	end
	task.wait(RunService:IsStudio() and 1 or 5)
end)
task.spawn(function()
	while true do
		task.wait(90)
		for j in table.clone(joueurs) do
			garder(j)
		end
	end
end)
