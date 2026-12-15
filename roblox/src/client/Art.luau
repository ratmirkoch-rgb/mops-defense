local B = if game
	then require(game:GetService("ReplicatedStorage"):WaitForChild("Pug"):WaitForChild("Book"))
	else require("../shared/Book")
local A = {}
local r
local ink, white, gold = "21182F", "FFF4CF", "FFCF4C"
local floor, abs = math.floor, math.abs
function A.bind(rect)
	r = rect
end
local function box(x, y, w, h, c, a)
	r(x + 3, y, w - 6, h, c, a)
	r(x, y + 3, 3, h - 6, c, a)
	r(x + w - 3, y + 3, 3, h - 6, c, a)
end
A.box = box
function A.panel(x, y, w, h, k)
	local p = ({
		{ "FFCA7D", "694354", "38283B", "271E35" },
		{ "BDF380", "56BF59", "318E53", "1D5C48" },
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
	if w > 100 then
		for _, d in ipairs({ 8, w - 12 }) do
			r(x + d, y + 8, 4, 4, p[1])
		end
	end
end
local function oval(x, y, w, h, col, steps)
	local n = steps or 9
	for i = 1, n do
		local a = math.sqrt(1 - ((i - 0.5) * 2 / n - 1) ^ 2)
		local v = math.round(y - h + (i - 1) * 2 * h / n)
		r(x - math.round(w * a), v, math.round(w * a) * 2, math.round(y - h + i * 2 * h / n) - v, col)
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
	sprite(
		"..#####../.#wgggb#./#wgwwwgb#/#wgooggb#/#ggooggb#/#gggggob#/.#goooo#./..#####..",
		x - 4 * s,
		y - 4 * s,
		s,
		{ ["#"] = ink, w = "FFFA9A", g = "FFDF33", o = "EA921C", b = "AC5427" }
	)
end
function A.star(x, y, s, lit)
	sprite(
		"....g..../...gwg.../...ggg.../ggggggggg/.ggggggg./..ggggg../..ggggg../.ggg.ggg./.gg...gg.",
		x - 4 * s,
		y - 4 * s,
		s,
		{ g = if lit then gold else "72677F", w = white }
	)
end
function A.dog(x, y, s, id, hat, scarf)
	local dog = B.pugs[id]
	local p =
		{ ["#"] = ink, f = dog[3], d = dog[4], m = "523642", w = "FFFFFF", p = "FF6578", r = B.scarves[scarf], g = gold }
	sprite(
		"...###########.../.##fffffffffff##./#mm#ffddfddff#mm#/#mm#fffffffff#mm#/#m#fddfffffddf#m#/#mfd##dfffd##dfm#/.#f#ww#ddd#ww#f#./.#f#w##mmm##w#f#./.#fd##m###m##df#./.#dffm#####mffd#./..#dfm##m##mfd#../...#dfm#p#mfd#.../....#dmpppmd#..../...#rrrrgrrrr#.../....####g####....",
		x - 8 * s,
		y - 7 * s,
		s,
		p
	)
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
	sprite(patterns[i], x - 3 * s, y - 3 * s, s, { g = k, s = if i > 10 then c else "626082", w = white })
end
local allies = {
	"...rrr.../...ss..w./..swws.w./..s##s.s./..sffs.s./.sbbbs.s./ssbggsss/.sbbbs.../..s.s....",
	"r........rr/rw......rw./.rgg..rww../..rggsgw.../...rwg...../....grr..../...gs.rr.../..gs...r.../.gs........",
	"bbbbbbbbbbbbb/bwwbbbbbwwbbb/bbbbooooobbbb/booooooooooob/bbbbooooobbbb/bwwbbbbbbbwwb/bbbbbbbbbbbbb",
	"........sss/.....ssswss/..ssswsssss/sswwssss.../ssssssooo../.sssoo###o./...so#ggg#o/....o#ggg#o/.....o###o.",
	"......rrr..../.....swws..../.o.o.s##s.../.oooosffs.../ow#oobbbbs../ooooobggbso./wo.oooooooor/....oooooo.o/...oo...oo../...s....s...",
	"....###..../....###..../...#fff#.../..#fffff#../..f#fff#f../..fffrrff../.fffffffff./ffwfffffwff/.fwwwwwwwf./..swwwwws../..ff...ff..",
	".......g.../......ggg../....gggggg./wwwwgggggg./....ssssss./.gggggggggg/ggwwggggggg/.#########./..swswsws..",
	".......r...g../....g..rr.gg../..g.gg.rrgggr./.ggggggggggrr./gg#gggggggrgr./gggggggggrggg./.wwwggggg..ggg/....googgg..gg/rr..goooggggg./....g...g.....",
}
function A.ally(i, x, y, s)
	local a = allies[i]
	local width = #string.match(a, "[^/]+")
	local _, height = string.gsub(a, "/", "")
	sprite(
		a,
		x - width * s / 2,
		y - (height + 1) * s,
		s,
		{
			s = "7C859E",
			f = "FFC186",
			g = if i == 7 then "85A64F" else "7FDD55",
			b = "428AF5",
			o = "BC7948",
			r = "FF564A",
			w = white,
			["#"] = ink,
		}
	)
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
			box(u - 8 * s, v - 6 * s, 16 * s, 14 * s, a[5])
			box(u - 7 * s, v - 7 * s, 14 * s, 11 * s, a[4])
			r(u - 5 * s, v - 6 * s, 7 * s, 2 * s, a[3])
		end
	end
end
local materials = {
	"C2AE99",
	"C58A58",
	"A1BAD8",
	"38B98C",
	"378CC9",
	"F4BE54",
	"DA5263",
	"AFE3EB",
	"514670",
	"7C43AA",
	"F4EBD1",
}
function A.fort(x, y, s, p, preview)
	local skin = p.skin
	local k = B.skins[skin]
	local function block(a, b, w, h, col)
		r(x + a * s, y + b * s, w * s, h * s, col)
	end
	oval(x, y + 2 * s, 36 * s, 7 * s, "302239", 5)
	if not preview and table.find(p.mods, 3) then
		oval(x, y, 42 * s, 11 * s, "45D8ED")
		oval(x, y, 32 * s, 8 * s, "437B67")
		for j = 1, 6 do
			block(-42 + j * 4, -5, 3, 11, "C48C52")
		end
	end
	for _, j in ipairs({ -1, 1 }) do
		block(j * 21, -49, 2, 44, ink)
		block(j * 21 + (j == -1 and -11 or 1), -49, 12, 9, k[4])
		if skin > 1 then
			block(22 * j - 5, -31, 11, 32, ink)
			block(22 * j - 4, -29, 9, 28, k[3])
			block(22 * j - 2, -22, 4, 8, k[4])
			if skin % 3 ~= 0 then
				for h = 0, 4 do
					block(22 * j - 7 + h, -31 - 2 * h, 15 - h * 2, 3, if h == 4 then gold else k[4])
				end
			else
				for h = -1, 1 do
					block(22 * j + h * 4 - 1, -35, 3, 6, k[2])
				end
			end
		end
	end
	block(-19, -32, 39, 34, ink)
	block(-18, -30, 37, 30, k[3])
	for v = 0, 4 do
		for j = 0, 3 do
			block(-17 + j * 9, -28 + v * 6, 8, 5, if j == 3 then k[3] else materials[skin])
		end
	end
	block(-21, -34, 43, 7, ink)
	block(-20, -33, 41, 4, k[2])
	block(-19, -29, 39, 1, k[4])
	for j = -2, 2 do
		block(j * 8 - 3, -38, 6, 7, k[2])
		block(j * 8 - 3, -38, 6, 1, white)
	end
	block(-7, -17, 15, 18, ink)
	block(-5, -15, 11, 15, "894230")
	block(0, -15, 1, 15, ink)
	block(-5, -7, 11, 2, gold)
	if skin >= 6 then
		block(-17, -26, 5, 15, k[4])
		block(12, -26, 5, 15, k[4])
		block(-3, -25, 7, 6, k[4])
	end
	if skin >= 9 then
		for i = -1, 1 do
			block(i * 16 - 1, -42, 3, 7, "F9D858")
		end
	end
	A.dog(x, y - 46 * s, s * 1.85, p.dog, p.hat, p.scarf)
end
function A.enemy(i, x, y, s, boss)
	local k = B.enemy[i][5]
	oval(x, y, 9 * s, 2 * s, "31243E", 3)
	if i == 7 then
		k = B.zones[math.ceil(boss / 2)][4]
		for _, d in ipairs({ -1, 1 }) do
			r(x + d * 10 * s - 3 * s, y - 11 * s, 6 * s, 9 * s, ink)
			r(x + d * 10 * s - 2 * s, y - 10 * s, 4 * s, 5 * s, k)
			for j = 0, 3 do
				r(
					x + d * (8 + j) * s - s,
					y - (14 + j) * s,
					3 * s,
					3 * s,
					if boss % 2 == 1 then gold else "ADFBFF"
				)
			end
		end
		if boss % 2 == 0 then
			r(x - 5 * s, y - 19 * s, 11 * s, 5 * s, gold)
			r(x - s, y - 19 * s, 3 * s, 3 * s, "ED4732")
		end
	elseif i == 5 or i == 11 then
		r(x - 10 * s, y - 10 * s, s * 20, 5 * s, k)
	elseif i == 8 then
		r(x - 10 * s, y - 18 * s, 2 * s, s * 18, "F7E297")
	elseif i == 12 then
		r(x - 6 * s, y - 17 * s, 12 * s, 5 * s, "BAFBFF")
	end
	if i == 2 then
		box(x - 6 * s, y - 6 * s, s * 13, 6 * s, k)
	else
		r(x - 5 * s, y - 8 * s, 11 * s, 8 * s, ink)
		r(x - 4 * s, y - 7 * s, 9 * s, 4 * s, k)
		box(x - 7 * s, y - 15 * s, 15 * s, 10 * s, ink)
		box(x - 6 * s, y - 14 * s, 13 * s, 8 * s, k)
		if i == 1 or i == 10 then r(x - 8 * s, y - 13 * s, 15 * s, 2 * s, "EB3D35") end
		if i == 13 then r(x - 8 * s, y - 17 * s, 16 * s, 5 * s, "F24670") end
	end
	local h = if i == 2 then 4 else 10
	for _, j in ipairs({ -3, 3 }) do
		r(x + j * s, y - h * s, 3 * s, 3 * s, ink)
		r(x + j * s, y - h * s, s, s, white)
	end
	if i == 7 then
		local style = math.ceil(boss / 2)
		local function block(u, v, w, h, col)
			r(x + u * s, y + v * s, w * s, h * s, col)
		end
		local edge = B.zones[style][3]
		for _, j in ipairs({ -1, 1 }) do
			if style == 1 then
				block(j * 3, -7, 1, 3, white)
			elseif style == 2 then
				block(4 * j, -16, 2, 3, "B27744")
				block(5 * j, -16, 2, 2, edge)
			elseif style == 3 then
				for n = 0, 2 do
					block(j * (7 + n), -5 - n * 2, 2, 4, edge)
				end
			elseif style == 4 then
				block(j * 6, -14, 2, 10, gold)
				block(j * 4, -4, 3, 2, edge)
			elseif style == 5 then
				block(j * 3, -8, 2, 2, "FF465E")
				block(j * 3, -15, 2, 2, white)
			elseif style == 6 then
				for n = 0, 4 do
					block(j * (5 + n * 2), -3 + n % 3, 3, 3, edge)
				end
			elseif style == 7 then
				block(j * 6, -15, 2, 9, edge)
				block(j * 4, -11, 3, 1, gold)
			elseif style == 8 then
				block(j * 2, -16, 7, 2, ink)
				block(j * 2, -7, 2, 2, gold)
			elseif style == 9 then
				for n = 0, 3 do
					block(j * (5 + n), -7 + n, 2, 3, if n % 2 == 0 then gold else "FF5426")
				end
			else
				for n = 0, 5 do
					block(j * (11 + n), -12 - n, 2, 9 - n, if n % 2 == 0 then "7842B4" else "CC79FF")
				end
			end
		end
		block(-1, -14, 3, 3, edge)
		block(0, -13, 1, 1, white)
	end
	if i == 9 then box(x + 3 * s, y - 7 * s, 6 * s, 7 * s, "498AC5") end
end
return A
