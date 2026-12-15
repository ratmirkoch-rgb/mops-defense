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
	print("SCREEN", name)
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
			g.ground = build()
			export("background", g.ground)
		end
		return g.ground
	end
	function g.image(img, x, y, w, h)
		local atlas = img ~= g.ground
		if atlas then assert(img.x and img.y, img.name) end
		print("I", if atlas then "sprites" else "background", img.x or 0, img.y or 0, img.w, img.h, x, y, w, h)
	end
end
draw("map")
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
