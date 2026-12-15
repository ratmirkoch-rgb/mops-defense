local B = if game
	then require(game:GetService("ReplicatedStorage"):WaitForChild("Pug"):WaitForChild("Book"))
	else require("../shared/Book")
local P = if game then require(script.Parent:WaitForChild("Pixels")) else require("./Pixels")
local A = {}
local image, time
local r
local ink, white, gold = "21182F", "FFF4CF", "FFCF4C"
local floor, abs = math.floor, math.abs
function A.bind(rect, blit, clock)
	image = blit
	time = clock
	r = rect
end
function A.draw(key, x, y, s)
	local img = P.library[key]
	local u = x - img.u * s
	local v = y - img.v * s
	if image then
		image(img, u, v, img.w * s, img.h * s)
		return
	end
	for _, p in ipairs(P.spans(img)) do
		r(u + p[1] * s, v + p[2] * s, p[3] * s, p[4] * s, p[5], p[6])
	end
end
local function box(x, y, w, h, c, a)
	r(x + 3, y, w - 6, h, c, a)
	r(x, y + 3, 3, h - 6, c, a)
	r(x + w - 3, y + 3, 3, h - 6, c, a)
end
A.box = box
function A.panel(x, y, w, h, k)
	local p = ({
		{ "FFDC91", "493348", "34263A", "241A2A" },
		{ "CFFA77", "73C549", "47A044", "1E533B" },
		{ "8EEAFA", "408EE3", "2D64BA", "194477" },
		{ "FFF48C", "F6AC32", "DE791D", "783B22" },
		{ "E6BCFF", "AF5CD7", "8147AC", "4D3079" },
		{ "FFAD93", "E14D53", "AF3546", "702439" },
	})[k or 1]
	box(x, y + 4, w, h, ink)
	box(x, y, w, h, ink)
	box(x + 2, y + 2, w - 4, h - 5, p[1])
	box(x + 4, y + 5, w - 8, h - 10, p[4])
	box(x + 5, y + 5, w - 10, h - 15, p[3])
	box(x + 5, y + 5, w - 10, floor(h * 0.42), p[2])
	r(x + 9, y + 6, w - 18, 2, "FFFFFF", 0.82)
	if w > 60 then
		for _, u in ipairs({ x + 6, x + w - 11 }) do
			for _, v in ipairs({ y + 6, y + h - 13 }) do
				r(u, v, 4, 5, p[4])
				r(u, v, 3, 3, p[1])
			end
		end
	end
end
local function oval(x, y, w, h, col, steps, alpha)
	local n = steps or 9
	for i = 1, n do
		local a = math.sqrt(1 - ((i - 0.5) * 2 / n - 1) ^ 2)
		local v = math.round(y - h + (i - 1) * 2 * h / n)
		r(x - math.round(w * a), v, math.round(w * a) * 2, math.round(y - h + i * 2 * h / n) - v, col, alpha)
	end
end
A.oval = oval
function A.line(x, y, u, v, s, col)
	local n = math.max(1, math.ceil(math.max(abs(u - x), abs(v - y)) / (s * 0.78)))
	for i = 0, n do
		r(x + (u - x) * i / n - s / 2, y + (v - y) * i / n - s / 2, s, s, col)
	end
end
local function sprite(rows, x, y, s, p)
	local a = 1
	for row in string.gmatch(rows, "[^/]+") do
		local j = 1
		while j <= #row do
			local i = j
			local key = row:sub(i, i)
			repeat
				j += 1
			until row:sub(j, j) ~= key
			if p[key] then r(x + (i - 1) * s, y + (a - 1) * s, (j - i) * s, s, p[key]) end
		end
		a += 1
	end
end
function A.coin(x, y, s)
	A.draw("coin", x, y, s)
end
function A.star(x, y, s, lit)
	if lit then
		A.draw("star", x, y, s)
	else
		sprite(
			"....g..../...ggg.../ggggggggg/.ggggggg./..ggggg../.ggg.ggg./.gg...gg.",
			x - 4 * s,
			y - 4 * s,
			s,
			{ g = "7F7484" }
		)
	end
end
function A.dog(x, y, s, id, hat, scarf)
	s *= 0.86
	A.draw("dog" .. id .. "s" .. scarf, x, y, s)
	y -= 3 * s
	local a = x - 5 * s
	local b = y - 11 * s
	if hat == 2 then
		sprite(
			"g....g....g/gg..ggg..gg/ggggggggggg/googgrggoog/###########",
			a,
			b,
			s,
			{ g = gold, o = white, r = "FF4258", ["#"] = ink }
		)
	elseif hat == 3 then
		sprite(
			"....uu...../...uuu...../...uuuu..../..uuguuu.../.uuuuuuuu../uuuuuuuuuuu",
			a,
			b - s,
			s,
			{ u = "724BD7", g = gold }
		)
	elseif hat == 4 then
		r(x - 7 * s, y - 5 * s, 15 * s, s * 2, ink)
		r(x - s, y - 5 * s, 3 * s, 2 * s, "FC4D3B")
	elseif hat == 5 then
		r(a, b + 3 * s, 11 * s, s, "98EEFC")
		r(a + 4 * s, b + 2 * s, 3 * s, 2 * s, "469EDF")
		for _, d in ipairs({ -9, 8 }) do
			r(x + d * s, y - 2 * s, 2 * s, 5 * s, "A4F8FF")
		end
	elseif hat == 6 then
		for _, d in ipairs({ -5, 3 }) do
			r(x + d * s, b - 1 * s, 3 * s, 6 * s, ink)
			r(x + (d + 1) * s, b, 1 * s, 4 * s, "FF9ACA")
		end
	elseif hat == 7 then
		r(x - 3 * s, b - s, 7 * s, s * 6, ink)
		r(x - 5 * s, b + 4 * s, 11 * s, s, ink)
		r(x - 3 * s, b + 3 * s, 7 * s, s, gold)
	end
end
local patterns = {
	"...#.../..###../g..g..g/.ggggg./..wgw../...g.../..ggg..",
	".....gg/....gwg/...gs../..gs.../.ggggg./.s...s./gg...gg",
	"...w.../..wgg../.wgggg./.ggggg./..ggg../.ssgss./..sss..",
	"...g.../..gg.../.ggggg./...gg../..gg.../..g..../.g.....",
	"..sss../...w.../..swg../.swwgg./.ggggg./.sgggs./..sss..",
	".....gg/....gsg/...gs../..gs.../.gsg.../gss..../ss.....",
	".ggggg./g....gg/..gggg./.gg..../..ggg../...gg../...g...",
	"...g.../.g.gg../.gggg.g/gggwggg/ggwwwgg/.gwwgg./..ggg..",
	"...g.../..gwg../.gwwgg./ggwgggg/.ggggg./..ggg../...g...",
	".....gg/...ggg./..gggg./.ggwg../gwwgg../gwgg.../.gg....",
	".s...s./s.ggg.s/.gwggg./.gggsg./.ggsgg./s.ggg.s/.s...s.",
	"..sss../.sgggs./sgwwggs/sgggsss/.sggs../..s.sgs/.ss.sss",
	"..ggg../.gwwwg./.sssss./ggsgsgg/gggsggg/.sssss./..ggg..",
	"....ggs/...ggws/..ggs../.ggs.../.ggs.../..ggs../...gggs",
	"...w.../..ggg../.gwggg./.gwggg./sgggggs/sssssss/...g...",
	".s...s./s.ggg.s/.sgggs./ssgwgss/.sgggs./s.ggg.s/s.....s",
	"...g.../.wgggg./..sws../g..g..g/.ggwg../ssgggss/.sssss.",
	"...wgg./..wgg../.wggggg/..ssgg./...gg../..gg.../.g.....",
	"...w.../g.ggg../g.ggg.g/ggggg.g/..ggggg/..ggg../..sss..",
	"..sss../.s.g.s./.sgggs./.sgwgs./.sgggs./.sssss./...s...",
	"g..w..g/g.ggg.g/gggwggg/.ggggg./..sgs../.ggggg./.g.s.g.",
	"..ggg../.gwggs./gwgggss/.gwggs./.sgggs./..sgs../...s...",
	"g..g..g/.sgggs./.gwwwg./ggwwwgg/.gwwwg./.sgggs./g..g..g",
	"......./..ggg.s/.gwggss/.ggssg./.ssggg./s.ggg../.......",
	".ggggg./g....sg/..gggs./.g..sg./...gg../..gg.../.g.....",
	".....wg/....wgg/...wgg./.gggg.g/gwwgg../gwggg../.ggg...",
	"..ggg../.gssgg./gs..ssg/gs.g.sg/gs..ssg/.ggssg./..ggg..",
	"ggggggg/.swwws./..sws../...g.../..sgs../.sgggs./ggggggg",
	".g...g./..gwg../.ggwgg./gwwwwwg/.ggwgg./..gwg../.g...g.",
	"..gggg./.ggss../ggss.../ggs...w/ggss.../.ggss../..gggg.",
}
function A.weapon(i, x, y, s)
	if i <= 10 then
		A.draw("card" .. i, x, y, s * 0.57)
		return
	end
	local c = B.colors[B.cards[i][2]]
	local k = ({
		"F7AC43",
		"90A1BE",
		"47EAFA",
		"DC7BFF",
		"96E652",
		"E39053",
		"58F1C7",
		"FF6135",
		"DF7AEB",
		"FFA13B",
		"8FE867",
		"8AD93E",
		"FFC531",
		"FF9159",
		"FFDD4B",
		"E65CC3",
		"58DEEF",
		"FFC132",
		"59DC90",
		"FF934A",
		"FF6534",
		"46E2FF",
		"FFB72D",
		"FFB266",
		"46BFFF",
		"FF5042",
		"B668FF",
		"5EE3E6",
		"FE74CC",
		"CE7AFA",
	})[i]
	if i > 20 then
		for _, j in ipairs({ -1, 1 }) do
			r(x + j * 4.5 * s, y - s, s, 2 * s, c)
			r(x + j * 5 * s, y - 1.5 * s, s * 2, s, c)
		end
	end
	local x0, y0 = x - 3.5 * s, y - 3.5 * s
	for _, d in ipairs({ { -1, 0 }, { 1, 0 }, { 0, -1 }, { 0, 1 } }) do
		sprite(patterns[i], x0 + d[1] * s * 0.37, y0 + d[2] * s * 0.37, s, { g = ink, s = ink, w = ink })
	end
	sprite(patterns[i], x0, y0, s, { g = k, s = c, w = white })
	local j = 0
	for row in patterns[i]:gmatch("[^/]+") do
		for n = 1, #row do
			if row:sub(n, n) ~= "." then
				r(x0 + (n - 1) * s, y0 + j * s, s, s * 0.26, white, 0.53)
				r(x0 + (n - 1) * s, y0 + (j + 0.69) * s, s, s * 0.31, ink, 0.63)
			end
		end
		j += 1
	end
end
function A.ally(i, x, y, s)
	A.draw("guard" .. i, x, y - s * 5, s * (if i == 3 then 0.48 else 0.6))
end
function A.tree(x, y, s, z)
	oval(x + s, y, 12 * s, 4 * s, "293049", 3)
	r(x - 2 * s, y - 12 * s, 5 * s, 13 * s, "623747")
	r(x - s, y - 12 * s, s, 12 * s, "C68448")
	if z == 3 or z == 7 or z == 10 then
		for i = 0, 2 do
			for j = 0, 3 do
				local w = (10 - i * 2 - j * 2) * s
				r(
					x - w,
					y - (8 + i * 7 + j * 2) * s,
					2 * w,
					3 * s,
					if j == 0 then B.zones[z][5] elseif j == 3 then B.zones[z][3] else B.zones[z][4]
				)
			end
		end
	else
		local a = B.zones[z]
		for _, d in ipairs({ { -6, -12 }, { 5, -12 }, { 0, -19 } }) do
			local u = x + d[1] * s
			local v = y + d[2] * s
			oval(u, v, 9 * s, 8 * s, a[5], 5)
			oval(u, v - s, 8 * s, 6 * s, a[4], 5)
			oval(u - 2 * s, v - 4 * s, 4 * s, 2 * s, a[3], 3)
		end
	end
end
function A.fort(x, y, s, p, preview)
	local skin = p.skin
	local k = B.skins[skin]
	local function block(a, b, w, h, col)
		r(x + a * s, y + b * s, w * s, h * s, col)
	end
	oval(x + 4 * s, y + 2 * s, 35 * s, 7 * s, "251836", 9, 0.57)
	if not preview and table.find(p.mods, 3) then
		for j, c in ipairs({ "65432C", "5DE6EE", "2FA4DD", "1A74AB", "385F54", "79A438" }) do
			oval(x, y, (49 - j * 3) * s, (21 - j * 1.7) * s, c, 13)
		end
		for j = 1, 6 do
			block(-48 + j * 4, -5, 4, 11, ink)
			block(-48 + j * 4, -4, 3, 9, "D29355")
		end
		for j = 1, 9 do
			local a = j * 0.6 + time * 0.33
			block(37 * math.cos(a), 15 * math.sin(a), 3, 1, white)
		end
	end
	if skin >= 2 then
		for _, j in ipairs({ -1, 1 }) do
			local q = j * 24
			block(q - 5, -27, 11, 28, ink)
			block(q - 4, -26, 9, 25, k[3])
			for h = 0, 5 do
				block(q - 4, -25 + h * 4, 6, 3, k[2])
				block(q - 4, -25 + h * 4, 6, 0.7, "E6D8BE")
			end
			block(q - 1, -19, 3, 6, ink)
			if skin % 3 ~= 0 then
				for h = 0, 9 do
					local w = 7 - h * 0.64
					block(q - w, -28 - h, 2 * w + 1, 1, ink)
					block(q - w + 1, -28 - h, w, 1, k[4])
					block(q + 1, -28 - h, w - 1, 1, k[3])
				end
			else
				for h = -1, 1 do
					block(q + h * 4 - 1, -30, 3, 5, k[2])
				end
			end
			if skin >= 5 then
				block(q - 1, -39, 3, 3, gold)
				block(q - 5, -9, 11, 2, gold)
			end
			if skin >= 9 then
				block(q - 2, -42, 5, 3, k[4])
				block(q, -45, 1, 4, white)
			end
		end
	end
	A.draw("castle" .. skin, x, y, s * 0.61)
	local v = y - s * 46 + math.sin(time * 3) * 0.52 * s
	A.dog(x, v, s * 1.48, p.dog, p.hat, p.scarf)
	for _, j in ipairs({ -1, 1 }) do
		sprite(
			".#####./#aaaaa#/#ccccc#/#cbcbc#/.#####.",
			x + (j * 7 - 4) * s,
			y - 37 * s,
			1.17 * s,
			{ ["#"] = ink, a = B.pugs[p.dog][4], c = B.pugs[p.dog][3], b = "B27348" }
		)
	end
	if skin >= 6 then
		block(-2, -27, 5, 5, ink)
		block(-1, -26, 3, 3, k[4])
		block(-1, -26, 1, 1, white)
	end
end
function A.enemy(i, x, y, s, boss, offset, phase)
	if i == 7 then
		oval(x + 4 * s, y, s * 10, s * 2, "29152B", 9, 0.47)
		A.draw("chief" .. boss, x, y, s * 0.55)
		if phase > 0 then
			for j = 1, 12 do
				local a = j + time * 2
				r(
					x + math.cos(a) * s * 12,
					y - s * 10 + math.sin(a) * s * 10,
					s * 0.8,
					s * 0.8,
					if phase == 2 then "FF492D" else gold
				)
			end
		end
	else
		local frame = if math.sin(time * 9 + offset) > 0 then 1 else 0
		A.draw("mob" .. i .. "f" .. frame, x, y, s * 0.94)
	end
end
return A
