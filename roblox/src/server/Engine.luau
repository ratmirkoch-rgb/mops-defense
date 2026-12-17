local B = if game
	then require(game:GetService("ReplicatedStorage"):WaitForChild("Pug"):WaitForChild("Book"))
	else require("../shared/Book")
local E = {}
local floor, min, max, abs = math.floor, math.min, math.max, math.abs
local function valid(x, lo, hi)
	return type(x) == "number" and x % 1 == 0 and x >= lo and x <= hi
end
local function has(list, i)
	return table.find(list, i) ~= nil
end
function E.new(data)
	local p = {
		v = 1,
		arms = { 1 },
		arm = 1,
		tokens = 30,
		sector = 1,
		mission = 1,
		nightStars = table.create(18, 0),
		kits = {},
		loadout = {0, 0, 0, 0},
		gold = 0,
		level = 1,
		rank = 0,
		skin = 1,
		dog = 1,
		hat = 1,
		scarf = 1,
		dogs = { 1 },
		cards = { 1, 2, 3, 4 },
		deck = { 1, 2, 3, 4 },
		mods = {},
		stars = {},
	}
	if type(data) == "table" and data.v == 1 then
		if valid(data.tokens, 0, 99999999) then p.tokens = data.tokens end
		if valid(data.sector, 1, #B.sectors) then p.sector = data.sector end
		if valid(data.mission, 1, 6) then p.mission = data.mission end
		if type(data.kits) == "table" then
			for _, i in ipairs(data.kits) do
				if valid(i, 1, #B.kits) and not has(p.kits, i) then
					table.insert(p.kits, i)
					local slot = B.kits[i].slot
					if p.loadout[slot] == 0 or (type(data.loadout) == "table" and data.loadout[slot] == i) then
						p.loadout[slot] = i
					end
				end
			end
		end
		if type(data.nightStars) == "table" then
			for i = 1, 18 do
				if valid(data.nightStars[i], 0, 3) then p.nightStars[i] = data.nightStars[i] end
			end
		end
		if type(data.arms) == "table" then
			for _, i in ipairs(data.arms) do
				if valid(i, 1, #B.arms) and not has(p.arms, i) then table.insert(p.arms, i) end
			end
		end
		if has(p.arms, data.arm) then p.arm = data.arm end
		if data.language == "en" or data.language == "ru" then p.language = data.language end
		p.sound = data.sound ~= false
		for k, limit in pairs({ gold = 999999999, level = 100, rank = 10, skin = 11, dog = 8, hat = 7, scarf = 7 }) do
			if valid(data[k], if k == "gold" or k == "rank" then 0 else 1, limit) then p[k] = data[k] end
		end
		for k, limit in pairs({ dogs = 8, cards = 30, mods = 8 }) do
			for _, i in ipairs(data[k] or {}) do
				if valid(i, 1, limit) and not has(p[k], i) then table.insert(p[k], i) end
			end
		end
		if not has(p.dogs, p.dog) then p.dog = 1 end
		p.skin = min(p.skin, p.rank + 1)
		local deck = {}
		for _, i in ipairs(data.deck or {}) do
			if has(p.cards, i) and not has(deck, i) then table.insert(deck, i) end
		end
		if #deck == 4 then p.deck = deck end
		for i, s in ipairs(data.stars or {}) do
			if i <= 100 and valid(s, 1, 3) then p.stars[i] = s end
		end
	end
	return { p = p, dirty = false, seq = 0 }
end
local function note(g, s)
	g.seq += 1
	g.msg = s
end
local function store(g, cost)
	if g.p.gold < cost then
		note(g, "Не хватает золота")
		return false
	end
	g.p.gold -= cost
	g.dirty = true
	return true
end
local function fx(b, k, x, y, u, v, col, voice)
	if #b.fx < 42 then table.insert(b.fx, { k, floor(x), floor(y), floor(u), floor(v), col, voice }) end
end
local infected = {
	[1] = { 57, 84, 10, 11 },
	[2] = { 37, 142, 8, 7 },
	[9] = { 98, 75, 16, 14 },
	[14] = { 175, 64, 23, 42 },
	[7] = { 1830, 58, 45, 75 },
}
local function spawn(b, i, s, child)
	local n = b.n
	local a = B.enemy[i]
	local hp = floor(a[2] * (1.12 + 0.111 * n + 0.17 * b.wave) * (child and 0.43 or 1))
	if not B.isBoss(n) and n > 10 then hp = floor(hp * (1 + math.min(0.38, (n - 10) * 0.006))) end
	if i == 7 then hp = math.floor(720 + n * 106 + n * n * 0.30) end
	if b.zombie then
		local scale = B.sectors[b.sector][5] * (1 + (b.mission - 1) * 0.045)
		local boss = if b.mission == 6 then 1.28 else 1
		hp = floor(infected[i][1] * scale * (if i == 7 then boss else 0.62 + 0.38 * b.wave))
	end
	local x, y = B.pos(b.path, s)
	b.nextId += 1
	table.insert(b.units, {
		id = b.nextId,
		i = i,
		s = s,
		x = x,
		y = y,
		hp = hp,
		life = hp,
		child = child,
		slow = 0,
		stun = 0,
		burn = 0,
		dot = 0,
		weak = 0,
		fear = 0,
		armor = i == 9 and hp * (if b.zombie then 0.65 else 0.44) or 0,
		phase = 0,
		cd = 3.5,
		cast = 0,
		age = 0,
		melee = 0,
		raid = 0,
		wind = 0,
	})
	if i == 7 then
		b.speech = if b.zombie
			then "Идёт Титан! Приготовь щит!"
			else "Он что, съел весь мешок корма?!"
		b.talk = 3
	end
end
local function start(g, n, zombie)
	local path, len = B.path(if zombie then B.sectors[g.p.sector][2] else n)
	local p = g.p
	local hp = 100 + p.rank * 14
	local b = {
		n = n,
		path = path,
		len = len,
		wave = 1,
		coins = B.budget(n) + (p.dog == 4 and 30 or 0),
		nextId = 0,
		hp = hp,
		maxHP = hp,
		time = 0,
		units = {},
		towers = {},
		nextTower = 0,
		fx = {},
		running = false,
		paused = false,
		speed = 1,
		over = "",
		guard = 0,
		shieldCD = 0,
		gas = 0,
		freeze = 0,
		fire = 0,
		attack = 0,
		mods = table.create(8, 0),
		wall = 0,
		haste = 0,
		spawn = 0,
		queue = {},
		reward = 0,
		stars = 0,
		speech = "За мной крепость. И мой обед.",
		talk = 3,
	}
	if zombie then
		b.zombie = true
		b.sector = p.sector
		b.mission = p.mission
		b.levelId = (b.sector - 1) * 6 + b.mission
		b.kits = table.clone(p.loadout)
		b.arm = p.arm
		b.ammo = B.arms[p.arm][5]
		b.earned, b.reload = 0, 0
		b.hp, b.maxHP, b.coins = 100, 100, 260
		b.speech = "Пробьются — стреляю сам!"
	end
	g.b = b
	for j = 0, 3 do
		spawn(b, if n > 8 and j == 0 then 9 else 1, 146 - j * 40)
	end
end
local function nightEnemy(mission, wave, j)
	if mission == 2 and j % 2 == 0 then return 2 end
	if mission == 3 and j % 4 == 0 then return 9 end
	if mission == 4 and j % 7 == 0 then return 14 end
	if mission == 5 and j % 4 == 1 then return 2 end
	if mission == 6 and j % 6 == 0 then return if wave < 3 then 9 else 14 end
	if wave >= 3 and j % 8 == 0 then return 14 end
	if wave >= 2 and j % 5 == 0 then return 9 end
	return if j % 3 == 0 then 2 else 1
end
local function launch(b)
	b.running = true
	local n, w = b.n, b.wave
	if b.zombie then
		b.spawn = 0.55
		local extra = if b.mission == 5 then 10 else b.mission - 1
		for j = 1, 9 + w * 5 + extra do
			if w == 5 and j == 14 then table.insert(b.queue, 7) end
			table.insert(b.queue, nightEnemy(b.mission, w, j))
		end
		return
	end
	local order = { 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 6 }
	local cap = min(#order, 3 + floor(n / 3) + w)
	local count = 10 + w * 3 + floor(n * 0.18) + (B.isBoss(n) and 3 or 0)
	b.queue = {}
	for j = 1, count do
		local i = order[1 + ((j * 13 + floor(j / 4) + n + w) % cap)]
		if j % 6 == 0 then i = order[min(cap, 3 + B.zone(n))] end
		if n > 15 and j % 9 == 0 then i = 9 end
		if j < count and n >= 3 and j == 8 and w >= 2 then i = 14 end
		if j < count and n >= 9 and (j == 12 or (n > 36 and j == 21 and not B.isBoss(n))) then i = 15 end
		if n >= 25 and j == 4 and not B.isBoss(n) then i = 14 end
		table.insert(b.queue, i)
	end
	if B.isBoss(n) and w == 3 then table.insert(b.queue, math.floor(count * 0.57), 7) end
	b.spawn = 0.45
end
local function hurt(b, e, d, pierce)
	if e.hp <= 0 then return end
	if e.weak > 0 then
		d *= 1.55
	end
	if not b.contact then
		b.contact = if not pierce and e.armor > 0
			then "shield"
			elseif e.i == 6 or e.i == 7 or e.i == 14 then "heavy"
			else "impact"
	end
	if not pierce and e.armor > 0 then
		local block = min(e.armor, d)
		e.armor -= block
		d -= block
	end
	e.hp -= d
	if e.hp <= 0 then
		if not e.child then
			b.coins += if e.i == 7 then 12 elseif e.life > 450 then 5 else 3
		end
		fx(b, "fall", e.x, e.y, e.i, e.id, "FFE16B")
		if e.i == 13 and not e.child then
			spawn(b, 2, e.s, true)
			spawn(b, 2, max(0, e.s - 26), true)
		end
	end
end
local function stun(e, t)
	e.stun = max(e.stun, t * (if e.i == 7 then 0.14 else 1))
end
local function ignite(e, d)
	e.dot = max(e.dot, d)
	e.burn = 2.7
end
local function push(e, d)
	e.s = max(0, e.s - d * (if e.i == 7 then 0.09 else 1))
end
local function damage(b, d)
	if b.guard > 0 then
		b.speech = if b.zombie then "Защита!" else "Лапки целы. Все четыре!"
		b.talk = 2
		return false
	end
	b.hp = max(0, b.hp - d)
	b.speech = if b.zombie then "Зомби у ворот!" else "Эй! Там же моя миска!"
	b.talk = 2
	fx(b, "pop", 1750, 524, 0, 0, "FF4B50")
	if b.hp <= 0 then
		b.over = "lost"
		b.running = false
	end
	return true
end
local function ability(b, e)
	local k = b.n / 5
	local hit = floor(17 + k * 1.6 + e.phase * 5)
	fx(b, "bolt", e.x, e.y, 1750, 500, "FF586D")
	if not damage(b, hit) then return end
	if k == 1 or k == 7 or k == 18 then e.s = min(e.s + 96, b.len) end
	if k == 2 or k == 6 or k == 11 or k == 18 then
		for _, t in ipairs(b.towers) do
			if k == 6 or (t.x - e.x) ^ 2 + (t.y - e.y) ^ 2 < 330 ^ 2 then t.frozen = 2.1 end
		end
	end
	if k == 3 or k == 15 or k == 17 or k == 20 then b.fire = 4 end
	if k == 4 or k == 8 or k == 14 or k == 20 then
		for j = 1, 3 do
			spawn(b, if k == 4 then 3 else 11, e.s - j * 26, true)
		end
	end
	if k == 5 or k == 13 then e.armor = e.life * 0.095 end
	if k == 7 or k == 9 or k == 16 or k == 20 then b.haste = 4 end
	if k == 10 or k == 19 then e.hp = min(e.life, e.hp + e.life * 0.07) end
	if k == 12 or k == 13 or k == 19 then b.freeze = 5 end
	if k == 15 then damage(b, 10) end
end
-- Raiders wind up visibly. Removing a turret invalidates its target by identity.
local function raid(b, e, dt)
	local melee = e.i == 14
	e.raid -= dt
	if e.fear > 0 or e.stun > 0 or e.raid > 0 then
		e.target = nil
		return false
	end
	if not e.target or not table.find(b.towers, e.target) then
		local best = (if melee then 106 else 187) ^ 2
		e.target = nil
		for _, t in ipairs(b.towers) do
			local d = (t.x - e.x) ^ 2 + (t.y - e.y) ^ 2
			if d < best then
				best = d
				e.target = t
			end
		end
		if not e.target then return false end
		e.wind = if melee then 1.25 else 1.6
	end
	e.wind -= dt
	if e.wind > 0 then return melee end
	local t = e.target
	fx(
		b,
		"bolt",
		e.x,
		e.y - 24,
		t.x,
		t.y - 45,
		if b.guard > 0 then "6EFAFA" elseif melee then "FF9A43" else "EC69FF"
	)
	if b.guard <= 0 then
		t.hp -= (if melee then 43 else 25) + floor(b.n * 0.18)
		if not melee then t.frozen = 1.25 end
		if t.hp <= 0 then
			table.remove(b.towers, table.find(b.towers, t))
			fx(b, "ruins", t.x, t.y, 0, 0, "F79C42")
			b.speech = if b.zombie
				then "Зомби у ворот!"
				else "Эй! Это была моя любимая башня!"
			b.talk = 2
		end
	end
	e.raid = if melee then 0.65 else 3.5
	e.target = nil
	return false
end
local basic = {}
local function defense(b, slot)
	return B.kits[b.kits[slot]] or basic
end
local function shamble(b, e, dt)
	if e.hp <= 0 then return end
	e.age += dt
	e.stun -= dt
	e.slow -= dt
	e.melee -= dt
	local _, v, hit, strength = unpack(infected[e.i])
	if e.i == 7 then
		e.phase = if e.hp < e.life * 0.33 then 2 elseif e.hp < e.life * 0.66 then 1 else 0
		if e.cast > 0 then
			e.cast -= dt
			if e.cast <= 0 then
				damage(b, 18 + 5 * e.phase)
				e.cd = 11
				for j = 1, 2 + e.phase do
					spawn(b, 2, max(0, e.s - 29 * j), true)
				end
			end
		else
			e.cd -= dt
			if e.cd <= 0 then e.cast = 2.2 end
		end
	end
	if e.stun > 0 then return end
	local wall
	local trap = defense(b, 3)
	for _, t in ipairs(b.towers) do
		if t.card == 3 and abs(t.s - e.s) < (trap.range or 56) then
			e.slow = max(e.slow, trap.slow or 0.35)
			if trap.corrode then e.armor = max(0, e.armor - dt * trap.corrode) end
			local heavy = e.i == 7 or e.i == 14
			local power = if heavy and trap.heavy then trap.heavy else trap.damage or 10
			hurt(b, e, dt * (power + 6 * (t.rank - 1)), true)
			if e.hp <= 0 then return end
		end
		if t.card == 4 and t.s - e.s >= -4 and t.s - e.s < 46 then wall = t end
	end
	if wall then
		if e.melee <= 0 then
			e.melee = 1.05
			fx(b, "pop", wall.x, wall.y - 14, 0, 0, "FFB945")
			if b.guard <= 0 then
				local barrier = defense(b, 4)
				wall.hp -= max(1, strength - (barrier.block or 0))
				if barrier.reflect then hurt(b, e, barrier.reflect, true) end
				if wall.hp <= 0 then
					table.remove(b.towers, table.find(b.towers, wall))
					if barrier.blast then
						fx(b, "pop", wall.x, wall.y, 0, 0, "FF7238")
						for _, q in ipairs(b.units) do
							if abs(q.s - wall.s) < 145 then hurt(b, q, barrier.blast) end
						end
					end
					fx(b, "ruins", wall.x, wall.y, 0, 0, "FFCE87")
				end
			end
		end
		return
	end
	local slowdown = if e.slow <= 0 then 1 elseif e.i == 7 then 0.64 else 0.32
	e.s = min(b.len, e.s + v * slowdown * (1 + e.phase * 0.17) * dt)
	e.x, e.y = B.pos(b.path, e.s)
	if e.s >= b.len and e.melee <= 0 then
		damage(b, hit)
		e.melee = 2
		if e.i ~= 7 then e.hp = 0 end
	end
end
local function move(b, e, dt, p)
	if b.zombie then return shamble(b, e, dt) end
	if e.hp <= 0 then return end
	e.age += dt
	e.slow -= dt
	e.stun -= dt
	e.weak -= dt
	e.fear -= dt
	e.cd -= dt
	e.melee -= dt
	if e.burn > 0 then
		e.burn -= dt
		hurt(b, e, e.dot * dt * (if p.dog == 2 then 1.35 else 1))
		if e.hp <= 0 then return end
	else
		e.dot = 0
	end
	local i = e.i
	if e.elite and b.n >= 7 then
		-- Captains telegraph one volley, then periodically fire again in later regions.
		if e.cast > 0 then
			e.cast -= dt
			if e.cast <= 0 then
				fx(b, "bolt", e.x, e.y, 1750, 500, "FF8844")
				damage(b, 13 + floor(b.n * 0.21) + b.wave)
				e.volley = if b.n >= 36 then 15 else math.huge
			end
		elseif e.age >= e.volley then
			e.cast = 2.4
			e.volley = math.huge
			e.age = 0
		end
	end
	if i == 7 then
		if e.phase < 2 and e.hp <= e.life * (2 - e.phase) / 3 then
			e.phase += 1
			e.armor = max(e.armor, e.life * (0.035 + b.n * 0.00035))
			for j = 1, 2 + e.phase do
				spawn(b, if e.phase == 1 then 9 else 10, e.s - j * 25, true)
			end
			b.speech = if e.phase == 1
				then "Он позвал друзей!"
				else "Теперь он совсем злой!"
			b.talk = 2
		end
		if e.cast > 0 then
			e.cast -= dt
			if e.cast <= 0 then
				ability(b, e)
				e.cd = 8.9 - e.phase * 0.95 - b.n * 0.012
			end
		elseif e.cd <= 0 then
			e.cast = 2.35
			e.cd = 99
		end
	elseif i == 8 and e.cd <= 0 then
		e.cd = 4
		for _, q in ipairs(b.units) do
			if q.hp > 0 and q.i ~= 7 and abs(q.s - e.s) < 100 then q.hp = min(q.life, q.hp + q.life * 0.12) end
		end
	elseif i == 12 and e.cd <= 0 then
		e.cd = 4.5
		for _, t in ipairs(b.towers) do
			if (t.x - e.x) ^ 2 + (t.y - e.y) ^ 2 < 112 ^ 2 then t.frozen = 0.95 end
		end
	end
	if i >= 14 and raid(b, e, dt) then return end
	local v = B.enemy[i][3] * (1 + 0.0038 * b.n)
	if i == 7 then
		v *= 1 + e.phase * 0.18
	end
	if i == 10 and e.hp < 0.5 * e.life or i == 11 and e.age % 3 < 0.8 or b.haste > 0 then
		v *= 1.45
	end
	if e.slow > 0 and i ~= 12 then
		v *= if i == 7 then 0.85 else 0.50
	end
	if has(p.mods, 3) and e.s > b.len - 150 then
		v *= if i == 7 then 0.81 else 0.58
	end
	if e.fear > 0 then
		v = -62
	elseif e.stun > 0 then
		v = 0
	end
	e.s = math.clamp(e.s + v * dt, 0, b.len)
	e.x, e.y = B.pos(b.path, e.s)
	if e.s >= b.len then
		if i == 7 then
			if e.melee <= 0 then
				e.melee = 2.15
				damage(b, 42 + floor(b.n * 0.5))
			end
		else
			e.hp = 0
			damage(b, B.enemy[i][4] + floor(b.n / 14))
		end
	end
end

local function strike(b, q, kit, power)
	hurt(b, q, power, kit.pierce)
	if kit.slow then q.slow = max(q.slow, kit.slow) end
	if kit.stun then stun(q, kit.stun) end
end
local function attack(b, t, p)
	if b.zombie then
		if t.card > 2 then return end
		local d = B.zCards[t.card]
		local kit = defense(b, t.card)
		local r = (kit.range or d[4]) + (t.rank - 1) * 13
		for _, e in ipairs(b.units) do
			if e.hp <= 0 or (e.x - t.x) ^ 2 + (e.y - t.y) ^ 2 > r * r then continue end
			t.cd = (kit.interval or d[6]) / (1 + 0.1 * (t.rank - 1))
			local mortar = t.card == 2
			local radius = kit.radius or (if mortar then 94 else 0)
			local power = (kit.damage or d[5]) * (1 + 0.77 * (t.rank - 1))
			fx(
				b,
				"shot",
				t.x,
				t.y - 40,
				e.x,
				e.y - 12,
				if mortar then "FF8B38" else "FFF7AC",
				if mortar then 2 else 6
			)
			if mortar then fx(b, "pop", e.x, e.y - 8, 0, 0, "FF9B37") end
			strike(b, e, kit, power)
			if radius == 0 then break end
			local hits = 1
			for _, q in ipairs(b.units) do
				if q == e or q.hp <= 0 or abs(q.s - e.s) >= radius then continue end
				strike(b, q, kit, power)
				if kit.limit then fx(b, "shot", e.x, e.y - 12, q.x, q.y - 12, "90FAFF") end
				hits += 1
				if hits == kit.limit then break end
			end
			break
		end
		return
	end
	local a = B.cards[t.card]
	local r = (a[4] + (t.rank - 1) * 13) * (if p.dog == 7 then 1.1 else 1)
	local targets = {}
	for _, e in ipairs(b.units) do
		if e.hp > 0 and (e.x - t.x) ^ 2 + (e.y - t.y) ^ 2 <= r * r then table.insert(targets, e) end
	end
	if #targets == 0 then return end
	local e = targets[1]
	local i = a[8]
	local d = a[5] * (1 + (t.rank - 1) * 0.77)
	t.cd = a[6] / (1 + (t.rank - 1) * 0.1)
	if t.rapid > 0 then
		t.cd *= 0.55
	end
	t.shots += 1
	local surge = t.shots >= a[7] - (p.dog == 8 and 1 or 0)
	if surge then
		t.shots = 0
		fx(b, "surge", t.x, t.y - 64, t.card, 0, B.colors[a[2]])
	end
	local col = B.colors[a[2]]
	fx(b, "shot", t.x, t.y - 42, e.x, e.y - 10, col, t.card)
	if i == 4 or i == 13 or i == 18 then
		for j = 1, min(#targets, if surge then #targets else 3) do
			local q = targets[j]
			if surge and i == 18 then q.armor = 0 end
			if surge and i == 13 then ignite(q, d) end
			if j > 1 then fx(b, "bolt", targets[j - 1].x, targets[j - 1].y, q.x, q.y, col) end
			hurt(b, q, d * (if surge then 1.65 else 0.81))
		end
		return
	end
	local splash = ({
		[2] = 58,
		[3] = 49,
		[5] = 56,
		[7] = 55,
		[8] = 46,
		[10] = 69,
		[15] = 53,
		[17] = 56,
		[21] = 55,
		[24] = 54,
		[25] = 48,
		[26] = 48,
	})[i]
	for j, q in ipairs(targets) do
		local near = abs(q.s - e.s) < (splash or 0) * (if surge then 1.7 else 1)
		if j == 1 or near then
			if i == 3 or i == 16 then q.slow = 1.6 end
			if i == 7 then push(q, 14) end
			if i == 5 or i == 8 or i == 21 or i == 26 then ignite(q, d * 0.42) end
			hurt(b, q, d * (if i == 9 and q.i == 7 then 2 else 1), i == 6)
		end
	end
	if not surge then return end
	fx(b, "pop", e.x, e.y, 0, 0, col)
	if i == 12 then t.rapid = 2 end
	if i == 29 then
		local biggest = e
		for _, q in ipairs(targets) do
			if q.hp > biggest.hp then biggest = q end
		end
		hurt(b, biggest, d * 6, true)
		fx(b, "bolt", t.x, t.y, biggest.x, biggest.y, col)
		return
	end
	if i == 1 or i == 9 then
		for j = 1, if i == 1 then 3 else 5 do
			hurt(b, targets[j] or e, d * 0.64)
		end
		return
	end
	for j, q in ipairs(targets) do
		if q.hp <= 0 then continue end
		local near = abs(q.s - e.s) < 105
		if i == 2 and near then
			stun(q, 0.85)
			hurt(b, q, d)
		elseif i == 3 and near then
			stun(q, 2)
			hurt(b, q, d)
		elseif (i == 5 or i == 20) and near then
			q.weak = 4
			hurt(b, q, d)
		elseif i == 6 and j == 1 then
			hurt(b, q, d * 2, true)
		elseif i == 7 and near then
			push(q, 62)
			hurt(b, q, d)
		elseif (i == 8 or i == 26) and near then
			ignite(q, d * (if i == 8 then 1.3 else 0.65))
			hurt(b, q, d)
		elseif i == 10 and abs(q.s - e.s) < 150 then
			hurt(b, q, d * 1.2)
		elseif i == 11 and j <= 3 then
			stun(q, 1.1)
			hurt(b, q, d)
		elseif i == 14 and (j == 1 or j == #targets) then
			hurt(b, q, d * 2.3)
		elseif i == 15 then
			stun(q, 1.15)
			hurt(b, q, d)
		elseif i == 16 then
			q.slow = 3
			q.weak = 2
		elseif i == 17 and near then
			push(q, 44)
			stun(q, 0.6)
			hurt(b, q, d)
		elseif i == 19 and j <= 6 then
			hurt(b, q, d * 1.5)
		elseif i == 21 and near then
			hurt(b, q, d * 1.5)
			if q.hp <= 0 then b.hp = min(b.maxHP, b.hp + 3) end
		elseif i == 22 and abs(q.s - e.s) < 135 then
			hurt(b, q, d * 2.5)
		elseif i == 23 and (j == 1 or q.i == 7) then
			hurt(b, q, d * (if q.i == 7 then 4 else 2), true)
		elseif i == 24 then
			hurt(b, q, d * 2)
		elseif i == 25 then
			push(q, 50)
			hurt(b, q, d * 1.3)
		elseif i == 27 and j == 1 then
			push(q, 160)
			hurt(b, q, d * 2)
		elseif i == 28 then
			stun(q, 1.7)
			hurt(b, q, d)
		elseif i == 30 then
			hurt(b, q, if q.hp < q.life * 0.30 and q.i ~= 7 then q.hp + q.armor else d * 1.3)
		end
	end
end
local function coverGate(b)
	if b.attack > 0 or b.reload > 0 then return end
	local target
	for _, e in ipairs(b.units) do
		if e.hp > 0 and b.len - e.s < 270 then
			target = e
			break
		end
	end
	if not target then return end
	local weapon = B.arms[b.arm]
	b.attack = weapon[4]
	b.ammo -= 1
	if b.ammo == 0 then b.reload = weapon[6] end
	local sound = ({ 6, 12, 2, 14, 12, 10 })[b.arm]
	fx(b, "shot", 1715, 435, target.x, target.y - 16, "FFEB94", sound)
	hurt(b, target, weapon[3], b.arm == 4)
	if b.arm ~= 3 and b.arm ~= 6 then return end
	local explosive = b.arm == 6
	if explosive then fx(b, "pop", target.x, target.y - 8, 0, 0, "FF9B37") end
	local radius = if explosive then 122 else 70
	local extra = 0
	for _, q in ipairs(b.units) do
		if q == target or q.hp <= 0 then continue end
		if (q.x - target.x)^2 + (q.y - target.y)^2 >= radius^2 then continue end
		hurt(b, q, weapon[3])
		extra += 1
		if not explosive and extra == 4 then break end
	end
end
local function defend(b, p, dt)
	if b.zombie then return coverGate(b) end
	local rank = p.rank
	if b.freeze > 0 then return end
	if b.attack <= 0 then
		for _, e in ipairs(b.units) do
			if e.hp > 0 and b.len - e.s <= 177 + rank * 9 then
				b.attack = 0.7 / (1 + 0.08 * rank)
				hurt(b, e, 16 + rank * 10)
				fx(b, "shot", 1750, 450, e.x, e.y, "FFE077", 1)
				break
			end
		end
	end
	for _, i in ipairs(p.mods) do
		b.mods[i] -= dt
		if b.mods[i] > 0 then continue end
		local a = B.talents[i]
		local first = nil
		for _, q in ipairs(b.units) do
			if q.hp <= 0 or b.len - q.s > a[5] then continue end
			if not first then
				first = q
				b.mods[i] = a[7]
				fx(b, "bolt", 1695, 500, q.x, q.y, if i == 8 then "FF6437" else "71DEFA")
			end
			if i == 1 then
				b.wall += 1
				if b.wall % 3 == 0 then stun(q, 1.3) end
			elseif i == 2 then
				ignite(q, 23)
			elseif i == 3 then
				q.slow = 1.6
				push(q, 50)
			elseif i == 5 then
				stun(q, 0.63)
			elseif i == 6 then
				push(q, 46)
				stun(q, 0.9)
			elseif i == 7 then
				q.armor = 0
				q.weak = 2
			elseif i == 8 then
				ignite(q, 49)
			end
			if i ~= 4 and i ~= 7 or first.s - q.s < 92 then hurt(b, q, a[6]) end
			if i == 1 then break end
		end
	end
end
function E.step(g, dt)
	local b = g.b
	if not b or b.paused or not b.running or b.over ~= "" then return end
	local p = g.p
	b.time += dt
	if b.zombie then
		local repair = defense(b, 4).repair
		if repair then
			for _, tower in ipairs(b.towers) do
				if tower.card == 4 then tower.hp = min(tower.max, tower.hp + dt * repair) end
			end
		end
		if b.reload > 0 then
			b.reload = max(0, b.reload - dt)
			if b.reload <= 0 then b.ammo = B.arms[b.arm][5] end
		end
	end
	b.talk -= dt
	b.guard -= dt
	b.gas -= dt
	b.freeze -= dt
	b.shieldCD -= dt
	b.attack -= dt
	b.haste -= dt
	if b.fire > 0 then
		local nextFire = max(0, b.fire - dt)
		if math.ceil(nextFire) < math.ceil(b.fire) then damage(b, 4) end
		b.fire = nextFire
		if b.over ~= "" then return end
	end
	b.spawn -= dt
	if #b.queue > 0 and b.spawn <= 0 then
		spawn(b, table.remove(b.queue, 1), 0)
		if not b.zombie and #b.queue == 0 and not B.isBoss(b.n) then
			local captain = b.units[#b.units]
			captain.hp = math.floor((150 + b.n * 27) * (0.55 + 0.15 * b.wave))
			captain.life = captain.hp
			captain.armor = captain.hp * 0.24
			captain.elite = true
			captain.volley = 5.5
		end
		b.spawn = if b.zombie then 0.72 - b.wave * 0.065 - (if b.mission == 5 then 0.09 else 0) else max(0.38, 0.77 - b.n * 0.0026 - b.wave * 0.05)
	end
	for i = 1, #b.units do
		move(b, b.units[i], dt, p)
		if b.over ~= "" then return end
	end
	table.sort(b.units, function(a, c)
		return a.s > c.s
	end)
	for _, t in ipairs(b.towers) do
		t.cd -= dt
		t.frozen -= dt
		t.rapid -= dt
		if t.cd <= 0 and t.frozen <= 0 then attack(b, t, p) end
	end
	defend(b, p, dt)
	for j = #b.units, 1, -1 do
		if b.units[j].hp <= 0 then table.remove(b.units, j) end
	end
	if #b.units + #b.queue == 0 then
		if b.zombie then
			local pay = (B.sectors[b.sector][6] + b.mission - 1) * (if b.wave == 5 then 3 else 1)
			p.tokens = min(p.tokens + pay, 99999999)
			b.earned += pay
			b.reload, b.attack, b.ammo = 0, 0, B.arms[b.arm][5]
			g.dirty = true
		end
		b.running = false
		if b.wave == (if b.zombie then 5 else 3) then
			b.over = "won"
			b.stars = if b.hp == b.maxHP then 3 elseif b.hp >= b.maxHP * 0.5 then 2 else 1
			if b.zombie then
				p.nightStars[b.levelId] = max(p.nightStars[b.levelId], b.stars)
				return
			end
			b.reward = floor(B.reward(b.n) * (if p.stars[b.n] then 0.22 else 1))
			p.gold += b.reward
			p.stars[b.n] = max(b.stars, p.stars[b.n] or 0)
			p.level = min(100, max(p.level, b.n + 1))
			g.dirty = true
		else
			for _, t in ipairs(b.towers) do
				t.hp = min(t.max, t.hp + math.ceil(t.max * 0.35))
			end
			b.wave += 1
			b.coins += if b.zombie then 43 else 25 + floor(0.65 * b.n)
			if not b.zombie and p.dog == 5 then b.hp = min(b.maxHP, b.hp + 8) end
			b.speech = if b.zombie
				then "Волна отбита. Чиним оборону!"
				else "Всем по косточке! Мне две."
			b.talk = 2
			b.gas -= 5
		end
	end
end
function E.act(g, action, i, j)
	local p, b = g.p, g.b
	if action == "lang" and (i == "en" or i == "ru") then
		p.language = i
		g.dirty = true
		return
	end
	if action == "sound" and type(i) == "boolean" then
		p.sound = i
		g.dirty = true
		return
	end
	if action == "map" then
		g.b = nil
		return
	end
	if not b and action == "buyKit" and valid(i, 1, #B.kits) then
		local kit = B.kits[i]
		if not has(p.kits, i) then
			if p.tokens < kit.cost then
				note(g, "Не хватает жетонов")
				return
			end
			p.tokens -= kit.cost
			table.insert(p.kits, i)
		end
		p.loadout[kit.slot] = i
		g.dirty = true
		return
	end
	if not b and action == "equipArm" and valid(i, 1, #B.arms) then
		if not has(p.arms, i) then
			local cost = B.arms[i][2]
			if p.tokens < cost then
				note(g, "Не хватает жетонов")
				return
			end
			p.tokens -= cost
			table.insert(p.arms, i)
		end
		p.arm = i
		g.dirty = true
		return
	end
	if action == "zombie" then
		if valid(i, 1, #B.sectors) then
			p.sector = i
			p.mission = if valid(j, 1, 6) then j else 1
			g.dirty = true
		end
		start(g, 1, true)
		return
	end
	if action == "start" and valid(i, 1, p.level) then
		start(g, i)
		return
	end
	if not b then
		if
			action == "card"
			and valid(i, 1, #B.cards)
			and not has(p.cards, i)
			and B.requirement(i) <= p.level
			and store(g, B.price(i))
		then
			table.insert(p.cards, i)
			note(g, "Карта куплена. Выбери слот")
		elseif
			action == "slot"
			and valid(i, 1, #B.cards)
			and has(p.cards, i)
			and valid(j, 1, 4)
			and not has(p.deck, i)
		then
			p.deck[j] = i
			g.dirty = true
			note(g, "Колода сохранена")
		elseif
			action == "mod"
			and valid(i, 1, #B.talents)
			and not has(p.mods, i)
			and p.level >= B.talents[i][2]
			and store(g, B.talents[i][3])
		then
			table.insert(p.mods, i)
		elseif action == "dog" and valid(i, 1, #B.pugs) then
			if not has(p.dogs, i) then
				if not store(g, B.pugs[i][2]) then return end
				table.insert(p.dogs, i)
			end
			p.dog = i
			g.dirty = true
			note(g, B.pugs[i][1] .. " на страже!")
		elseif action == "hat" and valid(i, 1, #B.hats) then
			p.hat = i
			g.dirty = true
		elseif action == "scarf" and valid(i, 1, #B.scarves) then
			p.scarf = i
			g.dirty = true
		elseif action == "skin" and valid(i, 1, p.rank + 1) then
			p.skin = i
			g.dirty = true
		elseif
			action == "rank"
			and p.rank < 10
			and p.level >= p.rank * 5 + 1
			and store(g, B.towerCost(p.rank))
		then
			p.rank += 1
			p.skin = p.rank + 1
			note(g, "Крепость улучшена")
		end
		return
	end
	if b.over ~= "" then return end
	if action == "pause" then
		b.paused = not b.paused
		return
	end
	if b.paused then return end
	if action == "launch" and not b.running then
		launch(b)
	elseif action == "speed" then
		b.speed = 3 - b.speed
	elseif action == "guard" and b.running and b.shieldCD <= 0 then
		b.shieldCD = if not b.zombie and p.dog == 6 then 8.8 else 10
		b.guard = if not b.zombie and p.dog == 3 then 3.8 else 2.8
		b.fire = 0
		b.freeze = 0
	elseif action == "gas" and b.running and b.gas <= 0 then
		if b.zombie then
			b.gas = 21
			for _, e in ipairs(b.units) do
				fx(b, "shot", e.x - 110, e.y - 330, e.x, e.y, "FF9947", 2)
				hurt(b, e, 48 + 6 * b.wave, true)
				stun(e, 1.3)
			end
			return
		end
		b.gas = 21 - 0.45 * p.rank
		b.speech = "Это был сквозняк. Я свидетель!"
		b.talk = 3
		fx(b, "gas", 1680, 482, 0, 0, "B4FC39")
		for _, e in ipairs(b.units) do
			e.fear = if e.i == 7 then 0.48 elseif p.dog == 1 then 2.45 else 1.95
			hurt(b, e, 35 + 5 * p.rank + 4 * b.wave)
		end
	elseif
		action == "build"
		and valid(i, 1, 4)
		and type(j) == "table"
		and valid(j[1], 38, 1882)
		and valid(j[2], 138, 925)
	then
		local x, y = j[1], j[2]
		local blocked, s
		if b.zombie then
			blocked, x, y, s = B.nightPlot(b.path, b.towers, i, x, y, b.sector)
		else
			blocked = B.blocked(b.towers, x, y)
		end
		if blocked then
			note(g, blocked)
			return
		end
		local card = if b.zombie then i else p.deck[i]
		local cost = (if b.zombie then B.zCards else B.cards)[card][3]
		local hp = if b.zombie then ({ 115, 115, 80, 205 })[card] else 110
		if b.zombie and card == 4 then hp = defense(b, 4).hp or hp end
		if cost > b.coins then
			note(g, "Не хватает монет")
			return
		end
		b.coins -= cost
		b.nextTower += 1
		table.insert(b.towers, {
			id = b.nextTower,
			hp = hp,
			max = hp,
			s = s,
			x = x,
			y = y,
			card = card,
			rank = 1,
			paid = cost,
			shots = 0,
			frozen = 0,
			rapid = 0,
			cd = 0,
		})
	elseif valid(i, 1, #b.towers) then
		local t = b.towers[i]
		if j ~= nil and t.id ~= j then return end
		if action == "repair" and t.hp < t.max then
			local cost = math.ceil((t.max - t.hp) * 0.16)
			if cost > b.coins then
				note(g, "Не хватает монет")
				return
			end
			b.coins -= cost
			t.hp = t.max
			fx(b, "pop", t.x, t.y - 35, 0, 0, "92FF98")
		elseif action == "upgrade" and t.rank < 3 then
			local cost = math.floor((if b.zombie then B.zCards else B.cards)[t.card][3] * t.rank * 0.81)
			if cost > b.coins then
				note(g, "Не хватает монет")
				return
			end
			b.coins -= cost
			t.paid += cost
			t.rank += 1
			t.max += 60
			t.hp = t.max
		elseif action == "sell" then
			b.coins += floor(t.paid * 0.65 * t.hp / t.max)
			table.remove(b.towers, i)
		end
	end
end
function E.view(g)
	local b = g.b
	local v = { profile = g.p, seq = g.seq, msg = g.msg }
	if b then
		local state = {
			zombie = b.zombie,
			sector = b.sector,
			mission = b.mission,
			levelId = b.levelId,
			kits = b.kits,
			arm = b.arm,
			ammo = b.ammo,
			reload = b.reload,
			earned = b.earned,
			n = b.n,
			hp = b.hp,
			maxHP = b.maxHP,
			coins = b.coins,
			wave = b.wave,
			running = b.running,
			paused = b.paused,
			speed = b.speed,
			over = b.over,
			stars = b.stars,
			reward = b.reward,
			shield = b.guard,
			cd = b.shieldCD,
			gas = b.gas,
			remaining = #b.queue + #b.units,
			units = {},
			towers = b.towers,
			fx = b.fx,
			contact = b.contact,
			chat = b.talk > 0 and b.speech or "",
		}
		for _, e in ipairs(b.units) do
			table.insert(state.units, {
				e.id,
				e.i,
				floor(e.x),
				floor(e.y),
				math.ceil(e.hp),
				e.life,
				e.armor,
				e.stun > 0,
				e.burn > 0,
				e.cast,
				e.phase,
				e.fear > 0,
				e.slow > 0,
				e.elite == true,
				e.target and e.target.id or 0,
				e.wind,
			})
		end
		b.fx = {}
		b.contact = nil
		v.b = state
	end
	return v
end
return E
