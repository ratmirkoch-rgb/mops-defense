local E = require("../src/server/Engine")
local B = require("../src/shared/Book")
local g = E.new()
local fail = 0
local function act(a, i, j)
	E.act(g, a, i, j)
end
local p = g.p
for n = 1, 100 do
	assert(p.level == n)
	if n >= 26 then
		act("card", 23)
		act("slot", 23, 4)
	end
	if n >= 50 then
		act("card", 29)
		act("slot", 29, 1)
	end
	if n >= 3 and not table.find(p.cards, 6) then
		act("card", 6)
		act("slot", 6, 4)
	end
	if n >= 12 and not table.find(p.cards, 9) then
		act("card", 9)
		act("slot", 9, 3)
	end
	for j = 1, 8 do
		act("mod", j)
	end
	if n > 4 then act("rank") end
	if n >= 91 then act("dog", 8) end
	for attempt = 1, 22 do
		local gold = p.gold
		act("start", n)
		local b = g.b

		local function buy()
			for j = 1, 36 do
				local t = b.towers[#b.towers]
				if t and t.rank < 3 and (#b.towers > 1 or n <= 3) then
					local r = t.rank
					act("upgrade", #b.towers)
					if r == t.rank then return end
				else
					local k = #b.towers
					local id = ({ 1, 4, 3, 2, 4, 4, 4, 2, 4, 4 })[k + 1]
					if attempt % 4 == 2 and k == 0 then id = 4 end
					if attempt % 4 == 3 and k == 1 then id = 3 end
					if attempt % 4 == 0 and k == 2 then id = 4 end
					if not id then return end
					local s = ({ 0.19, 0.53, 0.75, 0.27, 0.33, 0.60, 0.21, 0.75, 0.4, 0.13 })[k + 1]
					if attempt > 1 then s = math.clamp(s + 0.135 * math.sin(4 * attempt + 3 * k), 0.09, 0.76) end
					local x, y = B.pos(b.path, b.len * s)
					for d = 0, 80, 20 do
						act("build", id, { math.floor(x) + d, math.floor(y) })
						if #b.towers > k then break end
					end
					if #b.towers == k then return end
				end
			end
		end
		local bossDist, bossHP = 0, 0
		local time = 0
		while b.over == "" and time < 420 do
			if not b.running then
				for i, t in ipairs(b.towers) do
					if t.hp < t.max * 0.6 then act("repair", i) end
				end
				buy()
				act("launch")
			end
			if math.floor(time * 20) % 20 == 0 then buy() end
			local boss = false
			for _, e in ipairs(b.units) do
				if e.i == 7 then
					boss = true
					bossHP = e.hp
					bossDist = e.s / b.len
				end
				if e.target and e.wind < 0.35 and (not B.isBoss(n) or b.wave < 3) then act("guard") end
				if e.cast > 0.1 and e.cast < 1.8 and b.shieldCD <= 0 then act("guard") end
			end
			if b.gas <= 0 and (#b.units >= 9 or boss) then act("gas") end
			E.step(g, 0.05)
			time += 0.05
			if #b.fx > 10 then b.fx = {} end
		end
		if b.over ~= "won" then
			fail += 1
			assert(p.gold == gold and p.level == n)
		else
			assert(p.gold == gold + B.reward(n))
		end
		print(
			n,
			b.over,
			b.hp,
			b.maxHP,
			math.floor(time),
			#b.towers,
			p.rank,
			#p.mods,
			p.gold,
			math.floor(100 * bossDist),
			math.floor(bossHP)
		)
		act("map")
		if b.over == "won" then break end
		assert(attempt < 22, "Could not pass " .. n)
	end
end
assert(#p.stars == 100 and p.rank == 10 and #p.mods == 8 and p.gold >= 0)
print("lost", fail)
