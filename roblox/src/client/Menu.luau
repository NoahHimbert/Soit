-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- L'accueil, le choix des pages, la Collection et le panneau de fin de page.
local Players = game:GetService("Players")
local StarterGui = game:GetService("StarterGui")
local TweenService = game:GetService("TweenService")
local Partage = game:GetService("ReplicatedStorage"):WaitForChild("Soit")
local Pages = require(Partage:WaitForChild("Pages"))
local Liens = Partage:WaitForChild("Liens")
local moi = Players.LocalPlayer
local hex = Color3.fromHex
local NB = #Pages.PAGES
local ENCRE, PAPIER, NUIT = hex("241229"), hex("fffaf0"), hex("120a30")
local TITRE, TEXTE, GRAS = Enum.Font.Merriweather, Enum.Font.GothamMedium, Enum.Font.GothamBold

local Menu = { ecran = "accueil" } -- accueil, pages, collection, fin, ou nil quand on joue

-- gui : l'écran du jeu ; faire : fabrique ; change(ouvert) : prévient l'écran de jeu
function Menu.installer(gui, faire, change)
	local cadres = {}
	local function etiquette(parent, props)
		local t = faire("TextLabel", parent, { BackgroundTransparency = 1, TextColor3 = ENCRE, Font = TEXTE, TextSize = 15, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, Text = "" })
		for k, v in props do
			t[k] = v
		end
		return t
	end
	local function coin(o, r)
		faire("UICorner", o, { CornerRadius = UDim.new(0, r) })
	end
	local function tuile(parent, couleur, titre, taille, encre)
		local b = faire("TextButton", parent, { BackgroundColor3 = hex(couleur), Text = "", AutoButtonColor = true })
		coin(b, 8)
		faire("UIPadding", b, { PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 8), PaddingTop = UDim.new(0, 8), PaddingBottom = UDim.new(0, 8) })
		local t = etiquette(b, { Name = "Titre", Size = UDim2.new(1, 0, 1, -22), Font = TITRE, TextSize = taille, Text = titre, TextColor3 = encre or ENCRE, TextYAlignment = Enum.TextYAlignment.Bottom })
		local s = etiquette(b, { Name = "Sous", Position = UDim2.new(0, 0, 1, -20), Size = UDim2.new(1, 0, 0, 20), TextSize = 14, TextColor3 = encre or ENCRE, TextTruncate = Enum.TextTruncate.AtEnd, TextWrapped = false })
		return b, s, t
	end
	-- un écran plein, sombre, avec un titre et un bouton Retour
	local function plein(nom, titre)
		local c = faire("Frame", gui, { Name = nom, Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Visible = false, ZIndex = 20 })
		faire("Frame", c, { Name = "Fond", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1.6, 1.6), BackgroundColor3 = NUIT, BorderSizePixel = 0, Active = true })
		local r = faire("TextButton", c, { Name = "Retour", Position = UDim2.fromOffset(14, 10), Size = UDim2.fromOffset(104, 44), BackgroundColor3 = PAPIER, Text = "← Retour", TextColor3 = ENCRE, TextSize = 17, Font = GRAS })
		coin(r, 10)
		etiquette(c, { Position = UDim2.fromOffset(134, 10), Size = UDim2.new(1, -150, 0, 44), Text = titre, Font = TITRE, TextSize = 32, TextColor3 = PAPIER })
		local l = faire("ScrollingFrame", c, { Name = "Liste", Position = UDim2.fromOffset(14, 64), Size = UDim2.new(1, -28, 1, -74), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 8, ScrollBarImageColor3 = PAPIER, CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollingDirection = Enum.ScrollingDirection.Y })
		cadres[nom] = c
		r.Activated:Connect(function()
			Menu.montrer("accueil")
		end)
		return c, l
	end

	-- L'accueil ------------------------------------------------------------
	local accueil = faire("Frame", gui, { Name = "accueil", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 20 })
	cadres.accueil = accueil
	local jouer, sJouer = tuile(accueil, "c92f20", "Jouer", 38, PAPIER)
	local bPages, sPages = tuile(accueil, "ffcc2e", "Les pages", 22)
	local bBlanche, sBlanche = tuile(accueil, "9be8da", "Page blanche", 22)
	local bColl, sColl = tuile(accueil, "cfc4ff", "Collection", 22)
	sBlanche.Text = "Aucun but, tout permis"
	local credit = etiquette(accueil, { Name = "Credit", AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -4), Size = UDim2.new(1, 0, 0, 20), TextColor3 = PAPIER, TextSize = 14, Text = "Créé par Noah Himbert. © 2026, tous droits réservés.", TextXAlignment = Enum.TextXAlignment.Center })
	credit.ZIndex = 21
	local function ranger()
		local s = gui.AbsoluteSize
		local L = math.min(s.X - 24, 1080)
		local x0, g = (s.X - L) / 2, 10
		for _, t in { sJouer, sPages, sBlanche, sColl } do
			t.TextSize = s.X >= 640 and s.X < 900 and 12 or 14 -- téléphone couché : les tuiles sont étroites
		end
		if s.X < 640 then -- téléphone debout
			local y = math.min(s.Y * 0.56, s.Y - 340) -- la place des tuiles et de la signature
			jouer.Position, jouer.Size = UDim2.fromOffset(x0, y), UDim2.fromOffset(L, 92)
			for i, b in { bPages, bBlanche, bColl } do
				b.Position, b.Size = UDim2.fromOffset(x0, y + 102 + (i - 1) * 72), UDim2.fromOffset(L, 64)
			end
		else
			local h = math.clamp(s.Y * 0.3, 104, 200)
			local y = s.Y - h - 32
			local lj = L * 0.31
			jouer.Position, jouer.Size = UDim2.fromOffset(x0, y), UDim2.fromOffset(lj, h)
			local l = (L - lj - 3 * g) / 3
			for i, b in { bPages, bBlanche, bColl } do
				b.Position, b.Size = UDim2.fromOffset(x0 + lj + g + (i - 1) * (l + g), y), UDim2.fromOffset(l, h)
			end
		end
	end
	gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(ranger)
	ranger()

	-- Le voyage ------------------------------------------------------------
	local voile = faire("Frame", gui, { Name = "Voile", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1.6, 1.6), BackgroundColor3 = NUIT, BorderSizePixel = 0, BackgroundTransparency = 1, ZIndex = 50 })
	local enRoute = false
	function Menu.aller(ou)
		if enRoute then
			return
		end
		enRoute = true
		TweenService:Create(voile, TweenInfo.new(0.2), { BackgroundTransparency = 0 }):Play()
		task.wait(0.22)
		Liens.Voyage:FireServer(ou)
		task.wait(0.35) -- le temps d'arriver, derrière le voile
		Menu.montrer(nil)
		TweenService:Create(voile, TweenInfo.new(0.3), { BackgroundTransparency = 1 }):Play()
		enRoute = false
	end
	local function suivante()
		local m = moi:GetAttribute("Max") or 1
		return m > NB and 1 or m
	end
	jouer.Activated:Connect(function()
		Menu.aller(suivante())
	end)
	bPages.Activated:Connect(function()
		Menu.montrer("pages")
	end)
	bBlanche.Activated:Connect(function()
		Menu.aller("blanche")
	end)

	-- Les pages ------------------------------------------------------------
	local _, liste = plein("pages", "Les pages")
	local grille = faire("UIGridLayout", liste, { CellPadding = UDim2.fromOffset(10, 10), CellSize = UDim2.fromOffset(180, 104), SortOrder = Enum.SortOrder.LayoutOrder })
	local function mailles()
		local l = gui.AbsoluteSize.X - 28 - 12
		local n = math.clamp(math.floor(l / 165), 2, 5)
		grille.CellSize = UDim2.fromOffset(math.floor((l - (n - 1) * 10) / n), 104)
	end
	gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(mailles)
	mailles()
	local cases = {}
	for i, p in Pages.PAGES do
		local P = Pages.PALETTES[p.pal]
		local b, s, t = tuile(liste, P.ciel, "", 17, p.pal == "nuit" and PAPIER or ENCRE)
		b.LayoutOrder = i
		local n = etiquette(b, { Name = "Numero", Size = UDim2.new(1, -24, 0, 26), Font = TITRE, TextSize = 24, Text = tostring(i), TextColor3 = t.TextColor3 })
		local rond = faire("Frame", b, { Name = "Lampe", AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -4, 0, 4), Size = UDim2.fromOffset(18, 18), BackgroundColor3 = hex("fff8c9") }) -- plus claire que les cases jaunes
		coin(rond, 9)
		faire("UIStroke", rond, { Color = ENCRE, Thickness = 2 })
		cases[i] = { b = b, s = s, t = t, n = n, rond = rond, p = p, couleur = b.BackgroundColor3, encre = t.TextColor3 }
		b.Activated:Connect(function()
			if i <= (moi:GetAttribute("Max") or 1) then
				Menu.aller(i)
			end
		end)
	end

	-- La Collection --------------------------------------------------------
	local _, mots = plein("collection", "Collection")
	faire("UIListLayout", mots, { Padding = UDim.new(0, 2), SortOrder = Enum.SortOrder.LayoutOrder })
	local function collection()
		for _, o in mots:GetChildren() do
			if o:IsA("TextLabel") then
				o:Destroy()
			end
		end
		local ok, l = pcall(Liens.Collection.InvokeServer, Liens.Collection)
		l = ok and type(l) == "table" and l or {}
		local function bloc(ordre, t, taille)
			etiquette(mots, { LayoutOrder = ordre, Size = UDim2.new(1, -14, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, TextColor3 = PAPIER, TextSize = taille, Text = t })
		end
		bloc(0, not ok and "La Collection ne répond pas. Réessaie." or #l == 0 and "Encore vide. Chaque mot que tu écris vient se ranger ici." or #l .. (#l > 1 and " mots trouvés." or " mot trouvé."), 18)
		for i = 1, #l, 60 do -- par paquets, pour ne pas fabriquer des milliers d'étiquettes
			bloc(i, table.concat(l, "   ·   ", i, math.min(i + 59, #l)), 17)
		end
	end
	bColl.Activated:Connect(function()
		Menu.montrer("collection")
		collection()
	end)

	-- La fin d'une page ------------------------------------------------------
	local fin = faire("Frame", gui, { Name = "fin", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.48), Size = UDim2.new(0.86, 0, 0, 224), BackgroundColor3 = PAPIER, Visible = false, ZIndex = 20, Active = true })
	faire("UISizeConstraint", fin, { MaxSize = Vector2.new(440, 224) })
	coin(fin, 14)
	faire("UIStroke", fin, { Color = ENCRE, Thickness = 3 })
	cadres.fin = fin
	local function poserFin() -- écran large : à droite, pour voir la lampe s'allumer
		local l = gui.AbsoluteSize.X
		fin.Position = l < 700 and UDim2.fromScale(0.5, 0.48) or UDim2.new(0, math.min(l * 0.68, l - 232), 0.48, 0)
	end
	gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(poserFin)
	poserFin()
	local fTitre = etiquette(fin, { Position = UDim2.fromOffset(20, 14), Size = UDim2.new(1, -40, 0, 46), Font = TITRE, TextSize = 38, Text = "Allumée." })
	local fTexte = etiquette(fin, { Position = UDim2.fromOffset(20, 62), Size = UDim2.new(1, -40, 0, 42), TextSize = 17 })
	local function choix(nom, pos, taille, fond, encre)
		local b = faire("TextButton", fin, { Name = nom, Position = pos, Size = taille, BackgroundColor3 = hex(fond), Text = nom, TextColor3 = encre, TextSize = 19, Font = GRAS })
		coin(b, 10)
		return b
	end
	local fSuite = choix("Page suivante", UDim2.fromOffset(20, 110), UDim2.new(1, -40, 0, 50), "c92f20", PAPIER)
	local fRefaire = choix("Refaire", UDim2.fromOffset(20, 168), UDim2.new(0.5, -25, 0, 44), "ffcc2e", ENCRE)
	local fMenu = choix("Menu", UDim2.new(0.5, 5, 0, 168), UDim2.new(0.5, -25, 0, 44), "cfc4ff", ENCRE)
	local pageFinie = 1
	local function suite()
		Menu.aller(pageFinie + 1) -- après la vingtième vient la scène de fin
	end
	fSuite.Activated:Connect(suite)
	fRefaire.Activated:Connect(function()
		Menu.aller(pageFinie)
	end)
	fMenu.Activated:Connect(function()
		Menu.montrer("accueil")
	end)
	Liens.Finie.OnClientEvent:Connect(function(i, n)
		pageFinie = i
		fTexte.Text = i .. ". " .. Pages.PAGES[i].titre .. "\n" .. (n > 1 and n .. " mots écrits." or n == 1 and "Un seul mot. Parfait." or "Sans un mot. Chapeau.")
		fSuite.Text = i == NB and "Voir la fin" or "Page suivante"
		fTitre.Text = i == NB and "Tout est allumé." or "Allumée."
		Menu.montrer("fin")
	end)

	-- Entrée valide le choix principal
	function Menu.valider()
		if Menu.ecran == "accueil" then
			Menu.aller(suivante())
		elseif Menu.ecran == "fin" then
			suite()
		end
	end

	local function actualiser()
		local m = moi:GetAttribute("Max") or 1
		local k = suivante()
		sJouer.Text = "Page " .. k .. " : " .. Pages.PAGES[k].titre
		sPages.Text = math.min(m - 1, NB) .. (m > 2 and " lampes sur " or " lampe sur ") .. NB
		local n = moi:GetAttribute("Mots") or 0
		sColl.Text = n == 0 and "Encore vide" or n .. (n > 1 and " mots" or " mot")
		for i, c in cases do
			local ouverte = i <= m
			c.b.AutoButtonColor = ouverte
			c.b.BackgroundColor3 = ouverte and c.couleur or hex("3a3158")
			c.t.Text = c.p.titre
			c.t.TextColor3 = ouverte and c.encre or hex("a79fc4")
			c.n.TextColor3 = c.t.TextColor3
			c.s.TextColor3 = c.t.TextColor3
			c.s.Text = not ouverte and "Pas encore ouverte" or i < m and "Lampe allumée" or "À toi de jouer"
			c.rond.Visible = i < m
		end
	end
	moi:GetAttributeChangedSignal("Max"):Connect(actualiser)
	moi:GetAttributeChangedSignal("Mots"):Connect(actualiser)
	actualiser()

	local commandes
	local function bouger() -- pendant un menu, les touches ne déplacent pas le personnage
		local c = moi.Character or moi.CharacterAdded:Wait()
		c:WaitForChild("Humanoid", 10)
		pcall(function()
			commandes = commandes or require(moi:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule")):GetControls()
			if Menu.ecran == nil then
				commandes:Enable()
			else
				commandes:Disable()
			end
		end)
	end
	function Menu.montrer(nom)
		Menu.ecran = nom
		for n, c in cadres do
			c.Visible = n == nom
		end
		pcall(StarterGui.SetCoreGuiEnabled, StarterGui, Enum.CoreGuiType.PlayerList, nom == nil)
		change(nom ~= nil)
		task.spawn(bouger)
	end
	Menu.montrer("accueil")
end

return Menu
