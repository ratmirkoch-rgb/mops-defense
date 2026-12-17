-- Palette-indexed sprites are embedded in the place. No HTTP or asset IDs.
local source = if game then require(script.Parent:WaitForChild("Sprites")) else require("./Sprites")
local extras = if game then require(script.Parent:WaitForChild("Icons")) else require("./Icons")
for k, d in pairs(extras) do
	source[k] = d
end
local scenery = if game then require(script.Parent:WaitForChild("Landmarks")) else require("./Landmarks")
for k, d in pairs(scenery) do
	source[k] = d
end
local B = if game
	then require(game:GetService("ReplicatedStorage"):WaitForChild("Pug"):WaitForChild("Book"))
	else require("../shared/Book")
local P = { library = {} }
local round, min, max = math.round, math.min, math.max
local palette = {}
function P.hex(c)
	if palette[c] then return palette[c] end
	local color = tonumber(c:sub(1, 2), 16)
		+ tonumber(c:sub(3, 4), 16) * 256
		+ tonumber(c:sub(5, 6), 16) * 65536
		+ (tonumber(c:sub(7, 8), 16) or 255) * 16777216
	palette[c] = color
	return color
end
function P.mix(a, b, t)
	local function part(i)
		local x = tonumber(a:sub(i, i + 1), 16)
		return round(x + (tonumber(b:sub(i, i + 1), 16) - x) * t)
	end
	return string.format("%02X%02X%02X", part(1), part(3), part(5))
end
local function decode(key, data, colors)
	local w, h, u, v, pixmap, raw = unpack(data)
	assert(w * h == #raw, key)
	local col, labels = {}, {}
	for i = 1, #pixmap, 8 do
		local index = (i - 1) / 8
		local chr = 33 + index + (if index >= 60 then 1 else 0)
		local rgb = pixmap:sub(i, i + 5)
		local hex = (colors and colors[rgb]) or rgb
		col[chr] = P.hex(hex .. pixmap:sub(i + 6, i + 7))
		labels[chr] = hex
	end
	local pixels = buffer.create(4 * w * h)
	for j = 1, #raw do
		buffer.writeu32(pixels, (j - 1) * 4, col[string.byte(raw, j)])
	end
	local obj = { name = key, w = w, h = h, u = u, v = v, pixels = pixels, labels = labels, raw = raw }
	P.library[key] = obj
	return obj
end
for k, data in pairs(source) do
	decode(k, data)
end
function P.variant(key, base, colors)
	return P.library[key] or decode(key, source[base], colors)
end
for i, d in ipairs(B.pugs) do
	for j, scarf in ipairs(B.scarves) do
		P.variant("dog" .. i .. "s" .. j, "pug", {
			E2A35F = if i == 1 then "E2A35F" else d[4],
			FFDA91 = d[3],
			["99603B"] = P.mix(d[4], "331929", 0.33),
			F83831 = scarf,
			A5222E = P.mix(scarf, "2C1633", 0.5),
		})
	end
end
for i, d in ipairs(B.skins) do
	P.variant("castle" .. i, "fort" .. min(4, i), {
		ACA3A1 = d[2],
		["847889"] = d[3],
		C3B4A1 = P.mix(d[2], "FFEDCF", 0.32),
		["554759"] = P.mix(d[3], "24162B", 0.48),
		E8DCC2 = P.mix(d[2], "FFFAED", 0.64),
		["228AFA"] = d[4],
		["2374BD"] = P.mix(d[4], "141846", 0.25),
	})
end
for i = 1, 20 do
	local j = ({ 1, 2, 3, 4, 5, 6, 3, 4, 9, 10, 2, 8, 5, 6, 7, 8, 11, 4, 9, 12 })[i]
	local a = B.zones[math.ceil(i / 2)]
	local skin = ({
		"8ABD36",
		"4ED88C",
		"F27734",
		"CF6C2B",
		"82DEFF",
		"579CFF",
		"98F4F9",
		"4989DD",
		"FB658A",
		"C665FF",
		"FF4937",
		"BC75FF",
	})[j]
	P.variant(
		"chief" .. i,
		"boss" .. j,
		{
			[skin] = if i % 2 == 0 then P.mix(a[4], "FFE399", 0.18) else skin,
			["543526"] = a[5],
			["293762"] = a[5],
			["3B194C"] = a[5],
		}
	)
end
-- Flatten a sideways final pose in the atlas, so bodies cost only one blit each.
for i = 1, 15 do
	if i == 7 then continue end
	local base = P.library["mob" .. i .. "f0"]
	local dst = buffer.create(base.w * base.h * 4)
	for y = 0, base.h - 1 do
		for x = 0, base.w - 1 do
			local src = 4 * (y * base.w + x)
			local at = 4 * ((base.w - x - 1) * base.h + y)
			for k = 0, 3 do
				buffer.writeu8(dst, at + k, buffer.readu8(base.pixels, src + k) * 0.72)
			end
		end
	end
	local name = "down" .. i
	P.library[name] = { name = name, w = base.h, h = base.w, u = base.h / 2, v = base.w / 2, pixels = dst }
end
function P.atlas()
	local sprites = {}
	for key, img in pairs(P.library) do
		if not key:match("^oak") and not key:match("^boss") and not key:match("^fort") and key ~= "isle" then
			table.insert(sprites, img)
		end
	end
	table.sort(sprites, function(a, b)
		return if a.h == b.h then a.name < b.name else a.h > b.h
	end)
	local w, x, y, h = 1024, 1, 1, 0
	for _, img in ipairs(sprites) do
		if x + img.w >= w then
			x = 1
			y += h + 2
			h = 0
		end
		img.x = x
		img.y = y
		x += img.w + 2
		h = max(h, img.h)
	end
	local height = y + h + 1
	assert(height <= 1024)
	local data = buffer.create(w * height * 4)
	for _, img in ipairs(sprites) do
		for row = 0, img.h - 1 do
			buffer.copy(data, 4 * ((img.y + row) * w + img.x), img.pixels, 4 * row * img.w, img.w * 4)
		end
	end
	return { w = w, h = height, pixels = data }
end
-- The GUI-only renderer uses the very same palettes and sprites. Collapse
-- neighbouring pixels into spans so that a new frame reuses existing nodes.
function P.spans(img)
	if img.spans then return img.spans end
	local flat, prev = {}, {}
	local step = if img.w > 85 then 2 else 1
	for row = 0, img.h - 1, step do
		local nextRow = {}
		local x = 0
		while x < img.w do
			local n = row * img.w + x + 1
			local i = string.byte(img.raw, n)
			local at = x
			repeat
				x += step
			until x >= img.w or string.byte(img.raw, row * img.w + x + 1) ~= i
			if i ~= 33 then
				local a = prev[at]
				if a and a[3] == x - at and a[5] == img.labels[i] then
					a[4] += step
				else
					a = { at, row, x - at, step, img.labels[i], 1 - buffer.readu8(img.pixels, n * 4 - 1) / 255 }
					table.insert(flat, a)
				end
				nextRow[at] = a
			end
		end
		prev = nextRow
	end
	img.spans = flat
	return flat
end
return P
