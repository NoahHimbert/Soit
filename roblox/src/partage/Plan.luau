-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
-- Où se trouve chaque chose, en studs. x va vers la droite, y vers le haut. Aucun objet Roblox ici : seulement des nombres.
local R = require(script.Parent.Reglages)
local U = R.U

local function construire(pages)
	local plan = { sols = {}, obstacles = {}, pages = {}, portes = {}, blanche = { x0 = -R.BLANCHE, x1 = 0, y = 0 } }
	local x, y = 0, 0
	table.insert(plan.sols, { x0 = -R.BLANCHE, x1 = 0, y = 0, page = 0 })
	for i, p in pages do
		x += R.ECART -- chaque page est un niveau à part
		local pg = { i = i, x0 = x, y0 = y, obstacles = {} }
		local function sol(n)
			local d = plan.sols[#plan.sols]
			if d.x1 == x and d.y == y and d.page == i then
				d.x1 += n * U
			else
				table.insert(plan.sols, { x0 = x, x1 = x + n * U, y = y, page = i })
			end
			x += n * U
		end
		local function obstacle(type, n, o)
			o = o or {}
			o.type, o.page, o.i, o.x0, o.x1, o.y = type, i, #plan.obstacles + 1, x, x + (n or 0) * U, y
			table.insert(plan.obstacles, o)
			table.insert(pg.obstacles, o)
			return o
		end
		local function porte(o)
			o.porte = { x0 = x, x1 = x + 0.9 * U, y = y }
			sol(1.9)
		end
		for _, m in p.m do
			local t, a = m[1], m[2]
			if t == "sol" then
				sol(a)
			elseif t == "gouffre" then
				obstacle(t, a)
				x += a * U
			elseif t == "mur" then
				obstacle(t, 0, { h = a * U })
				y += a * U
			elseif t == "eau" then
				obstacle(t, a, { surface = y - 0.55 * U, fond = y - 5 * U })
				x += a * U
			elseif t == "pluie" then
				obstacle(t, a)
				sol(a)
			elseif t == "ronces" or t == "roc" then
				sol(1)
				local n = t == "ronces" and 2.4 or 1.8
				obstacle(t, n)
				sol(n + 1)
			elseif t == "plaque" then
				sol(2)
				local o = obstacle(t, 3.6, { besoin = a })
				sol(6.6)
				porte(o)
			elseif t == "cle" then
				sol(4)
				local o = obstacle(t, 3, { h = 5.2 * U })
				sol(9)
				porte(o)
			elseif t == "bete" then
				sol(2)
				local n = a == "chat" and 4.6 or 3.8
				obstacle(t, n, { qui = a, dit = m[4] })
				sol(n + 1)
			elseif t == "perso" then
				sol(2)
				obstacle(t, 4, { qui = a })
				sol(5)
			else
				error("morceau inconnu : " .. tostring(t))
			end
		end
		pg.x1, pg.y1 = x, y
		pg.depart = { x = pg.x0 + 1.6 * U, y = pg.y0 }
		pg.lampe = { x = x - 2.5 * U, y = y }
		table.insert(plan.pages, pg)
	end
	x += R.ECART
	plan.fin = { x0 = x, x1 = x + 80, y = y }
	table.insert(plan.sols, { x0 = x, x1 = x + 80, y = y, page = #pages + 1 })
	return plan
end

-- La page où se trouve x : 0 pour la page blanche, n + 1 après la fin.
local function pageEn(plan, x)
	if x < R.ECART / 2 then
		return 0
	end
	for _, p in plan.pages do
		if x < p.x1 + R.ECART / 2 then
			return p.i
		end
	end
	return #plan.pages + 1
end

-- La hauteur du sol en x, ou nil au-dessus du vide.
local function solEn(plan, x)
	for _, s in plan.sols do
		if x >= s.x0 and x < s.x1 then
			return s.y
		end
	end
	return nil
end

return { construire = construire, pageEn = pageEn, solEn = solEn }
