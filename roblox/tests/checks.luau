local E = require("../src/server/Engine")
local B = require("../src/shared/Book")
local g = E.new()
local function act(a, i, j)
	E.act(g, a, i, j)
end
local function tick(n)
	for _ = 1, n do
		E.step(g, 0.05)
	end
end
-- Buying and loading a profile
act("start", 2)
assert(not g.b)
act("dog", 3)
act("rank")
act("card", 11)
assert(g.p.gold == 0 and #g.p.dogs == 1 and g.p.rank == 0 and #g.p.cards == 4)
g.p.gold = 50000
act("card", 29)
act("skin", 11)
act("mod", 8)
assert(#g.p.cards == 4 and g.p.skin == 1 and #g.p.mods == 0)
g.p.level = 100
for i = 1, 10 do
	act("rank")
	assert(g.p.skin == i + 1)
end
act("rank")
assert(g.p.rank == 10)
for i = 1, #B.talents do
	act("mod", i)
end
for i = 2, #B.pugs do
	local before = g.p.gold
	act("dog", i)
	act("dog", i)
	assert(g.p.dog == i and g.p.gold == before - B.pugs[i][2])
end
act("hat", 5)
act("scarf", 6)
act("skin", 3)
for i = 5, 30 do
	act("card", i)
end
act("slot", 30, 2)
act("slot", 30, 3)
local p = E.new(g.p).p
assert(p.dog == 8 and p.hat == 5 and p.scarf == 6 and p.skin == 3 and #p.mods == 8)
assert(#p.cards == 30 and #p.dogs == 8 and p.deck[2] == 30 and p.deck[3] == 3)
assert(p.rank == 10 and p.gold == g.p.gold)
-- Placement, battle economy, skills, pause and defeat
g = E.new()
act("start", 1)
local b = g.b
local cost = B.cards[1][3]
act("build", 1, { 200, 240 })
act("build", 1, { 200, 240 })
act("build", 1, { 1750, 560 })
act("build", 1, { 0 / 0, 200 })
act("build", 1, { 200, math.huge })
assert(#b.towers == 1 and b.coins == B.budget(1) - cost)
act("upgrade", 1)
assert(b.towers[1].rank == 2)
local paid = b.towers[1].paid
act("sell", 1)
assert(#b.towers == 0 and b.coins == B.budget(1) - paid + math.floor(paid * 0.65))
act("launch")
act("pause")
tick(20)
assert(b.time == 0)
act("pause")
act("gas")
assert(b.units[1].fear > 0 and b.gas > 0)
local hp = b.units[1].hp
act("gas")
assert(b.units[1].hp == hp)
tick(4000)
assert(b.over == "lost" and g.p.gold == 0 and g.p.level == 1)
-- Forced charge and durable targets isolate each special effect.
for i = 1, 30 do
	g = E.new({ v = 1, level = 100, cards = { i } })
	act("slot", i, 1)
	act("start", 100)
	b = g.b
	act("build", table.find(g.p.deck, i), { 110, math.round(b.units[1].y) })
	local t = b.towers[1]
	t.shots = B.cards[i][7] - 1
	for _, e in ipairs(b.units) do
		e.hp = 50000
		e.life = e.hp
		e.armor = 0
	end
	act("launch")
	tick(1)
	assert(t.shots == 0 and b.units[1].hp < 50000, "no attack " .. i)
	assert(b.fx[1][1] == "surge" and b.fx[1][4] == i, "no special " .. i)
end
-- Boss schedule, area damage from a distance and timely blocking
local lastHP, count = 0, 0
for n = 1, 100 do
	g = E.new({ v = 1, level = 100 })
	act("start", n)
	b = g.b
	b.wave = 3
	act("launch")
	assert((table.find(b.queue, 7) ~= nil) == (n % 5 == 0))
	if n % 5 == 0 then
		count += 1
		b.queue = { 7 }
		b.units = {}
		tick(15)
		local boss = b.units[1]
		assert(boss.life > lastHP and B.boss[count][2])
		lastHP = boss.life
		boss.cast = 0.1
		tick(4)
		assert(b.hp < b.maxHP)
		local before = b.hp
		boss.cast = 0.1
		act("guard")
		tick(4)
		assert(b.hp == before)
	end
end
assert(count == 20)
-- A repeat victory cannot collect the full reward twice.
g = E.new()
for i = 1, 2 do
	act("start", 1)
	b = g.b
	b.wave = 3
	act("launch")
	b.queue = {}
	b.units = {}
	tick(1)
	assert(
		b.over == "won" and g.p.level == 2 and b.reward == math.floor(B.reward(1) * (if i == 1 then 1 else 0.22))
	)
end
print("PASS • purchases, save round trip, controls, 30 attacks, 20 bosses, rewards")
