-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- L'écran du joueur : la barre d'écriture, les textes, la caméra de côté, les ambiances.
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local Lighting = game:GetService("Lighting")
local UserInputService = game:GetService("UserInputService")
local TweenService = game:GetService("TweenService")
local CollectionService = game:GetService("CollectionService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local StarterGui = game:GetService("StarterGui")

local Partage = ReplicatedStorage:WaitForChild("Soit")
local Liens = Partage:WaitForChild("Liens")
local R = require(Partage:WaitForChild("Reglages"))
local Pages = require(Partage:WaitForChild("Pages"))
local Plan = require(Partage:WaitForChild("Plan"))
local Menu = require(script.Parent:WaitForChild("Menu"))
local plan = Plan.construire(Pages.PAGES)
local NB = #Pages.PAGES
local moi = Players.LocalPlayer
local hex = Color3.fromHex
local ENCRE, PAPIER, ROUGE, JAUNE = hex("241229"), hex("fffaf0"), hex("e8402f"), hex("ffcc2e")

---------------------------------------------------------------- l'interface
local gui = Instance.new("ScreenGui")
gui.Name = "Soit"
gui.ResetOnSpawn = false
gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
gui.ScreenInsets = Enum.ScreenInsets.CoreUISafeInsets
gui.Parent = moi:WaitForChild("PlayerGui")

-- La fenêtre de discussion couvrirait nos boutons : elle commence repliée, l'icône de Roblox la rouvre.
task.spawn(function()
	if not moi.Character then
		moi.CharacterAdded:Wait()
	end
	for _ = 1, 10 do -- Roblox l'ouvre avec un peu de retard : on insiste quelques secondes
		pcall(StarterGui.SetCore, StarterGui, "ChatActive", false)
		task.wait(0.5)
	end
end)

local function faire(classe, parent, props)
	local o = Instance.new(classe)
	for k, v in props do
		o[k] = v
	end
	o.Parent = parent
	return o
end
local function arrondi(o, r)
	faire("UICorner", o, { CornerRadius = UDim.new(0, r or 10) })
	faire("UIStroke", o, { Color = ENCRE, Thickness = 2.5, ApplyStrokeMode = Enum.ApplyStrokeMode.Border })
end

local barre = faire("Frame", gui, { Name = "Barre", AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -14), Size = UDim2.new(0.5, 0, 0, 54), BackgroundColor3 = PAPIER })
faire("UISizeConstraint", barre, { MinSize = Vector2.new(250, 54), MaxSize = Vector2.new(560, 54) })
arrondi(barre, 14)
faire("TextLabel", barre, { Name = "Soit", Size = UDim2.new(0, 70, 1, 0), Position = UDim2.fromOffset(12, 0), BackgroundTransparency = 1, Text = "Soit", TextColor3 = ROUGE, TextSize = 30, Font = Enum.Font.Merriweather, TextXAlignment = Enum.TextXAlignment.Left })
local champ = faire("TextBox", barre, { Name = "Champ", Position = UDim2.fromOffset(82, 0), Size = UDim2.new(1, -142, 1, 0), BackgroundTransparency = 1, Text = "", PlaceholderText = "un pont, un chat…", PlaceholderColor3 = hex("8a7f8c"), TextColor3 = ENCRE, TextSize = 24, Font = Enum.Font.GothamMedium, TextXAlignment = Enum.TextXAlignment.Left, ClearTextOnFocus = true, ClipsDescendants = true })
local envoyer = faire("TextButton", barre, { Name = "Envoyer", AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -5, 0.5, 0), Size = UDim2.fromOffset(48, 44), BackgroundColor3 = JAUNE, Text = "OK", TextColor3 = ENCRE, TextSize = 20, Font = Enum.Font.GothamBold })
faire("UICorner", envoyer, { CornerRadius = UDim.new(0, 10) })

local reponse = faire("TextLabel", gui, { Name = "Reponse", AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -78), Size = UDim2.new(0.6, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundColor3 = ENCRE, TextColor3 = PAPIER, TextSize = 18, TextWrapped = true, Font = Enum.Font.GothamMedium, Text = "", Visible = false })
faire("UISizeConstraint", reponse, { MaxSize = Vector2.new(560, 200) })
faire("UIPadding", reponse, { PaddingTop = UDim.new(0, 8), PaddingBottom = UDim.new(0, 8), PaddingLeft = UDim.new(0, 14), PaddingRight = UDim.new(0, 14) })
faire("UICorner", reponse, { CornerRadius = UDim.new(0, 10) })

local carte = faire("Frame", gui, { Name = "Carte", AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 8), Size = UDim2.new(0.56, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundColor3 = PAPIER })
faire("UISizeConstraint", carte, { MaxSize = Vector2.new(600, 260) })
arrondi(carte, 12)
faire("UIPadding", carte, { PaddingTop = UDim.new(0, 8), PaddingBottom = UDim.new(0, 10), PaddingLeft = UDim.new(0, 14), PaddingRight = UDim.new(0, 14) })
faire("UIListLayout", carte, { Padding = UDim.new(0, 3), SortOrder = Enum.SortOrder.LayoutOrder, HorizontalAlignment = Enum.HorizontalAlignment.Center })
local function ligne(ordre, taille, police, couleur)
	return faire("TextLabel", carte, { LayoutOrder = ordre, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, TextWrapped = true, TextSize = taille, Font = police, TextColor3 = couleur, Text = "" })
end
-- écran étroit : la carte se range à droite des boutons ; écran bas (téléphone couché) : elle monte dans la bande libre du haut
local function rangerCarte()
	local etroit = gui.AbsoluteSize.X < 640
	local bas = not etroit and gui.AbsoluteSize.Y < 420
	carte.Size = etroit and UDim2.new(1, -148, 0, 0) or UDim2.new(bas and 0.5 or 0.56, 0, 0, 0)
	carte.Position = etroit and UDim2.new(0.5, 64, 0, 8) or UDim2.new(0.5, 0, 0, bas and -46 or 8)
end
gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(rangerCarte)
rangerCarte()
local titre = ligne(1, 22, Enum.Font.Merriweather, ENCRE)
local recit = ligne(2, 16, Enum.Font.GothamMedium, ENCRE)
local regle = ligne(3, 16, Enum.Font.GothamBold, ROUGE)
local indice = ligne(4, 16, Enum.Font.GothamMedium, hex("7a4526"))

local colonne = faire("Frame", gui, { Name = "Boutons", AnchorPoint = Vector2.new(0, 0), Position = UDim2.new(0, 10, 0, 8), Size = UDim2.fromOffset(118, 250), BackgroundTransparency = 1 })
faire("UIListLayout", colonne, { Padding = UDim.new(0, 7), SortOrder = Enum.SortOrder.LayoutOrder })
local function bouton(ordre, texte, action)
	local b = faire("TextButton", colonne, { LayoutOrder = ordre, Size = UDim2.fromOffset(118, 44), BackgroundColor3 = PAPIER, Text = texte, TextColor3 = ENCRE, TextSize = 15, TextWrapped = true, Font = Enum.Font.GothamBold })
	arrondi(b, 10)
	b.Activated:Connect(action)
	return b
end

local fermeture = 0
local function repondre(t, duree, couleur)
	if t == "" then
		return
	end
	reponse.Text = t
	reponse.BackgroundColor3 = couleur or ENCRE
	reponse.Visible = true
	fermeture = os.clock() + (duree or math.clamp(#t / 14, 3, 8))
end

local pageVue = nil
local bIndice, bRefaire, bEffacer
bouton(1, "Menu", function()
	Menu.montrer("accueil")
end)
bIndice = bouton(2, "Indice", function()
	indice.Visible = not indice.Visible
	recit.Visible = true
end)
bRefaire = bouton(3, "Recommencer", function()
	Menu.aller(pageVue)
end)
bEffacer = bouton(4, "Effacer", function()
	Liens.Effacer:FireServer()
end)

local occupe = false
local function ecrire()
	local t = string.match(champ.Text, "^%s*(.-)%s*$")
	if t == "" or occupe then
		return
	end
	occupe = true
	champ.Text = ""
	local ok, r = pcall(function()
		return Liens.Ecrire:InvokeServer(string.sub(t, 1, R.LETTRES_MAX * 3))
	end)
	occupe = false
	if not ok or type(r) ~= "table" then
		repondre("La plume a glissé. Réessaie.")
		return
	end
	local m = r.msg or ""
	if r.nom then
		m = "« " .. r.nom .. " »" .. (r.nouveau and "  (nouveau mot)" or "") .. (m ~= "" and "\n" .. m or "")
	end
	repondre(m, nil, not r.ok and hex("8a1f3c") or nil)
end
champ.FocusLost:Connect(function(entree)
	if entree then
		ecrire()
	end
end)
envoyer.Activated:Connect(ecrire)
UserInputService.InputBegan:Connect(function(i, pris)
	if not pris and Menu.ecran and (i.KeyCode == Enum.KeyCode.Return or i.KeyCode == Enum.KeyCode.KeypadEnter) then
		Menu.valider()
	elseif not pris and (i.KeyCode == Enum.KeyCode.Return or i.KeyCode == Enum.KeyCode.KeypadEnter) then
		task.defer(champ.CaptureFocus, champ)
	end
end)

-- Sur téléphone, le clavier recouvre le bas : la barre remonte.
local function hauteurClavier()
	local h = UserInputService.OnScreenKeyboardVisible and UserInputService.OnScreenKeyboardSize.Y or 0
	barre.Position = UDim2.new(0.5, 0, 1, -14 - h)
	reponse.Position = UDim2.new(0.5, 0, 1, -78 - h)
	carte.Visible = h == 0 and not Menu.ecran
end
UserInputService:GetPropertyChangedSignal("OnScreenKeyboardVisible"):Connect(hauteurClavier)
UserInputService:GetPropertyChangedSignal("OnScreenKeyboardSize"):Connect(hauteurClavier)

Liens.Dire.OnClientEvent:Connect(function(t, genre)
	repondre(t, 4, genre == "eteint" and hex("2f6fd0") or genre == "lampe" and hex("a86a12") or nil)
end)

---------------------------------------------------------------- le menu
Menu.installer(gui, faire, function(ouvert)
	barre.Visible = not ouvert
	colonne.Visible = not ouvert
	carte.Visible = not ouvert
	reponse.Visible = false
	if ouvert then
		champ:ReleaseFocus(false)
	end
end)

---------------------------------------------------------------- les ambiances
local couleurs = faire("ColorCorrectionEffect", Lighting, { Name = "Encre" })
local function ambiance(i)
	local p = Pages.PAGES[i]
	local P = Pages.PALETTES[p and p.pal or i == 0 and "blanche" or "aube"]
	local nuit = p and p.nuit
	TweenService:Create(Lighting, TweenInfo.new(1.2), {
		-- la nuit reste lisible même quand Roblox coupe les petites lumières (téléphone modeste, caméra loin)
		Ambient = nuit and hex("443d68") or hex("8c8c99"),
		OutdoorAmbient = nuit and hex("443d68") or hex("a0a0a8"),
		Brightness = nuit and 0 or 2,
		FogColor = hex(P.ciel),
	}):Play()
	TweenService:Create(couleurs, TweenInfo.new(1.2), { Brightness = 0, Saturation = p and p.pal == "silence" and -0.55 or 0.08 }):Play()
end

local visite, cote = 0, 9 -- cote : ce que la caméra montre devant le joueur
local function montrer(i)
	pageVue = i
	visite += 1
	cote = 9
	local v = visite
	ambiance(i)
	local p = Pages.PAGES[i]
	bRefaire.Visible = p ~= nil
	bEffacer.Visible = i == 0
	indice.Visible = false
	regle.Visible = false
	recit.Visible = true
	if p then
		for _, m in p.m do
			if m[1] == "cle" then -- la clé est en haut : la carte ne doit pas la cacher
				recit.Visible = false
				cote = 16
			end
		end
		titre.Text = i .. " / " .. NB .. "   " .. p.titre
		recit.Text = p.texte
		indice.Text = "Indice : " .. p.indice
		regle.Text = p.regle and p.regle.txt or ""
		regle.Visible = p.regle ~= nil
	elseif i == 0 then
		titre.Text = "La page blanche"
		recit.Text = "Écris ce que tu veux : ça apparaît."
		indice.Text = "Appuie sur Entrée, écris un mot, valide."
	else
		titre.Text = "Fin"
		recit.Text = "Toutes les lampes sont rallumées. Il reste des centaines de mots à essayer."
		indice.Text = "La page blanche t’attend."
	end
	task.delay(12, function() -- le récit se replie, le titre reste
		if visite == v then
			recit.Visible = false
		end
	end)
end

-- Les lampes déjà rallumées par ce joueur
local function lampes()
	local livre = workspace:WaitForChild("Livre", 30)
	local max = moi:GetAttribute("Max") or 1
	for i = 1, NB do
		local l = livre and livre:FindFirstChild("Lampe" .. i)
		local v = l and l:FindFirstChild("Verre")
		if v then
			local on = i < max
			v.Color = on and hex("ffe26a") or PAPIER
			v.Material = on and Enum.Material.Neon or Enum.Material.SmoothPlastic
			local p = v:FindFirstChild("Lueur")
			if on and not p then
				faire("PointLight", v, { Name = "Lueur", Range = 30, Brightness = 1.2, Color = hex("ffe26a") })
			end
		end
	end
end
moi:GetAttributeChangedSignal("Max"):Connect(lampes)
task.spawn(lampes)

---------------------------------------------------------------- les rebonds
local dernierRebond = 0
local function rebond(p)
	if not p:IsA("BasePart") then
		return
	end
	p.Touched:Connect(function(q)
		local c = moi.Character
		local r = c and c:FindFirstChild("HumanoidRootPart")
		if r and q:IsDescendantOf(c) and os.clock() - dernierRebond > 0.4 and r.Position.Y > p.Position.Y then
			dernierRebond = os.clock()
			local h = c:FindFirstChildOfClass("Humanoid")
			if h then
				h:ChangeState(Enum.HumanoidStateType.Freefall)
			end
			r.AssemblyLinearVelocity = Vector3.new(p:GetAttribute("Avance") or 0, p:GetAttribute("Elan") or 90, 0)
		end
	end)
end
CollectionService:GetInstanceAddedSignal("Rebond"):Connect(rebond)
for _, p in CollectionService:GetTagged("Rebond") do
	rebond(p)
end

---------------------------------------------------------------- l'averse de virgules
-- Chaque virgule : une boule et une queue. Elles tombent chez ce joueur seulement, autour de lui.
local virgules, ondee = {}, nil
local dossierPluie = faire("Folder", workspace, { Name = "Virgules" })
local function goutte(classe, taille, couleur)
	return faire("Part", dossierPluie, { Shape = classe, Size = taille, Color = couleur, Material = Enum.Material.SmoothPlastic, Anchored = true, CanCollide = false, CanTouch = false, CanQuery = false, CastShadow = false })
end
local function pleuvoir(x, i, dt)
	local o
	for _, q in plan.pages[i] and plan.pages[i].obstacles or {} do
		if q.type == "pluie" then
			o = q
		end
	end
	if o ~= ondee then
		ondee = o
		dossierPluie:ClearAllChildren()
		virgules = {}
		if o then
			local c = hex(Pages.PALETTES[Pages.PAGES[i].pal].eau)
			for k = 1, 45 do -- chacune à sa hauteur, sinon elles tombent toutes en rang
				table.insert(virgules, { tete = goutte(Enum.PartType.Ball, Vector3.new(0.9, 0.9, 0.9), c), queue = goutte(Enum.PartType.Block, Vector3.new(0.35, 1, 0.35), c), x = 0, y = -k * 26 / 45, z = 0 })
			end
		end
	end
	if not o then
		return
	end
	local a, b = math.max(o.x0, x - 45), math.min(o.x1, x + 45)
	for _, v in virgules do
		v.y -= dt * 34
		if v.y < 0 then
			v.y += 26
			v.x = a < b and a + math.random() * (b - a) or o.x0
			v.z = (math.random() - 0.5) * R.LARGE
		end
		v.tete.CFrame = CFrame.new(v.x, o.y + v.y, v.z)
		v.queue.CFrame = CFrame.new(v.x + 0.12, o.y + v.y - 0.6, v.z) * CFrame.Angles(0, 0, -0.5)
	end
end

---------------------------------------------------------------- la caméra
local cam = workspace.CurrentCamera
cam.FieldOfView = 50
local vise
RunService:BindToRenderStep("SoitCamera", Enum.RenderPriority.Camera.Value + 1, function(dt)
	if reponse.Visible and os.clock() > fermeture then
		reponse.Visible = false
	end
	local v = workspace.CurrentCamera.ViewportSize
	local forme = v.X / math.max(v.Y, 1)
	if Menu.ecran and Menu.ecran ~= "fin" then -- la scène de l'accueil
		cam = workspace.CurrentCamera
		cam.CameraType = Enum.CameraType.Scriptable
		local A = Pages.ACCUEIL
		local t = os.clock()
		local bas = Vector3.new(A.X + (forme < 1 and -8 or 2) + math.sin(t * 0.25) * 1.5, A.Y + (forme < 1 and 4 or 1), 0)
		cam.CFrame = CFrame.lookAt(bas + Vector3.new(math.sin(t * 0.25) * 3, 7, 62 * math.clamp(1.6 / math.max(forme, 0.4), 1, 3)), bas)
		if pageVue ~= "accueil" then
			pageVue = "accueil"
			ambiance(18)
		end
		vise = nil
		return
	end
	local c = moi.Character
	local r = c and c:FindFirstChild("HumanoidRootPart")
	if not r then
		return
	end
	local i = Plan.pageEn(plan, r.Position.X)
	if i ~= pageVue then
		montrer(i)
	end
	pleuvoir(r.Position.X, i, math.min(dt, 0.1))
	cam = workspace.CurrentCamera
	if cam.CameraType ~= Enum.CameraType.Scriptable then
		cam.CameraType = Enum.CameraType.Scriptable
	end
	-- un écran en hauteur voit moins large : on recule
	local dist = 45 * math.clamp(1.5 / math.max(forme, 0.4), 1, 1.9)
	local but = Vector3.new(r.Position.X + cote, r.Position.Y + 7, 0)
	if not vise or (vise - but).Magnitude > 90 then
		vise = but
	end
	vise = vise:Lerp(but, 1 - math.exp(-dt * 7))
	cam.CFrame = CFrame.lookAt(vise + Vector3.new(0, dist * 0.2, dist), vise)
end)
