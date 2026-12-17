local B = require("../src/shared/Book")
local E = require("../src/server/Engine")
local g = E.new()
local function act(a, i, j)
	E.act(g, a, i, j)
end
local function step()
	E.step(g, 0.05)
end
local function build(i, x, y)
	local n = #g.b.towers
	act("build", i, { x, y })
	assert(#g.b.towers == n + 1, i)
end
g.p.deck = { 7, 8, 9, 10 }
g.p.rank = 10
g.p.gold = 99
g.p.mods = { 1, 2, 3, 7 }
g.p.dog = 4
act("zombie")
assert(g.b.zombie and g.b.hp == 100 and g.b.coins == 260)
act("build", 1, { 180, 222 })
act("build", 3, { 306, 800 })
act("build", 2, { 1170, 310 })
act("build", 4, { -1, 285 })
assert(#g.b.towers == 0 and g.b.coins == 260)
build(4, 206, 246)
assert(g.b.towers[1].y == 222)
act("build", 3, { 208, 224 })
assert(#g.b.towers == 1)
act("launch")
act("guard")
for i = 1, 42 do
	step()
end
assert(g.b.towers[1].hp == 205 and g.b.units[1].s < 244)
for i = 1, 180 do
	step()
end
assert(#g.b.towers == 0)
act("zombie")
act("launch")
for i = 1, 1200 do
	step()
end
assert(g.b.over == "lost")
act("zombie")
build(1, 270, 350)
build(2, 540, 505)
build(3, 360, 479)
build(4, 412, 603)
local boss = false
for wave = 1, 5 do
	assert(g.b.wave == wave)
	if wave == 2 then act("upgrade", 2) end
	if wave == 3 then act("upgrade", 1) end
	if wave == 4 then build(2, 557, 280) end
	if wave == 5 then
		build(3, 595, 655)
		build(4, 654, 529)
	end
	act("launch")
	for tick = 1, 3000 do
		if not g.b.running then break end
		if #g.b.units > 9 then act("gas") end
		for _, e in ipairs(g.b.units) do
			if e.i == 7 then boss = true end
			if e.cast > 0 and e.cast < 1 then act("guard") end
		end
		if wave == 5 and tick == 300 then act("upgrade", 1) end
		step()
	end
	assert(not g.b.running)
	print(wave, g.b.hp, g.b.coins, g.b.over)
end
assert(boss and g.b.over == "won")
assert(g.p.gold == 99 and g.p.level == 1 and g.p.deck[1] == 7)
act("map")
act("start", 1)
assert(not g.b.zombie and g.b.hp == 240)
print("PASS • independent mode, placement, walls, loss, 5 waves, Titan, return to campaign")
assert(g.p.tokens == 100)
act("map")
act("equipArm", 6)
assert(g.p.arm == 1 and g.p.tokens == 100)
act("equipArm", 4)
act("equipArm", 4)
assert(g.p.tokens == 15)
local saved = E.new(g.p)
assert(saved.p.arm == 4 and saved.p.tokens == 15)
for sector = 1, 3 do
	for arm = 1, 6 do
		g = E.new()
		g.p.tokens = 200
		act("equipArm", arm)
		act("zombie", sector)
		local b = g.b
		local ammo = B.arms[arm][5]
		assert(b.ammo == ammo and b.arm == arm and b.sector == sector)
		local e = b.units[1]
		act("launch")
		act("view")
		act("fire", 360, 202)
		assert(b.ammo == ammo and b.fps == nil)
		e.s = b.len - 200
		step()
		assert(b.ammo == ammo - 1 and e.hp < e.life)
		act("pause")
		for i = 1, 100 do
			step()
		end
		assert(b.ammo == ammo - 1)
		act("pause")
		b.ammo, b.attack = 1, 0
		b.units[2].s = b.len - 160
		step()
		assert(b.ammo == 0 and b.reload > 0)
	end
end
print("PASS • profile, ammo, automatic gate defense, reload, pause, 18 weapon/sector pairs")
