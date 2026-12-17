local E = require("../src/server/Engine")
local B = require("../src/shared/Book")
local V = require("../src/client/View")
local Viewport = require("../src/client/Viewport")
local P = require("../src/client/Pixels")
local index = require("../src/client/AtlasIndex")
local p = E.new()
E.act(p, "lang", "en")
E.act(p, "sound", false)
local copy = E.new(p.p)
assert(copy.p.language == "en" and copy.p.sound == false)
E.act(p, "lang", "unknown")
assert(p.p.language == "en")
for _, kind in ipairs({ 14, 15 }) do
	local g = E.new()
	g.p.level = 9
	E.act(g, "start", 9)
	local b = g.b
	E.act(g, "build", 1, { 160, b.path[1].y + 35 })
	local t = b.towers[1]
	t.cd = 9999
	E.act(g, "launch")
	b.spawn = 0
	b.queue = { kind }
	b.units = {}
	E.step(g, 0.05)
	local e = b.units[1]
	local function raid(protect)
		e.s = 160
		e.x = 124
		e.y = b.path[1].y
		e.raid = 0
		b.guard = 0
		E.step(g, 0.05)
		assert(e.target == t)
		assert(E.view(g).b.units[1][15] == t.id)
		if protect then E.act(g, "guard") end
		for i = 1, 40 do
			E.step(g, 0.05)
			if not e.target then break end
		end
		assert(not e.target)
	end
	raid(true)
	assert(t.hp == t.max)
	raid(false)
	assert(t.hp < t.max)
	if kind == 15 then assert(t.frozen > 0) end
	local coins, cost = b.coins, math.ceil((t.max - t.hp) * 0.16)
	E.act(g, "repair", 1, t.id)
	assert(t.hp == t.max and b.coins == coins - cost)
	for i = 1, 6 do
		raid(false)
		if #b.towers == 0 then break end
	end
	assert(#b.towers == 0)
	E.act(g, "build", 1, { t.x, t.y })
	E.act(g, "sell", 1, t.id)
	assert(#b.towers == 1 and b.towers[1].id ~= t.id)
end
P.atlas()
local g = {
	time = 1,
	lastFx = 0,
	profile = p.p,
	screen = "map",
	region = 1,
	sel = 1,
	page = 0,
	fx = {},
	untilTime = 0,
	choice = 1,
	zoom = 2 / 3,
	x = 0,
	y = 0,
}
g.profile.level = 100
function g.scene(name)
	g.ground = assert(index[name])
	return g.ground
end
local coverage
function g.image(img, x, y, w, h)
	if img == g.ground then
		local a = g.viewport
		if
			x <= a.left + 0.01
			and x + w >= a.left + a.width - 0.01
			and y <= a.top + 0.01
			and y + h >= a.top + a.height - 0.01
		then
			coverage = true
		end
	else
		assert(img.x and img.y, img.name)
	end
end
local function noText() end
local function text(x, y, w, h, msg)
	if g.en then assert(not tostring(msg):find("[\208\209]") or msg == "Русский", msg) end
end
local function screen()
	coverage = false
	V.draw(g, noText, text)
	local a = g.viewport
	local hits = 0
	for _, item in ipairs(g.buttons) do
		assert(item.x >= a.left - 1 and item.y >= a.top - 1, item.cmd)
		assert(item.x + item.w < a.left + a.width + 1 and item.y + item.h < a.top + a.height + 1, item.cmd)
		if item.cmd == "select" then
			hits += 1
		end
	end
	if not g.b and g.screen == "map" and not g.help then assert(coverage and hits == 10) end
end
for _, size in ipairs({
	{ 1280, 720, 0, 0, 0, 0 },
	{ 1920, 1080, 0, 58, 0, 0 },
	{ 844, 390, 40, 44, 40, 14 },
	{ 1024, 768, 0, 58, 0, 0 },
	{ 2560, 1080, 0, 58, 0, 0 },
}) do
	g.viewport = Viewport.measure(unpack(size))
	for j = 0, 50 do
		local x, y = Viewport.project(g.viewport, j * 24, j * 13)
		local u, v = Viewport.unproject(g.viewport, x, y)
		assert(math.abs(u - j * 24) < 0.001 and math.abs(v - j * 13) < 0.001)
	end
	for _, en in ipairs({ true, false }) do
		g.en = en
		g.screen = "map"
		for i = 1, 100 do
			g.region = B.zone(i)
			g.sel = i
			screen()
			E.act(p, "start", i)
			g.b = E.view(p).b
			g.path = p.b.path
			g.fallen = { { x = 90, y = 200, at = 0, i = 14, id = 2 }, { x = 190, y = 200, at = 0, i = 7, id = 1 } }
			screen()
			g.b = nil
			E.act(p, "map")
		end
		for i = 1, 4 do
			g.screen = i
			g.choice = 1
			screen()
		end
		g.help = true
		screen()
		g.help = false
	end
end
print("PASS • raids, shield, repair, selection, preferences, 100 levels × 5 viewports × RU/EN")
