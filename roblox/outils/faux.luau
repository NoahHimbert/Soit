-- Un faux Roblox, juste assez vrai pour faire tourner le serveur du jeu hors de Studio (avec Lune).
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local rbx = require("@lune/roblox")
local RAC = "src/"
local horloge, attente = 0, {}

local function Signal()
	local l = {}
	return {
		Connect = function(_, f) table.insert(l, f) return { Disconnect = function() local i = table.find(l, f) if i then table.remove(l, i) end end } end,
		Once = function(_, f) table.insert(l, f) end,
		tirer = function(...) for _, f in table.clone(l) do local co = coroutine.create(f) local ok, e = coroutine.resume(co, ...) if not ok then error(e .. "\n" .. debug.traceback(co)) end end end,
	}
end

local M = {}
local BASE = { Part = 1, WedgePart = 1, TrussPart = 1, Seat = 1 }
local sansNom = {}
local INCONNUS = {}
local function instance(classe, props)
	local d = { ClassName = classe, Name = classe, enfants = {}, attributs = {}, props = props or {} }
	local o = setmetatable({}, { d = d, __index = nil })
	local mt = getmetatable(o)
	if BASE[classe] then
		d.props.CFrame, d.props.Size, d.props.Transparency = rbx.CFrame.new(), rbx.Vector3.new(4, 1, 2), 0
		d.props.CanCollide, d.props.Anchored = true, false
	end
	mt.__index = function(_, k)
		if M[k] and not (k == "Sit" and classe == "Humanoid") then return M[k] end
		if k == "Position" and BASE[classe] then return d.props.CFrame.Position end
		if k == "LookVector" then return d.props.CFrame.LookVector end
		if k == "Name" or k == "ClassName" then return d[k] end
		if k == "Parent" then return d.parent end
		if d.props[k] ~= nil then return d.props[k] end
		if string.match(k, "Event$") or string.match(k, "Added$") or string.match(k, "Removing$") or k == "Died" or k == "Heartbeat" or k == "Touched" then d.props[k] = Signal() return d.props[k] end
		for _, e in d.enfants do if e.Name == k then return e end end
		return nil
	end
	mt.__newindex = function(_, k, v)
		if d.detruit then if k == "Parent" and v ~= nil then error("parent sur un objet détruit : " .. d.Name) end return end
		if k == "Parent" then
			if d.parent then local l = getmetatable(d.parent).d.enfants table.remove(l, table.find(l, o)) end
			d.parent = v
			if v then table.insert(getmetatable(v).d.enfants, o) end
		elseif k == "Name" then d.Name = v
		elseif k == "Position" and BASE[classe] then d.props.CFrame = rbx.CFrame.new(v)
		elseif k == "CFrame" and BASE[classe] then
			local av = d.props.CFrame
			d.props.CFrame = v
			for _, p in d.soudes or {} do if not p.Anchored then p.CFrame = v * av:Inverse() * p.CFrame end end
		else
			d.props[k] = v
			if classe == "Humanoid" and k == "Sit" and not v and d.siege then d.siege.Occupant = nil d.siege = nil end
			if classe == "WeldConstraint" and d.props.Part0 and d.props.Part1 and not d.lie then
				d.lie = true
				local q = getmetatable(d.props.Part0).d
				q.soudes = q.soudes or {}
				table.insert(q.soudes, d.props.Part1)
			end
		end
	end
	mt.__tostring = function() return d.Name end
	return o
end
local function D(o) return getmetatable(o).d end
function M.IsA(o, c) return D(o).ClassName == c or (c == "BasePart" and BASE[D(o).ClassName] ~= nil) end
function M.GetChildren(o) return table.clone(D(o).enfants) end
function M.GetDescendants(o) local r = {} local function f(q) for _, e in D(q).enfants do table.insert(r, e) f(e) end end f(o) return r end
function M.FindFirstChild(o, n) for _, e in D(o).enfants do if e.Name == n then return e end end return nil end
function M.WaitForChild(o, n) return assert(M.FindFirstChild(o, n), "absent : " .. n) end
function M.FindFirstChildOfClass(o, n) for _, e in D(o).enfants do if e.ClassName == n then return e end end return nil end
function M.Destroy(o) for _, e in table.clone(D(o).enfants) do e:Destroy() end o.Parent = nil D(o).detruit = true end
function M.Clone(o) local c = instance(D(o).ClassName, table.clone(D(o).props)) for k, v in D(o).props do D(c).props[k] = v end D(c).Name = D(o).Name return c end
function M.SetAttribute(o, k, v) D(o).attributs[k] = v end
function M.GetAttribute(o, k) return D(o).attributs[k] end
function M.GetPivot(o) return (o.PrimaryPart or (BASE[o.ClassName] and o) or (function() for _, p in o:GetDescendants() do if p:IsA("BasePart") then return p end end end)()).CFrame end
function M.PivotTo(o, cf)
	local d = cf * o:GetPivot():Inverse()
	for _, p in o:GetDescendants() do if p:IsA("BasePart") then D(p).props.CFrame = d * p.CFrame end end
end
function M.Sit(s, h) s.Occupant = h D(h).siege = s h.Sit = true end
function M.FireClient(o, j, ...) if o.journal then o.journal(j, ...) end end

local game = instance("DataModel")
local services = {}
local function service(n) if not services[n] then services[n] = instance(n) services[n].Parent = game end return services[n] end
M.GetService = function(_, n) return service(n) end
M.BindToClose = function() end
M.GetPlayers = function() return {} end
M.IsStudio = function() return true end
M.GetPlayerFromCharacter = function(_, c) return D(c).joueur end
M.GetDataStore = function() error("pas de sauvegarde dans l'essai") end
M.AddTag = function(_, p) p:SetAttribute("Tag", true) end
M.Create = function(_, o, _, buts) return { Play = function() for k, v in buts do o[k] = v end end } end

local task_ = {}
local function reprendre(co, ...) local ok, e = coroutine.resume(co, ...) if not ok then error(tostring(e) .. "\n" .. debug.traceback(co)) end end
function task_.wait(t) table.insert(attente, { horloge + (t or 0), coroutine.running() }) return coroutine.yield() end
function task_.delay(t, f, ...) local a = { ... } table.insert(attente, { horloge + t, coroutine.create(function() f(table.unpack(a)) end) }) end
function task_.spawn(f, ...) reprendre(coroutine.create(f), ...) end
task_.defer = task_.spawn

local espace = service("Workspace")
espace.Gravity = 196.2
local scripts, cache, env = {}, {}, nil
local function dossier(chemin, parent)
	for _, n in fs.readDir(chemin) do
		if fs.isDir(chemin .. "/" .. n) then local d = instance("Folder") d.Name = n d.Parent = parent dossier(chemin .. "/" .. n, d)
		else local s = instance("ModuleScript") s.Name = string.match(n, "^[^.]+") D(s).chemin = chemin .. "/" .. n s.Parent = parent end
	end
end
local partage, serveur = instance("Folder"), instance("Folder")
partage.Name, serveur.Name = "Soit", "Soit"
partage.Parent, serveur.Parent = service("ReplicatedStorage"), service("ServerScriptService")
dossier(RAC .. "partage", partage)
dossier(RAC .. "serveur", serveur)
local function executer(s)
	local e = table.clone(env)
	e.script = s
	return luau.load(luau.compile(fs.readFile(D(s).chemin), { debugLevel = 2 }), { debugName = s.Name, environment = e, injectGlobals = true })()
end
local function requerir(s) if cache[s] == nil then cache[s] = executer(s) end return cache[s] end
env = { game = game, workspace = espace, require = requerir, task = task_, os = setmetatable({ clock = function() return horloge end }, { __index = os }),
	Instance = { new = function(c) return instance(c) end }, warn = print }
for _, k in { "Vector3", "Vector2", "CFrame", "Color3", "UDim", "UDim2", "Enum", "ColorSequence", "NumberSequence", "NumberRange", "NumberSequenceKeypoint" } do env[k] = rbx[k] end
-- petites méthodes absentes de Lune
env.Vector2 = { new = function() return 0 end }
env.TweenInfo = { new = function() return {} end }
env.Color3 = setmetatable({ fromHex = function(h) return rbx.Color3.fromRGB(tonumber(string.sub((string.gsub(h, "#", "")), 1, 2), 16), tonumber(string.sub((string.gsub(h, "#", "")), 3, 4), 16), tonumber(string.sub((string.gsub(h, "#", "")), 5, 6), 16)) end }, { __index = rbx.Color3 })
env.Random = { new = function(g) local r = g or 1 return { NextNumber = function(_, a, b) r = (r * 16807 + 11) % 2147483647 local v = r / 2147483647 return (a or 0) + v * ((b or 1) - (a or 0)) end } end }

local heart = service("RunService")
local function passer(dt)
	horloge += dt
	local l = attente
	attente = {}
	for _, a in l do if a[1] <= horloge then reprendre(a[2]) else table.insert(attente, a) end end
	heart.Heartbeat.tirer(dt)
end
local function joueur(nom)
	local j = instance("Player")
	j.Name, j.UserId = nom, 1
	D(j).props.LoadCharacter = function()
		local c = instance("Model")
		for _, n in { "HumanoidRootPart", "Head" } do local p = instance("Part") p.Name = n p.Parent = c end
		c.PrimaryPart = c.HumanoidRootPart
		local h = instance("Humanoid") h.Health = 100 h.Sit = false h.Parent = c
		D(c).joueur = j
		j.Character = c
		c.Parent = espace
		j.CharacterAdded.tirer(c)
	end
	j.Parent = service("Players")
	service("Players").PlayerAdded.tirer(j)
	return j
end
return { passer = passer, joueur = joueur, requerir = requerir, executer = executer, serveur = serveur, partage = partage, espace = espace, D = D, heure = function() return horloge end, rbx = rbx }
