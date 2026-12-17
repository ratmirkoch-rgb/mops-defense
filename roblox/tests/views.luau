local ARGS = { ... }
local V = require("../src/client/View")
local E = require("../src/server/Engine")
local session = E.new()
local p = session.p
local g = {
	screen = "map",
	profile = p,
	zoom = 2 / 3,
	x = 0,
	y = 0,
	choice = 1,
	region = 1,
	sel = 1,
	page = 0,
	fort = false,
	fx = {},
	time = 2,
	lastFx = 2,
	untilTime = 0,
	msg = "",
}
local Camera = require("../src/client/Viewport")
local scenes = require("../src/client/AtlasIndex")
local n = 0
local function rect(x, y, w, h, col, a)
	assert(type(col) == "string" and #col == 6)
	n += 1
	print("R", x, y, w, h, col, a or 0)
end
local function text(x, y, w, h, name, size, col)
	print("T", x, y, w, h, name, size, col or "FFF3CF")
end
local function draw(name)
	n = 0
	local v = g.viewport or Camera.measure(1280, 720, 0, 0, 0, 0)
	print("SCREEN", name, math.round(v.width * v.scale), math.round(v.height * v.scale), v.ox, v.oy, v.scale)
	V.draw(g, rect, text)
	print("N", n)
end
local P = require("../src/client/Pixels")
local function export(key, img)
	local parts = {}
	for i = 0, 255 do
		parts[i] = string.format("%02x", i)
	end
	local chars = buffer.tostring(img.pixels):gsub(".", function(c)
		return parts[string.byte(c)]
	end)
	print("PNG", key, img.w, img.h, chars)
end
if not table.find({ ... }, "lite") then
	export("sprites", P.atlas())
	function g.scene(key, build)
		if g.key ~= key then
			g.key = key
			if table.find(ARGS, "procedural") then
				g.ground = build()
				export("background", g.ground)
			else
				g.ground = scenes[key]
				print("ART", key, g.ground.w, g.ground.h)
			end
		end
		return g.ground
	end
	function g.image(img, x, y, w, h, flip)
		local atlas = img ~= g.ground
		if atlas then assert(img.x and img.y, img.name) end
		print(
			"I",
			if atlas then "sprites" else "background",
			img.x or 0,
			img.y or 0,
			img.w,
			img.h,
			x,
			y,
			w,
			h,
			if flip then 1 else 0
		)
	end
end
draw("map")
g.viewport = Camera.measure(844, 390, 40, 44, 40, 14)
draw("phone")
g.en = true
draw("phone-en")
g.en = false
g.viewport = Camera.measure(1024, 768, 0, 52, 0, 0)
draw("tablet")
g.viewport = nil
g.region = 4
g.sel = 31
draw("desert")
g.region = 1
g.sel = 1
g.screen = 1
g.choice = 28
g.page = 2
draw("shop")
g.fort = true
g.choice = 8
draw("fort")
g.fort = false
g.screen = 3
g.choice = 5
p.hat = 3
draw("dog")
g.screen = 4
g.choice = 8
draw("keep")
g.screen = "map"
p.hat = 1
E.act(session, "start", 1)
g.b = E.view(session).b
g.path = session.b.path
draw("first")
E.act(session, "map")
p.level = 100
E.act(session, "start", 5)
local b1 = session.b
local B = require("../src/shared/Book")
for j, d in ipairs({ 0.175, 0.33, 0.5, 0.68 }) do
	local x, y = B.pos(b1.path, b1.len * d)
	b1.coins = 480
	E.act(session, "build", j, { math.round(x) + 52, math.round(y) })
	if j < 3 then E.act(session, "upgrade", j) end
end
b1.wave = 3
E.act(session, "launch")
for _ = 1, 520 do
	E.step(session, 0.05)
end
g.b = E.view(session).b
g.path = b1.path
g.fx = g.b.fx
draw("forest")
g.viewport = Camera.measure(844, 390, 40, 44, 40, 14)
draw("mobile")
g.en = true
draw("mobile-en")
g.en = false
g.viewport = nil
g.focus = 1
if g.b.towers[1] then
	g.b.towers[1].hp -= 20
end
draw("repair")
g.focus = nil
g.fx = {}
E.act(session, "map")
p.hat = 2
p.dog = 7
p.skin = 9
p.rank = 10
p.mods = { 1, 2, 3, 4, 5, 6, 7, 8 }
E.act(session, "start", 100)
for i = 1, 4 do
	E.act(session, "build", i, { i * 240, 474 })
end
E.act(session, "launch")
local b = session.b
b.wave = 3
table.insert(b.queue, 1, 7)
for i = 1, 100 do
	E.step(session, 0.05)
end
g.b = E.view(session).b
g.path = b.path
draw("battle")
g.x = 790
g.y = 273
g.zoom = 1.17
draw("zoom")
g.help = true
draw("help")
g.help = false
g.b.paused = true
draw("pause")
g.b.paused = false
g.b.over = "won"
draw("won")
g.b = nil
g.screen = 2
g.choice = 1
g.page = 0
draw("deck")
g.screen = "map"
g.region = 10
g.sel = 100
draw("end")

-- The outpost is independent of the selected campaign and character.
E.act(session, "zombie")
g.en = false
g.zoom = 2 / 3
g.x, g.y = 0, 0
g.path = session.b.path
g.b = E.view(session).b
g.fx = {}
draw("outpost")
for j, pt in ipairs({ { 270, 350 }, { 540, 505 }, { 360, 479 }, { 412, 603 } }) do
	E.act(session, "build", j, pt)
end
assert(#session.b.towers == 4)
E.act(session, "launch")
for i = 1, 162 do
	E.step(session, 0.05)
	if i % 3 == 0 then g.b = E.view(session).b end
end
g.fx = g.b.fx
draw("night")
g.focus = 3
draw("night-info")
g.focus = nil
g.en = true
g.help = true
draw("night-help")
g.help = false
g.en = false
for w = 1, 5 do
	if w == 2 then E.act(session, "upgrade", 2) end
	if w == 3 then E.act(session, "upgrade", 1) end
	if w == 4 then E.act(session, "build", 2, { 557, 280 }) end
	if w == 5 then
		E.act(session, "build", 3, { 595, 655 })
		E.act(session, "build", 4, { 654, 529 })
	end
	if w > 1 then E.act(session, "launch") end
	for i = 1, 3000 do
		if not session.b.running then break end
		if w == 5 and i == 300 then E.act(session, "upgrade", 1) end
		if #session.b.units > 9 and w < 5 then E.act(session, "gas") end
		E.step(session, 0.05)
		if i % 3 == 0 then g.b = E.view(session).b end
		if w == 5 and i == 357 then break end
	end
end
g.fx = g.b.fx
draw("titan")
g.viewport = Camera.measure(844, 390, 40, 44, 40, 14)
g.en = true
draw("titan-mobile")

E.act(session, "map")
g.viewport = nil
g.b = nil
g.en = false
g.loading = true
g.time = 0.89
draw("intro")
g.loading = false
g.screen = "hq"
g.armPick = 1
g.sector = 1
draw("hq")
g.shopDefense = true
g.kitPick = 4
g.mission = 6
g.sector = 3
draw("defense")
g.shopDefense = false
g.mission = 1
g.sector = 1
g.armPick = 4
g.sector = 2
draw("arms")
g.en = true
g.sector = 3
draw("hq-en")
g.en = false
E.act(session, "equipArm", 2)
for i = 1, 3 do
	E.act(session, "zombie", i)
	g.path = session.b.path
	g.b = E.view(session).b
	g.fx = {}
	draw("area" .. i)
	E.act(session, "map")
end
