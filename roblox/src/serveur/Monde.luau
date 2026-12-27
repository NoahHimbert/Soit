-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- Construit le livre géant : sols, eaux, portes, personnages, lampes et décors en papier découpé.
local Partage = game:GetService("ReplicatedStorage").Soit
local R = require(Partage.Reglages)
local Pages = require(Partage.Pages)
local Lire = require(script.Parent.Lire)
local Objets = require(script.Parent.Objets)
local U, Z = R.U, R.LARGE
local hex, piece = Objets.hex, Objets.piece

local function bloc(parent, nom, x0, x1, y0, y1, prof, couleur, solide, z)
	local p = piece("Part", parent, Vector3.new(x1 - x0, y1 - y0, prof), CFrame.new((x0 + x1) / 2, (y0 + y1) / 2, z or 0), hex(couleur))
	p.Name = nom
	p.CanCollide = solide or false
	p.CanQuery = solide or false
	return p
end

local function ecriteau(parent, cf, l, h, texte, couleur, taille, police)
	local p = piece("Part", parent, Vector3.new(l, h, 0.2), cf, Color3.new(1, 1, 1))
	p.Name = "Ecriteau"
	p.Transparency = 1
	local g = Instance.new("SurfaceGui")
	g.Face = Enum.NormalId.Back -- la face tournée vers la caméra (+Z)
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	g.PixelsPerStud = 14
	g.LightInfluence = 0
	g.Parent = p
	local t = Instance.new("TextLabel")
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundTransparency = 1
	t.Text = texte
	t.TextColor3 = hex(couleur)
	t.TextSize = taille
	t.TextWrapped = true
	t.Font = police or Enum.Font.Merriweather
	t.Parent = g
	return t, p
end

local function bulle(parent, adornee, texte, haut, l)
	local g = Instance.new("BillboardGui")
	g.Name = "Bulle"
	g.Size = UDim2.fromScale(l or 14, 3.4)
	g.StudsOffset = Vector3.new(0, haut, 0)
	g.MaxDistance = 140
	g.LightInfluence = 0
	g.Adornee = adornee
	g.Parent = parent
	local t = Instance.new("TextLabel")
	t.Name = "Texte"
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundColor3 = hex("fffaf0")
	t.TextColor3 = hex("241229")
	t.TextScaled = true
	t.TextWrapped = true
	t.Font = Enum.Font.GothamMedium
	t.Text = texte
	t.Parent = g
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0.25, 0)
	c.Parent = t
	local m = Instance.new("UIPadding")
	m.PaddingLeft, m.PaddingRight = UDim.new(0.04, 0), UDim.new(0.04, 0)
	m.PaddingTop, m.PaddingBottom = UDim.new(0.1, 0), UDim.new(0.1, 0)
	m.Parent = t
	return t
end

-- Une chose du dictionnaire, mise à la hauteur voulue (en studs)
local function figure(parent, mot, haut, x, y, z, teinte, ep)
	local s = assert(Lire.MOTS[mot], "mot absent du dictionnaire : " .. mot)
	local d = Lire.dessin(s.dessin)
	local m = Objets.fabriquer(d, { echelle = haut / U / d.h, teinte = teinte, epaisseur = ep })
	m:PivotTo(CFrame.new(x, y, z))
	m.Parent = parent
	return m
end

local function decor(dossier, pal, x0, x1, y, i)
	local P = Pages.PALETTES[pal]
	bloc(dossier, "Ciel", x0, x1, y - 130, y + 190, 1, P.ciel, false, -95)
	local alea = Random.new(i * 77 + 5)
	local function disque(x, yy, r, z, c)
		local p = piece("Part", dossier, Vector3.new(1.5, r * 2, r * 2), CFrame.new(x, yy, z) * CFrame.Angles(0, math.rad(90), 0), hex(c))
		p.Shape = Enum.PartType.Cylinder
		p.CastShadow = false
	end
	disque(x0 + (x1 - x0) * alea:NextNumber(0.3, 0.7), y + 52, 15, -90, P.soleil)
	for _, c in { { P.loin, -78, 26, 40 }, { P.mi, -58, 16, 30 } } do
		local x = x0 + 8
		while x < x1 do
			local r = alea:NextNumber(c[3], c[4])
			disque(math.min(x, x1 - 10), y - 14 - alea:NextNumber(0, 8), r, c[2] + alea:NextNumber(0, 6), c[1])
			x += r * 1.15
		end
	end
end

local function construire(plan)
	local monde = Instance.new("Folder")
	monde.Name = "Livre"
	local vues = {} -- par obstacle : les pièces à ouvrir, fermer, faire parler

	local function palette(page)
		local p = Pages.PAGES[page]
		return Pages.PALETTES[p and p.pal or page == 0 and "blanche" or "aube"]
	end

	for _, s in plan.sols do
		local P = palette(s.page)
		bloc(monde, "Sol", s.x0, s.x1, s.y - 46, s.y - 1, Z, P.sol, true)
		bloc(monde, "Herbe", s.x0, s.x1, s.y - 1, s.y, Z + 0.6, P.herbe, true)
	end
	-- Deux vitres invisibles : on ne sort pas du livre.
	local x0, x1 = plan.blanche.x0, plan.fin.x1
	for x = x0, x1, 400 do
		for _, z in { -Z / 2 - 1, Z / 2 + 1 } do
			bloc(monde, "Bord", x, math.min(x + 400, x1), -150, 500, 2, "ffffff", true, z).Transparency = 1
		end
	end
	for _, x in { x0 - 1, x1 + 1 } do
		bloc(monde, "Bord", x - 1, x + 1, -150, 500, Z + 4, "ffffff", true).Transparency = 1
	end

	-- la page blanche
	decor(monde, "blanche", x0 - 60, 0, 0, 0)
	ecriteau(monde, CFrame.new(-R.BLANCHE / 2, 46, -50), 120, 30, "Soit", "241229", 300)
	ecriteau(monde, CFrame.new(-R.BLANCHE / 2, 28, -50), 130, 10, "Écris un mot, et la chose apparaît.", "e8402f", 62)
	ecriteau(monde, CFrame.new(-R.BLANCHE / 2, 21, -50), 130, 6, "Créé par Noah Himbert", "241229", 34)
	ecriteau(monde, CFrame.new(-12, 14, -Z / 2), 24, 8, "Le livre commence ici  →", "241229", 40)

	for i, pg in plan.pages do
		local p = Pages.PAGES[i]
		local P = Pages.PALETTES[p.pal]
		decor(monde, p.pal, pg.x0, pg.x1, pg.y0, i)
		local clair = p.pal == "nuit"
		ecriteau(monde, CFrame.new(pg.x0 + 20, pg.y0 + 30, -50), 60, 12, i .. ". " .. p.titre, clair and "fffaf0" or "241229", 78)

		-- la lampe de fin de page
		local l = Instance.new("Model")
		l.Name = "Lampe" .. i
		bloc(l, "Pied", pg.lampe.x - 0.4, pg.lampe.x + 0.4, pg.lampe.y, pg.lampe.y + 9, 0.8, "241229", false, -4)
		bloc(l, "Chapeau", pg.lampe.x - 1.9, pg.lampe.x + 1.9, pg.lampe.y + 12, pg.lampe.y + 12.8, 3.8, "241229", false, -4)
		local v = bloc(l, "Verre", pg.lampe.x - 1.3, pg.lampe.x + 1.3, pg.lampe.y + 9, pg.lampe.y + 12, 2.6, "fffaf0", false, -4)
		v:SetAttribute("Page", i)
		l.Parent = monde

		for _, o in pg.obstacles do
			local vue = { modele = Instance.new("Model") }
			vue.modele.Name = "Obstacle" .. o.i
			vue.modele.Parent = monde
			local m = vue.modele
			local cx = (o.x0 + o.x1) / 2
			if o.type == "eau" then
				vue.eau = bloc(m, "Eau", o.x0, o.x1, o.fond, o.surface, Z, P.eau, false)
				vue.eau.Transparency = 0.25
				bloc(m, "Fond", o.x0, o.x1, o.fond - 26, o.fond, Z, P.sol, true)
				vue.glace = bloc(m, "Glace", o.x0, o.x1, o.y - 1, o.y - 0.1, Z, "d6f6fb", false)
				vue.glace.Transparency = 1
				vue.glace.Material = Enum.Material.Ice
			elseif o.type == "cle" then
				bloc(m, "Perchoir", o.x0, o.x1, o.y + o.h - 1.5, o.y + o.h, Z, P.herbe, true)
				vue.cle = figure(m, "cle", 3.4, cx, o.y + o.h + 1.6, 0, "ffcc2e", 0.6)
			elseif o.type == "ronces" then
				vue.corps = Instance.new("Model")
				vue.corps.Parent = m
				local alea = Random.new(o.i)
				for _ = 1, 26 do
					local pi = piece("Part", vue.corps, Vector3.new(0.7, alea:NextNumber(5, 12), 0.7), CFrame.new(alea:NextNumber(o.x0 + 1, o.x1 - 1), o.y + alea:NextNumber(2, 11), alea:NextNumber(-Z / 2 + 1, Z / 2 - 1)) * CFrame.Angles(alea:NextNumber(-1, 1), 0, alea:NextNumber(-1.2, 1.2)), hex(alea:NextNumber() < 0.5 and "1f6e46" or "43a85f"))
					pi.Name = "Tige"
				end
			elseif o.type == "roc" then
				vue.corps = Instance.new("Model")
				vue.corps.Parent = m
				bloc(vue.corps, "Mur", o.x0, o.x1, o.y, o.y + 14.4, Z, "b4b8c4")
				for k, f in { { 0.1, 2, 9, 0.5 }, { 0.5, 6, 7, -0.6 }, { 0.75, 10, 6, 0.8 }, { 0.3, 11, 4, -0.9 } } do
					local pf = piece("Part", vue.corps, Vector3.new(0.35, f[3], Z + 0.1 + k * 0.02), CFrame.new(o.x0 + f[1] * (o.x1 - o.x0), o.y + f[2], 0) * CFrame.Angles(0, 0, f[4]), hex("3a3046"))
					pf.Name = "Fissure"
				end
			elseif o.type == "plaque" then
				vue.plaque = bloc(m, "Dalle", o.x0, o.x1, o.y, o.y + 0.5, Z - 3, "ffcc2e", true)
				vue.texte = bulle(m, vue.plaque, "0 / " .. o.besoin, 16, 8)
			elseif o.type == "bete" then
				vue.corps = figure(m, o.qui, o.qui == "chat" and 11 or 18, cx, o.y, 0, nil, 5)
				vue.texte = bulle(m, vue.corps.PrimaryPart, o.dit, o.qui == "chat" and 14 or 21, 18)
			elseif o.type == "perso" then
				local q = Pages.PERSOS[o.qui]
				vue.corps = figure(m, q.dessin, 15, cx, o.y, 0, q.teinte, 4)
				vue.texte = bulle(m, vue.corps.PrimaryPart, q.dit, 19, 22)
				vue.coeurs = bulle(m, vue.corps.PrimaryPart, q.nom .. "   ♡ ♡ ♡", 22.4, 14)
			elseif o.type == "pluie" then
				local n = bloc(m, "Nuee", o.x0, o.x1, o.y + 26, o.y + 30, Z, "8d93a8")
				local e = Instance.new("ParticleEmitter") -- des gouttes, faute de vraies virgules
				e.EmissionDirection = Enum.NormalId.Bottom
				e.Rate = 160
				e.Lifetime = NumberRange.new(0.75)
				e.Speed = NumberRange.new(36)
				e.Size = NumberSequence.new(0.45)
				e.Color = ColorSequence.new(hex(P.eau))
				e.LightInfluence = 0
				e.Parent = n
			end
			-- ce qui barre la route : une paroi invisible, plus haute que tout saut
			if o.type == "ronces" or o.type == "roc" or o.type == "bete" or o.type == "perso" then
				vue.barre = bloc(m, "Barre", o.x0, o.x1, o.y, o.y + 90, Z, "ffffff", true)
				vue.barre.Transparency = 1
			end
			if o.porte then
				local d = o.porte
				vue.barre = bloc(m, "Barre", d.x0, d.x1, o.y, o.y + 90, Z, "ffffff", true)
				vue.barre.Transparency = 1
				vue.porte = Instance.new("Model")
				bloc(vue.porte, "Porte", d.x0, d.x1, o.y, o.y + 14, Z, "8a4a22")
				bloc(vue.porte, "Bande", d.x0 - 0.1, d.x1 + 0.1, o.y + 10, o.y + 11, Z + 0.2, "ffcc2e")
				bloc(vue.porte, "Bande", d.x0 - 0.1, d.x1 + 0.1, o.y + 3, o.y + 4, Z + 0.2, "ffcc2e")
				vue.porte.Parent = m
			end
			vues[o.i] = vue
		end
	end

	-- la fin
	local f = plan.fin
	decor(monde, "aube", f.x0, f.x1 + 60, f.y, 99)
	ecriteau(monde, CFrame.new(f.x0 + 40, f.y + 38, -50), 90, 14, "Le monde a retrouvé ses mots.", "241229", 76)
	ecriteau(monde, CFrame.new(f.x0 + 40, f.y + 26, -50), 90, 8, "Merci d’avoir joué. Soit, créé par Noah Himbert.", "e8402f", 44)
	return monde, vues
end

return { construire = construire, bulle = bulle }
