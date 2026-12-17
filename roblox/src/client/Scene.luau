-- Draw the static world once in pixel space. The camera moves over this
-- texture. Moving actors, flags, water and mill blades are separate sprites.
local P = if game then require(script.Parent:WaitForChild("Pixels")) else require("./Pixels")
local B = if game
	then require(game:GetService("ReplicatedStorage"):WaitForChild("Pug"):WaitForChild("Book"))
	else require("../shared/Book")
local S = {}
local round, floor, min, max, sqrt, sin, cos =
	math.round, math.floor, math.min, math.max, math.sqrt, math.sin, math.cos
local mix = P.mix
local function painter(w, h, seed)
	local data = buffer.create(w * h * 4)
	local function rand(n)
		seed = seed * 16807 % 2147483647
		return floor(n * seed / 2147483647)
	end
	local function rect(x, y, dx, dy, col)
		x = round(x)
		y = round(y)
		local x0, x1 = max(0, x), min(w, x + round(dx))
		local color = if type(col) == "string" then P.hex(col) else col
		for j = max(0, y), min(h, y + round(dy)) - 1 do
			for i = x0, x1 - 1 do
				buffer.writeu32(data, 4 * (i + j * w), color)
			end
		end
	end
	local function oval(x, y, rx, ry, c)
		rx = round(rx)
		ry = max(1, round(ry))
		x = round(x)
		y = round(y)
		for j = -ry, ry do
			local a = round(rx * sqrt(1 - j * j / (ry + 0.18) ^ 2))
			rect(x - a, y + j, 2 * a + 1, 1, c)
		end
	end
	local function stamp(img, x, y, s)
		if type(img) == "string" then img = P.library[img] end
		local u, v = round(x - s * img.u), round(y - s * img.v)
		for j = max(0, -v), min(h - v, round(img.h * s)) - 1 do
			local row = min(img.h - 1, floor(j / s)) * img.w
			for i = max(0, -u), min(w - u, round(img.w * s)) - 1 do
				local color = buffer.readu32(img.pixels, (row + min(img.w - 1, floor(i / s))) * 4)
				if color >= 2147483648 then
					buffer.writeu32(data, ((j + v) * w + i + u) * 4, bit32.bor(color, 0xff000000))
				end
			end
		end
	end
	return { w = w, h = h, pixels = data }, rect, oval, stamp, rand
end
local function scenery(z)
	local a = B.zones[z]
	local trees = {}
	for i = 1, 3 do
		local k = "oak" .. i
		local palette = {}
		if z ~= 1 then
			for _, c in pairs(P.library[k].labels) do
				local green = tonumber(c:sub(3, 4), 16)
				if green > tonumber(c:sub(1, 2), 16) and green > tonumber(c:sub(5, 6), 16) then
					palette[c] = if green < 146
						then mix(a[5], a[4], math.clamp((green - 58) / 99, 0, 0.9))
						else mix(a[4], a[3], math.clamp((green - 146) / 92, 0, 1))
				end
			end
		end
		trees[i] = P.variant("tree" .. z .. "v" .. i, k, palette)
	end
	return trees
end
local function house(r, o, x, y)
	o(x + 3, y, 16, 4, "544639")
	r(x - 11, y - 17, 22, 18, "573437")
	r(x - 9, y - 14, 18, 13, "FFD69A")
	r(x + 5, y - 14, 4, 13, "C88555")
	r(x + 5, y - 27, 4, 10, "774633")
	for j = 0, 10 do
		r(x - 14 + j, y - 15 - j, 29 - j * 2, 1, "632734")
		r(x - 13 + j, y - 15 - j, 26 - j * 2, 1, if j % 3 == 0 then "D7512B" else "F57B35")
		r(x - 11 + j, y - 15 - j, 3, 1, "FFBB59")
	end
	r(x + 5, y - 10, 3, 4, "6C413B")
	r(x + 6, y - 9, 1, 2, "FFE47A")
	r(x - 4, y - 9, 8, 10, "543033")
	r(x - 2, y - 7, 4, 7, "B86735")
	r(x + 1, y - 4, 1, 1, "FFEC9B")
end
local function pool(r, o, x, y)
	for j, c in ipairs({ "846238", "D9B164", "7DCFE5", "2DA5D8", "287AC3" }) do
		o(x, y, 49 - j * 3, 26 - j * 2, c)
		o(x + 24, y + 6, 30 - j * 3, 24 - j * 2, c)
	end
	for i = 1, 22 do
		r(x - 27 + (i * 31) % 58, y + 11 * sin(i * 4), 3 + i % 7, 1, if i % 4 == 0 then "ABF1FA" else "51BBDC")
	end
	for i = -1, 1 do
		o(x + i * 23, y + i * 6, 5, 2, "65972D")
		r(x + i * 23 - 1, y + i * 6 - 2, 3, 2, "FFE7B9")
	end
end
function S.night(path, sector)
	local img, r, o, stamp, R = painter(640, 360, 374)
	r(0, 0, 640, 360, if sector == 2 then "5D8299" elseif sector == 3 then "915F42" else "273A44")
	for j = 1, 1300 do
		r(R(640), R(360), 2 + R(8), 2, if j % 2 == 0 then "44585E" else "1C2937")
	end
	for j, col in ipairs({ "1C2939", "869190", "53596B" }) do
		for d = 0, path[#path].d, 10 do
			local x, y = B.pos(path, d)
			o(x / 3, y / 3, 23 - j * 2, 23 - j * 2, col)
		end
	end
	for d = 0, path[#path].d, 47 do
		local x, y = B.pos(path, d)
		r(x / 3, y / 3, 6, 2, "F2C460")
	end
	for j, pt in ipairs(B.sites[sector or 1]) do
		local x, y = pt[1] / 3, pt[2] / 3
		local w = if j < 4 then 51 else 27
		r(x - w / 2, y - w * 0.62, w, w * 0.7, "182333")
		r(x - w / 2, y - w * 0.62, w, w * 0.32, "57616D")
		for k = 0, 2 do
			r(x - w / 2 + 3 + k * w * 0.31, y - w * 0.22, 4, 4, "F99948")
		end
	end
	return img
end
function S.field(n, path)
	local w, h = 896, 504
	local scale = w / 1920
	local z = B.zone(n)
	local img, r, o, stamp, R = painter(w, h, 745 + n * 317)
	local a = B.zones[z]
	local grass = if z == 1 then "95BE40" else a[2]
	local road = if z == 1 then "F4CB7C" else a[7]
	local dark = mix(grass, a[5], 0.31)
	local edge = mix(road, a[8], 0.75)
	local trees = scenery(z)
	local patches = {}
	for j = 1, 6 do
		patches[j] = mix(grass, if j > 3 then a[3] else a[5], 0.034 * (1 + j % 3))
	end
	r(0, 0, w, h, grass)
	for _ = 1, 3150 do
		o(R(w), R(h), 4 + R(19), 2 + R(7), patches[1 + R(6)])
	end
	local meadow = { mix(grass, a[5], 0.2), mix(grass, a[3], 0.5), dark, mix(grass, a[3], 0.84) }
	local function tuft(x, y)
		local c = meadow[1 + R(4)]
		r(x, y, 3, 1, c)
		r(x - 1, y - 1, 1, 1, c)
		r(x + 1, y - 2, 1, 2, c)
		r(x + 3, y - 1, 1, 1, c)
	end
	for _ = 1, 4900 do
		tuft(R(w), R(h))
	end
	local dist = buffer.create(w * h)
	buffer.fill(dist, 0, 255)
	for j = 2, #path do
		local p, q = path[j - 1], path[j]
		local m = math.ceil((q.d - p.d) * scale / 2.5)
		for t = 1, m do
			local x = (p.x + (q.x - p.x) * t / m) * scale
			local y = (p.y + (q.y - p.y) * t / m) * scale
			for v = max(0, round(y) - 23), min(h - 1, round(y) + 23) do
				local dy = (y - v) ^ 2
				for u = max(0, round(x) - 23), min(w - 1, round(x) + 23) do
					local i = v * w + u
					local d = floor(sqrt((u - x) ^ 2 + dy) * 6)
					if d < buffer.readu8(dist, i) then buffer.writeu8(dist, i, d) end
				end
			end
		end
	end
	local pathColors = {
		mix(grass, a[5], 0.14),
		mix(grass, a[5], 0.47),
		edge,
		mix(road, a[8], 0.37),
		mix(road, a[8], 0.14),
		road,
	}
	for y = 0, h - 1 do
		for x = 0, w - 1 do
			local i = y * w + x
			local d = buffer.readu8(dist, i)
			if d < 146 then
				local t = d / 6 + sin(x * 0.32 + y * 0.14) * 0.68 + R(15) * 0.12 + sin(x * 0.07 - y * 0.21)
				local b = if t < 16
					then 6
					elseif t < 17 then 5
					elseif t < 18.4 then 4
					elseif t < 19.4 then 3
					elseif t < 20.4 then 2
					else 1
				if t < 22 then buffer.writeu32(img.pixels, i * 4, P.hex(pathColors[b])) end
			end
		end
	end
	local stones = { mix(road, edge, 0.25), mix(road, "FFFEDF", 0.36), mix(road, edge, 0.14) }
	for i = 1, 7800 do
		local x, y = R(w), R(h)
		local d = buffer.readu8(dist, y * w + x)
		if d < 98 then
			local length = 1 + R(4)
			if R(12) == 1 then r(x, y + 1, length, 1, edge) end
			r(x, y, length, 1, stones[R(3) + 1])
		elseif d < 135 then
			tuft(x, y)
		elseif i < 480 and d > 167 then
			local k = ({ "FFFBE3", "FFDC46", "FF854F", "FEABCB" })[1 + R(4)]
			for _ = 1, 2 + R(4) do
				local u, v = x + R(11), y + R(6)
				r(u, v, 1, 3, dark)
				r(u - 1, v, 3, 1, k)
				r(u, v - 1, 1, 2, k)
				r(u, v, 1, 1, "F19A27")
			end
		elseif i < 610 and d > 170 then
			o(x, y, 6, 2, dark)
			o(x, y - 2, 4, 3, "555753")
			o(x, y - 3, 3, 2, "8E9584")
			r(x - 2, y - 5, 4, 1, "E2DABE")
		end
	end
	local function clear(x, y, rad)
		if x > 716 and y > 134 and y < 355 then return false end
		for j = 1, #path do
			local p = path[j]
			if (p.x * scale - x) ^ 2 + (p.y * scale - y) ^ 2 < rad * rad then return false end
		end
		return true
	end
	local objects = {}
	local function add(kind, x, y, s)
		table.insert(objects, { kind, x, y, s })
	end
	local function tree(x, y)
		add(if z == 3 or z == 7 then "pine" else trees[1 + R(3)], x, y, 0.79 + R(48) / 100)
	end
	local mill
	local landmarks = {}
	for _, k in ipairs({
		"mill",
		"pond",
		"village",
		"village",
		"grove",
		"grove",
		"grove",
		"grove",
		"grove",
		"fence",
		"fence",
		"fence",
		"fence",
		"fence",
	}) do
		for _ = 1, 100 do
			local x, y = 66 + R(738), 102 + R(if k == "mill" then 240 else 307)
			local ok = clear(x, y, if k == "fence" then 43 else 74)
			for _, v in ipairs(landmarks) do
				if (x - v[1]) ^ 2 + (y - v[2]) ^ 2 < 84 ^ 2 then ok = false end
			end
			if ok then
				table.insert(landmarks, { x, y })
				if k == "mill" then
					add("mill", x, y + 12, 0.94)
					mill = { x, y - 12 }
					add("house", x - 32, y + 15, 1)
				elseif k == "pond" then
					pool(r, o, x, y)
					tree(x - 40, y - 12)
				elseif k == "village" then
					add("house", x - 17, y, 1)
					add("house", x + 14, y + 14, 1)
					tree(x + 28, y - 7)
				elseif k == "grove" then
					for _ = 1, 4 + R(4) do
						tree(x + R(60) - 30, y + R(42) - 12)
					end
				else
					add("fence", x, y, 1)
				end
				break
			end
		end
	end
	for i = 0, 3 do
		for x = -10, 920, 24 do
			local u = x + R(13)
			local ty = 18 + i * 21 + R(12) + 12 * sin(x * 0.037)
			local by = 444 + i * 23 + R(13) + 11 * sin(x * 0.035)
			if clear(u, ty - 14, 48) then tree(u, ty) end
			if clear(u, by - 22, 52) then tree(u, by) end
		end
	end
	for i = 0, 2 do
		for y = 55, 473, 22 do
			local v = y + R(10)
			if clear(i * 17, v - 17, 52) then tree(i * 17 + R(10) - 9, v) end
			if (v < 180 or v > 344 or i == 0) and clear(w - i * 15, v, 41) then tree(w - i * 15 - R(10), v) end
		end
	end
	-- Protect buildings while the detailed landscape loads. Checking trunk
	-- points alone would leave the roof or a nearby fence inside a canopy.
	local footprints = {}
	for _, o in ipairs(objects) do
		local k, x, y = o[1], o[2], o[3]
		if k == "mill" then
			table.insert(footprints, { x - 25, y - 50, x + 25, y + 6 })
		elseif k == "house" then
			table.insert(footprints, { x - 16, y - 30, x + 16, y + 5 })
		elseif k == "fence" then
			table.insert(footprints, { x - 22, y - 14, x + 26, y + 4 })
		end
	end
	local function hitsBuilding(x, y, s)
		for _, box in ipairs(footprints) do
			if x + 28 * s >= box[1] and x - 28 * s <= box[3] and y + 5 * s >= box[2] and y - 52 * s <= box[4] then
				return true
			end
		end
		return false
	end
	table.sort(objects, function(k, l)
		return k[3] < l[3]
	end)
	for _, obj in ipairs(objects) do
		local k, x, y, s = unpack(obj)
		if k == "house" then
			house(r, o, x, y)
		elseif k == "fence" then
			r(x - 21, y - 9, 46, 6, "4F3232")
			r(x - 21, y - 8, 46, 3, "CD8145")
			for j = -18, 19, 12 do
				r(x + j, y - 13, 5, 15, "472D2A")
				r(x + j + 1, y - 12, 3, 12, "BA6637")
				r(x + j, y - 13, 5, 2, "FFD388")
			end
		else
			if k ~= "mill" and hitsBuilding(x, y, s) then continue end
			o(x + 5, y, 20 * s, 6 * s, dark)
			o(x + 2, y - 1, 13 * s, 4 * s, a[5])
			stamp(k, x, y, s)
		end
	end
	img.mill = mill
	return img
end
function S.region(z)
	local a = B.zones[z]
	local colors = {
		["457236"] = a[5],
		["85BC38"] = a[2],
		ACCF46 = mix(a[2], a[3], 0.42),
		D5EA62 = mix(a[2], a[3], 0.78),
		FFEC76 = "FFE69D",
	}
	for i, c in ipairs({ "482A38", "714339", "995436", "C37A47", "E29F55" }) do
		colors[c] = mix(
			if i <= 3 then "261A37" else a[8],
			if i <= 3 then a[8] else "FFEDAE",
			if i <= 3 then i * 0.29 else (i - 3) * 0.29
		)
	end
	return P.variant("region" .. z, "isle", if z == 1 then {} else colors)
end
function S.map(z, points)
	local img, r, o, stamp, R = painter(720, 405, 711 + z * 3)
	local a = B.zones[z]
	local sky = mix(a[6], "073F98", 0.5)
	for j = 0, 404 do
		local c = if j < 178
			then mix(sky, mix(a[6], "9AFFFF", 0.43), j / 178)
			elseif j < 300 then mix(mix(a[6], "9AFFFF", 0.43), "FFF1BF", (j - 178) / 122)
			else mix("FFF1BF", "F4A486", (j - 300) / 105)
		r(0, j, 720, 1, c)
	end
	o(343, 92, 36, 36, mix("FFE2B1", a[6], 0.58))
	o(343, 92, 29, 29, "FBE7A7")
	o(343, 92, 24, 24, "FFF8D3")
	for j = 1, 24 do
		local x = R(825) - 88
		local y = if j < 11 then 332 + R(70) else 48 + R(245)
		for i = 1, 6 do
			local w = 11 + R(16)
			o(x + i * 15, y - w * 0.36, w + 4, w * 0.6, "C5E5F5")
			o(x + i * 15, y - w * 0.54, w, w * 0.6, "FFFCE8")
		end
		r(x + 9, y + 5, 80, 2, "FFFFFF")
	end
	local island = S.region(z)
	stamp(island, 176, 183, 1)
	stamp(island, 542, 165, 1)
	for j = 1, #points - 1 do
		local u, v = unpack(points[j])
		local x, y = unpack(points[j + 1])
		u *= 0.5625
		v *= 0.5625
		x *= 0.5625
		y *= 0.5625
		if j == 5 then
			for i = 0, 165 do
				local t = i / 165
				local xx = u + (x - u) * t
				local yy = v + (y - v) * t + sin(t * 3.142) * 21
				r(xx, yy - 6, 2, 15, "442238")
				r(xx, yy - 5, 2, 11, if i % 5 == 0 then "62302C" elseif i % 5 <= 2 then "FFD083" else "AC5B38")
				r(xx, yy - 13, 2, 2, "54283D")
				r(xx, yy - 1, 2, 2, "54283D")
				if i % 15 == 0 then
					r(xx, yy - 15, 3, 24, "502431")
					r(xx + 1, yy - 14, 1, 21, "E39052")
				end
			end
		else
			for m, c in ipairs({ "99512F", "E6A253", "FFDF83" }) do
				for i = 0, 100 do
					local t = i / 100
					o(
						u + (x - u) * t + sin(t * 3.14) * 6,
						v + (y - v) * (0.5 - 0.5 * cos(t * 3.14)),
						10 - m,
						8 - m,
						c
					)
				end
			end
		end
	end
	local trees = scenery(z)
	for j, d in ipairs({
		{ 39, 180 },
		{ 83, 143 },
		{ 118, 136 },
		{ 116, 247 },
		{ 224, 245 },
		{ 263, 217 },
		{ 278, 210 },
		{ 432, 148 },
		{ 471, 202 },
		{ 505, 125 },
		{ 541, 211 },
		{ 551, 99 },
		{ 604, 214 },
		{ 659, 165 },
		{ 676, 171 },
	}) do
		local x, y = unpack(d)
		o(x + 3, y, 12, 4, a[5])
		stamp(if z == 3 or z == 7 then "pine" else trees[j % 3 + 1], x, y, 0.5 + R(24) * 0.01)
	end
	stamp("mill", 203, 153, 0.9)
	img.mill = { 203, 131 }
	stamp("keep", 636, 137, 0.83)
	return img
end
return S
