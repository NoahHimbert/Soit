-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- Fabrique une chose en relief à partir de son dessin, comme un découpage en carton épais.
-- L'origine du modèle est au milieu, en bas.
local R = require(game:GetService("ReplicatedStorage").Soit.Reglages)
local U = R.U

local function hex(c)
	return Color3.fromHex(c)
end

local function piece(classe, parent, taille, cf, couleur)
	local p = Instance.new(classe)
	p.Anchored = true
	p.CanCollide = false
	p.CanTouch = false
	p.CanQuery = false
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Material = Enum.Material.SmoothPlastic
	p.Size = taille
	p.CFrame = cf
	p.Color = couleur
	p.Parent = parent
	return p
end

-- Un triangle = deux coins droits dos à dos.
local function triangle(parent, a, b, c, ep, couleur)
	local ab, ac, bc = b - a, c - a, c - b
	local abd, acd, bcd = ab:Dot(ab), ac:Dot(ac), bc:Dot(bc)
	if abd > acd and abd > bcd then
		c, a = a, c
	elseif acd > bcd and acd > abd then
		a, b = b, a
	end
	ab, ac, bc = b - a, c - a, c - b
	local droite = ac:Cross(ab).Unit
	local haut = bc:Cross(droite).Unit
	local fond = bc.Unit
	local hauteur = math.abs(ab:Dot(haut))
	local l1, l2 = math.abs(ab:Dot(fond)), math.abs(ac:Dot(fond))
	if l1 > 0.05 then
		piece("WedgePart", parent, Vector3.new(ep, hauteur, l1), CFrame.fromMatrix((a + b) / 2, droite, haut, fond), couleur)
	end
	if l2 > 0.05 then
		piece("WedgePart", parent, Vector3.new(ep, hauteur, l2), CFrame.fromMatrix((a + c) / 2, -droite, haut, -fond), couleur)
	end
end

-- d : le dessin lu par Lire.dessin ; o : { echelle, teinte, epaisseur, lumiere, transparence }
local function fabriquer(d, o)
	local k = (o.echelle or 1) * U / 100
	local L, H = d.w * k * 100, d.h * k * 100
	local ep = o.epaisseur or math.clamp(math.min(L, H) * 0.45, 0.8, 5)
	local m = Instance.new("Model")
	m.Name = "Chose"
	local racine = piece("Part", m, Vector3.new(0.2, 0.2, 0.2), CFrame.new(), Color3.new(1, 1, 1))
	racine.Name = "Racine"
	racine.Transparency = 1
	m.PrimaryPart = racine
	local X = -L / 2
	for i, f in d.formes do
		local couleur = hex((o.teinte and f.couleur == d.dominante) and o.teinte or f.couleur)
		local e = ep + (i - 1) * 0.07 -- chaque forme dépasse un peu de la précédente, devant comme derrière
		for _, p in f.prims do
			if p[1] == "B" then
				piece("Part", m, Vector3.new(math.max(p[4] * k, 0.08), math.max(p[5] * k, 0.08), e), CFrame.new(X + p[2] * k, p[3] * k, 0) * CFrame.Angles(0, 0, math.rad(p[6])), couleur)
			elseif p[1] == "O" then
				local q = piece("Part", m, Vector3.new(e, math.max(p[5] * 2 * k, 0.1), math.max(p[4] * 2 * k, 0.1)), CFrame.new(X + p[2] * k, p[3] * k, 0) * CFrame.Angles(0, math.rad(90), 0), couleur)
				if math.abs(p[4] - p[5]) <= 0.04 * p[4] then
					q.Shape = Enum.PartType.Cylinder
				else -- un ovale : le cylindre d'un maillage suit la taille de la pièce
					local c = Instance.new("SpecialMesh")
					c.MeshType = Enum.MeshType.Cylinder
					c.Parent = q
				end
			else
				triangle(m, Vector3.new(X + p[2] * k, p[3] * k, 0), Vector3.new(X + p[4] * k, p[5] * k, 0), Vector3.new(X + p[6] * k, p[7] * k, 0), e, couleur)
			end
		end
	end
	if o.lumiere then
		local a = Instance.new("Attachment")
		a.Position = Vector3.new(0, H / 2, ep)
		a.Parent = racine
		local l = Instance.new("PointLight")
		l.Range = 46
		l.Brightness = 2.2
		l.Color = hex("ffe2a0")
		l.Parent = a
	end
	return m, L, H, ep
end

-- Le dessus de la chose, en studs, colonne par colonne : { {x0, x1, y}, ... } avec x compté depuis le milieu.
local function dessus(d, echelle)
	local k = echelle * U
	local n, l, r = #d.relief, d.w * k, {}
	for i, y in d.relief do
		if y >= 0 then
			table.insert(r, { x0 = -l / 2 + (i - 1) / n * l, x1 = -l / 2 + i / n * l, y = y * k })
		end
	end
	return r
end

-- Ce sur quoi on marche : invisible, simple et sans trou.
local function solides(m, colonnes, prof)
	local function mur(x0, x1, y0, y1)
		local p = piece("Part", m, Vector3.new(x1 - x0, y1 - y0, prof), CFrame.new((x0 + x1) / 2, (y0 + y1) / 2, 0), Color3.new(1, 1, 1))
		p.Name = "Solide"
		p.Transparency = 1
		p.CanCollide = true
		p.CanQuery = true
	end
	local i = 1
	while i <= #colonnes do -- les colonnes voisines de même hauteur ne font qu'un bloc
		local a, j = colonnes[i], i
		while colonnes[j + 1] and math.abs(colonnes[j + 1].y - a.y) < 0.35 and math.abs(colonnes[j + 1].x0 - colonnes[j].x1) < 0.05 do
			j += 1
		end
		mur(a.x0, colonnes[j].x1, 0, math.max(a.y, 0.2))
		i = j + 1
	end
end

-- Attache tout à la racine : il suffit alors de déplacer la racine.
local function souder(m)
	local r = m.PrimaryPart
	for _, p in m:GetDescendants() do
		if p:IsA("BasePart") and p ~= r then
			local w = Instance.new("WeldConstraint")
			w.Part0, w.Part1 = r, p
			w.Parent = p
			p.Massless = true
			p.Anchored = false
		end
	end
end

return { fabriquer = fabriquer, dessus = dessus, solides = solides, triangle = triangle, souder = souder, piece = piece, hex = hex }
