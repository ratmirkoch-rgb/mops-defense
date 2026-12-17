local B = if game
	then require(game:GetService("ReplicatedStorage"):WaitForChild("Pug"):WaitForChild("Book"))
	else require("../shared/Book")
local A = if game then require(script.Parent:WaitForChild("Art")) else require("./Art")
local Scene = if game then require(script.Parent:WaitForChild("Scene")) else require("./Scene")
local Camera = if game then require(script.Parent:WaitForChild("Viewport")) else require("./Viewport")
local V = {}
local viewport
local standard = Camera.measure(1280, 720, 0, 0, 0, 0)
local r_fill
local function fill(col, alpha)
	r_fill(viewport.left - 1, viewport.top - 1, viewport.width + 2, viewport.height + 2, col, alpha)
end
local floor, max, min, cos, sin = math.floor, math.max, math.min, math.cos, math.sin
local ink, white, gold = "211A31", "FFF4D1", "FFDA5B"
local r, t, g, p, b, box, panel, time
local baseText
local factor, dx, dy = 1, 0, 0
-- Position full HUD rows in the device safe area, retaining square artwork.
local function row(where)
	if where == nil then
		factor, dx, dy = 1, 0, 0
		r, t = r_fill, baseText
		A.bind(r, g.image, time)
		return
	end
	factor = viewport.hud
	dx = 640 * (1 - factor)
	dy = if where == "top" then -viewport.padY else 720 * (1 - factor) + viewport.padY
	r = function(x, y, w, h, ...)
		r_fill(x * factor + dx, y * factor + dy, w * factor, h * factor, ...)
	end
	t = function(x, y, w, h, name, size, col)
		baseText(x * factor + dx, y * factor + dy, w * factor, h * factor, name, math.round(size * factor), col)
	end
	A.bind(
		r,
		if g.image
			then function(img, x, y, w, h)
				g.image(img, x * factor + dx, y * factor + dy, w * factor, h * factor)
			end
			else nil,
		time
	)
end
local words = if game then require(script.Parent:WaitForChild("English")) else require("./English")
local ru = B
local function translateBook(src)
	local result = {}
	for k, value in pairs(src) do
		if type(value) == "table" then
			result[k] = translateBook(value)
		elseif type(value) == "string" then
			result[k] = words[value] or value
		else
			result[k] = value
		end
	end
	return result
end
local en = translateBook(ru)
local function tr(s)
	if not g.en then return s end
	if words[s] then return words[s] end
	local n = s:match("^Сначала пройди уровень (%d+)$")
	if n then return words["Сначала пройди уровень "] .. n end
	local dog = s:match("^(.+) на страже!$")
	if dog then return (words[dog] or dog) .. words[" на страже!"] end
	return s
end
local function hit(x, y, w, h, cmd, a, d)
	x, y, w, h = x * factor + dx, y * factor + dy, w * factor, h * factor
	table.insert(g.buttons, { x = x, y = y, w = w, h = h, cmd = cmd, a = a, d = d })
end
local function button(x, y, w, h, name, k, cmd, a, d, size)
	panel(x, y, w, h, k)
	if cmd then hit(x, y, w, h, cmd, a, d) end
	t(x, y - 2, w, h, name, size or 22, white)
end
local function header(name)
	panel(25, 16, 352, 62)
	if g.screen == "map" then
		A.dog(65, 46, 2.8, p.dog, p.hat, p.scarf)
		t(110, 17, 244, 56, tr("МОПС НА СТРАЖЕ"), 24, gold)
	else
		button(35, 24, 95, 40, tr("‹ Карта"), 3, "back", nil, nil, 17)
		t(144, 18, 222, 54, name, 23, gold)
	end
	panel(818, 16, 185, 58)
	A.star(852, 43, 3, true)
	local stars = 0
	for _, v in ipairs(p.stars) do
		stars += v
	end
	t(877, 17, 117, 50, stars .. "/300", 23)
	panel(1015, 16, 165, 58)
	A.coin(1047, 44, 3)
	t(1074, 17, 96, 50, p.gold, 23, gold)
	button(1192, 16, 62, 58, "?", 3, "help")
end
local function backdrop(z)
	local a = B.zones[z]
	fill(a[6])
	for j = 1, 9 do
		r(viewport.left, 160 + j * 58, viewport.width, 59, "FFDEB8", 0.96 - j * 0.061)
	end
	A.oval(386, 130, 60, 60, "FFF5BA", 13)
	for i = 1, 16 do
		local x = (129 * i + time * (6 + i % 4)) % 1550 - 135
		local y = 103 + (i * 179) % 480
		for j = 1, 4 do
			A.oval(x + j * 29, y - 7 * (j % 3), 39, 19 + 6 * (j % 3), "FFF6E6", 5)
		end
	end
end
local function island(x, y, z)
	local rock = Scene.region(z)
	A.draw(rock.name, x, y, 1.78)
	for _, d in ipairs({ { -206, 6 }, { -175, -32 }, { 65, 109 }, { 164, 46 }, { 34, -87 } }) do
		A.tree(x + d[1], y + d[2], 2.18, z)
	end
	for j = 0, 7 do
		r(x + 10 + j * 4, y + 126, 4, 80 + sin(j + time * 3) * 6, if j % 3 == 0 then "C3FAFF" else "38AFFF")
		r(x + 10 + j * 4, y + 126 + (time * 43 + j * 6) % 72, 4, 6, "F1FFFF")
	end
end
local geography = if game then require(script.Parent:WaitForChild("AtlasIndex")) else require("./AtlasIndex")
local lowPoints = {}
for z = 1, 10 do
	local pts = {}
	for i, pt in ipairs(geography["region" .. z].points) do
		pts[i] = { pt[1] / 0.5625, pt[2] / 0.5625 }
	end
	lowPoints[z] = pts
end
local function mill(bg, x, y, s)
	if bg.mill then
		A.draw("rotor" .. (math.floor(time * 11) % 12), x + bg.mill[1] * s, y + bg.mill[2] * s, 0.95 * s)
	end
end
local function skyImage(bg)
	local xscale = math.max(
		1280 / 720 * math.min(viewport.hud, 1.23),
		(640 - viewport.left) * 2 / 1024,
		(viewport.width + viewport.left - 640) * 2 / 1024
	)
	local yscale =
		math.max(720 / 405, (360 - viewport.top) * 2 / 577, (viewport.height + viewport.top - 360) * 2 / 577)
	if bg.points then
		g.image(bg, 640 - 512 * xscale, 360 - 288.5 * yscale, 1024 * xscale, 577 * yscale)
	else
		fill(B.zones[g.region][6])
		g.image(bg, 0, 0, 1280, 720)
	end
	return function(pt)
		return 640 + (pt[1] - 360) * xscale, 360 + (pt[2] - 202.5) * yscale
	end
end
local function map()
	local z = g.region
	local points = lowPoints[z]
	local bg = g.scene and g.scene("region" .. z, function()
		return Scene.map(z, points)
	end)
	local anchors = points
	A.bind(r, g.image, time)
	if bg then
		local project = skyImage(bg)
		if bg.points then
			anchors = {}
			for i, pt in ipairs(bg.points) do
				anchors[i] = { project(pt) }
			end
			for _, pt in ipairs(bg.mills) do
				local x, y = project(pt)
				A.draw("rotor" .. (floor(time * 11) % 12), x, y, 1.7)
			end
			local ax, ay = project({ 363 + sin(time * 0.39) * 12, 125 + cos(time) * 4 })
			A.draw("balloon", ax, ay, 1.42)
			for i = 1, 36 do
				local x = (i * 173 + sin(time + i) * 13) % 1280
				local y = (i * 131 + cos(time * 0.72 + i) * 12) % 720
				local v = sin(i * 3 + time * 2)
				if v > 0.45 then r(x, y, 3, 3, white, 1 - v) end
				if v > 0.95 then
					r(x - 3, y + 1, 9, 1, white)
					r(x + 1, y - 3, 1, 9, white)
				end
			end
		else
			mill(bg, 0, 0, 1280 / bg.w)
		end
		for i = 1, 10 do
			local x = ((i * 193 + time * 17) % 1360) - 40
			local y = 98 + i % 3 * 9 + sin(time + i) * 6
			for j = -1, 1, 2 do
				for k = 0, 3 do
					r(x + j * k * 2, y + k * sin(4 * time + i) * 1.5, 3, 2, "264C71")
				end
			end
		end
		for i = 1, 2 do
			local u, v = if i == 1 then 236 else 1027, if i == 1 then 440 else 406
			if bg.falls then
				u, v = project(bg.falls[i])
			end
			for j = 0, 13 do
				r(
					u + 2 * j,
					v,
					2,
					88 + sin(j + time * 4) * 5,
					({ "257CDC", "5AE1FF", "D9FFFE", "46CFFA" })[j % 4 + 1]
				)
				r(u + 2 * j, v + (j * 12 + time * 86) % 75, 2, 9, white)
			end
			for j = 1, 5 do
				A.oval(u + 12 + j * 8 - 24, v + 87 + sin(j + time * 3) * 3, 14, 6, "C3F6FF", 4)
			end
			A.oval(u + 14, v, 15, 4, "9EEDFF", 5)
		end
	else
		backdrop(z)
		island(316, 326, z)
		island(961, 294, z)
		A.draw("keep", 1130, 239, 1.36)
		A.draw("mill", 361, 272, 1.55)
		A.draw("rotor" .. (math.floor(time * 11) % 12), 361, 233, 1.55)
		for i = 0, 23 do
			local v = 309 + i * 2 + sin(i / 23 * math.pi) * 35
			local x = 511 + i * 11
			r(x, v, 13, 30, ink)
			r(x + 1, v, 10, 27, "CA783B")
			r(x + 3, v, 3, 27, "FFD380")
			if i % 4 == 0 then r(x, v - 7, 6, 40, ink) end
		end
		for j = 1, 9 do
			local x, y = unpack(points[j])
			local ex, ey = unpack(points[j + 1])
			if j == 5 then
				ex = 526
				ey = 321
				A.line(753, 366, points[6][1], points[6][2], 22, "F7CC78")
			end
			A.line(x, y, ex, ey, 26, "BD793C")
			A.line(x, y, ex, ey, 19, "FFDC88")
		end
	end
	for i, d in ipairs(anchors) do
		local x, y = unpack(d)
		local n = (z - 1) * 10 + i
		local active = g.sel == n
		local unlocked = n <= p.level
		if active then
			A.oval(x, y, 45, 35, "FFF695")
			A.dog(x, y - 63 + sin(time * 3) * 3, 3.6, p.dog, p.hat, p.scarf)
		end
		A.oval(x + 4, y + 9, 38, 27, "4F3643")
		A.oval(x, y + 4, 36, 28, ink)
		A.oval(x, y, 34, 25, if i % 5 == 0 then "FFE060" else "A9C7DA")
		A.oval(x, y - 2, 30, 22, if unlocked then "E24A3F" elseif i % 5 == 0 then "8C3568" else "445475")
		r(x - 13, y - 21, 25, 2, if unlocked then "FFB058" else "637E9F")
		t(x - 28, y - 23, 56, 41, n, 24)
		if not unlocked then A.draw("lock", x + 27, y + 15, 1.46) end
		if i % 5 == 0 then
			box(x + 20, y - 40, 42, 22, "9E2E4B")
			t(x + 20, y - 42, 42, 26, tr("БОСС"), 12, gold)
		end
		if p.stars[n] then
			for j = 1, 3 do
				A.star(x - 37 + j * 18, y + 30, 1.8, p.stars[n] >= j)
			end
		end
		hit(x - 41, y - 31, 82, 69, "select", n)
	end
	row("top")
	header("")
	panel(405, 16, 390, 62)
	t(450, 15, 300, 59, z .. " / 10   " .. B.zones[z][1], 22)
	button(410, 24, 46, 42, "‹", 3, "region", -1)
	button(742, 24, 46, 42, "›", 3, "region", 1)
	row("bottom")
	for i = 1, 10 do
		local x = 384 + (i - 1) * 52
		button(
			x,
			546,
			47,
			47,
			i,
			if z == i then 4 elseif B.zone(p.level) >= i then 3 else 1,
			"region",
			i - z,
			nil,
			17
		)
	end
	panel(992, 534, 250, 62, 6)
	A.draw("dead1f0", 1032, 587, 1.9)
	t(1063, 534, 160, 58, tr("ЗОМБИ"), 25, "B9FF75")
	hit(992, 534, 250, 62, "hq")
	panel(21, 608, 1238, 93)
	for j, v in ipairs({ tr("Магазин"), tr("Колода"), tr("Мопсы"), tr("Башня") }) do
		local x = 33 + (j - 1) * 144
		panel(x, 623, 138, 63, ({ 4, 3, 5, 1 })[j])
		hit(x, 623, 138, 63, "tab", j)
		if j == 3 then
			A.draw("dog" .. p.dog .. "s" .. p.scarf, x + 25, 653, 1.63)
		else
			A.draw(({ "shopIcon", "deckIcon", "", "keepIcon" })[j], x + 26, 654, 1.8)
		end
		t(x + 48, 623, 81, 59, v, 17)
	end
	local n = g.sel
	t(608, 617, 342, 31, tr("Уровень ") .. n .. "  ·  " .. B.zones[z][1], 20, gold)
	t(
		600,
		654,
		354,
		27,
		if B.isBoss(n)
			then tr("Босс · ") .. B.boss[n / 5][1]
			else tr("3 волны   •   +") .. floor(B.reward(n) * (p.stars[n] and 0.22 or 1)) .. tr(
				" золота"
			),
		18
	)
	button(
		973,
		624,
		270,
		58,
		if n <= p.level then tr("В БОЙ   ›") else tr("Закрыто"),
		if n <= p.level then 2 else 1,
		"start",
		n
	)
end
local function defenseSprite(i, rank)
	local id = b.kits[i]
	local sprite = if id > 0 then "kit" .. id else "gun" .. i
	return sprite .. "r" .. rank
end
local function battleCards()
	if not b or not b.zombie then return B.cards end
	if not g.nightCards or g.nightBook ~= B or g.nightKits ~= b.kits then
		g.nightCards = table.clone(B.zCards)
		g.nightBook, g.nightKits = B, b.kits
		for slot, id in ipairs(b.kits) do
			local kit = B.kits[id]
			if not kit then continue end
			local card = table.clone(B.zCards[slot])
			card[1], card[9] = kit.name, kit.desc
			card[4] = kit.range or card[4]
			g.nightCards[slot] = card
		end
	end
	return g.nightCards
end
local function card(x, y, i, w, h, selected, cmd, num)
	local a = battleCards()[i]
	local col = B.colors[a[2]]
	panel(x, y, w, h, if selected then 4 else 1)
	box(x + 7, y + 8, w - 14, h - 21, if selected then "613C26" else "34263A")
	if h > 100 then
		A.oval(x + w / 2, y + 65, 37, 26, "24182B", 9)
	else
		A.oval(x + 34, y + 39, 24, 24, "211725", 9)
	end
	r(x + 9, y + 9, w - 18, 4, col)
	if h > 100 then
		t(x + 4, y + 15, w - 8, 24, a[1], 19, white)
		A.weapon(i, x + w / 2, y + 67, 5.2)
		t(x + 4, y + 93, w - 8, 21, B.ranks[a[2]], 15, col)
		local caption = if table.find(p.deck, i)
			then tr("В колоде")
			elseif table.find(p.cards, i) then tr("Куплено")
			elseif p.level < B.requirement(i) then tr("Ур. ") .. B.requirement(i)
			else B.price(i) .. tr(" зол.")
		t(x + 4, y + h - 39, w - 8, 26, caption, 16, gold)
	else
		if b and b.zombie then
			A.draw(defenseSprite(i, 1), x + 33, y + 55, 1.25)
		else
			A.weapon(i, x + 34, y + 39, 4.4)
		end
		t(x + 54, y + 15, w - 62, 24, a[1], if b and b.zombie then 16 else 18)
		t(x + 54, y + 38, w - 62, 23, (num or "") .. "   •   " .. a[3], 16, col)
	end
	hit(x, y, w, h, cmd, i, num)
end
local function shop()
	local deck = g.screen == 2
	header(if deck then tr("Колода") else tr("Магазин"))
	if deck then
		for j = 1, 4 do
			card(134 + (j - 1) * 257, 92, p.deck[j], 244, 80, g.swap ~= nil, "slot", j)
		end
	else
		button(256, 98, 370, 53, tr("Карты обороны"), if g.fort then 1 else 3, "section", false)
		button(645, 98, 370, 53, tr("Защита ворот"), if g.fort then 3 else 1, "section", true)
	end
	local fort = g.fort and not deck
	local n = if fort then 4 else 5
	for k = 1, n * 2 do
		local i = if fort then k else k + g.page * 10
		local x = 92 + (k - 1) % n * (1100 / n)
		local y = 185 + floor((k - 1) / n) * 164
		if fort then
			local a = B.talents[i]
			panel(x, y, 259, 147, if g.choice == i then 4 else 1)
			t(x + 4, y + 11, 251, 29, a[1], 21)
			A.ally(i, x + 129, y + 99, 5)
			t(
				x + 6,
				y + 107,
				247,
				25,
				if table.find(p.mods, i)
					then tr("Установлено")
					elseif a[2] > p.level then tr("С уровня ") .. a[2]
					else a[3] .. tr(" зол."),
				17,
				gold
			)
			hit(x, y, 259, 147, "choice", i)
		else
			card(x, y, i, 204, 155, g.choice == i, "choice")
		end
	end
	if not fort then
		for i = 1, 3 do
			button(
				420 + (i - 1) * 148,
				520,
				135,
				38,
				((i - 1) * 10 + 1) .. " – " .. i * 10,
				if g.page == i - 1 then 3 else 1,
				"page",
				i - 1,
				nil,
				17
			)
		end
	end
	panel(47, 577, 1186, 120)
	local i = g.choice
	local a = if fort then B.talents[i] else B.cards[i]
	local have = table.find(if fort then p.mods else p.cards, i)
	local price = if fort then a[3] else B.price(i)
	local req = if fort then a[2] else B.requirement(i)
	local equipped = not fort and table.find(p.deck, i)
	t(
		74,
		586,
		736,
		34,
		if fort
			then a[1]
			else a[1]
				.. "   •   "
				.. a[9]
				.. tr("   /   каждый ")
				.. (a[7] - (p.dog == 8 and 1 or 0))
				.. tr("-й удар"),
		23,
		gold
	)
	t(74, 623, 736, 26, if fort then a[4] else B.effects[i], 19)
	t(
		74,
		654,
		736,
		24,
		if fort
			then tr("Постоянное улучшение крепости")
			else tr("Цена в бою  ") .. a[3] .. tr("     Урон  ") .. a[5] .. tr(
				"     Радиус  "
			) .. floor(a[4] * (if p.dog == 7 then 1.1 else 1)),
		17,
		"ADDFFF"
	)
	local label = if g.swap
		then tr("Выбери слот вверху")
		elseif equipped then tr("В колоде")
		elseif have then (if fort then tr("Установлено") else tr("В колоду"))
		elseif p.level < req then tr("Нужен уровень ") .. req
		else tr("Купить за ") .. price
	button(842, 602, 362, 66, label, if equipped or (fort and have) or p.level < req then 1 else 2, "purchase", i)
end
local function pets()
	header(tr("Гардероб"))
	panel(40, 100, 401, 580)
	local i = g.choice
	local dog = B.pugs[i]
	t(60, 118, 361, 44, dog[1], 31, gold)
	A.dog(233, 302 + sin(time * 3) * 4, 11, i, p.hat, p.scarf)
	t(55, 418, 371, 72, dog[6], 18)
	local owned = table.find(p.dogs, i)
	button(
		75,
		533,
		331,
		74,
		if i == p.dog
			then tr("На страже")
			elseif owned then tr("Выбрать")
			else tr("Купить за ") .. dog[2],
		if i == p.dog then 3 else 2,
		"dog",
		i
	)
	t(50, 627, 380, 26, tr("Покупки за игровое золото"), 16, "D0D7FA")
	for j, d in ipairs(B.pugs) do
		local x = 460 + (j - 1) % 4 * 197
		local y = 102 + floor((j - 1) / 4) * 151
		panel(x, y, 181, 136, if i == j then 4 else 1)
		A.dog(x + 87, y + 53, 4, j, 1, p.scarf)
		t(x + 5, y + 93, 171, 26, d[1], 19)
		hit(x, y, 181, 136, "choice", j)
	end
	t(460, 402, 770, 34, tr("ГОЛОВНОЙ УБОР"), 18, gold)
	for j = 1, 7 do
		local x = 463 + (j - 1) * 112
		panel(x, 446, 100, 86, if p.hat == j then 3 else 1)
		A.dog(x + 47, 489, 2.8, i, j, p.scarf)
		hit(x, 446, 100, 86, "hat", j)
	end
	t(460, 545, 770, 34, tr("ЦВЕТ ШАРФА"), 18, gold)
	for j, col in ipairs(B.scarves) do
		local x = 463 + (j - 1) * 112
		panel(x, 587, 100, 68, if p.scarf == j then 4 else 1)
		box(x + 12, 599, 76, 40, col)
		hit(x, 587, 100, 68, "scarf", j)
	end
end
local function castle()
	header(tr("Крепость"))
	local k = g.choice
	panel(42, 100, 455, 575)
	t(55, 125, 430, 35, B.skins[k][1], 28, gold)
	A.fort(271, 437, 3.7, { skin = k, dog = p.dog, hat = p.hat, scarf = p.scarf, mods = {} }, true)
	button(
		78,
		529,
		385,
		65,
		if p.skin == k
			then tr("Выбрано")
			elseif k > p.rank + 1 then tr("Ещё не открыто")
			else tr("Применить облик"),
		if k > p.rank + 1 then 1 else 3,
		"skin",
		k
	)
	t(56, 612, 425, 36, tr("Внешний вид не меняет силу башни"), 17)
	for j, d in ipairs(B.skins) do
		local x = 530 + (j - 1) % 4 * 180
		local y = 100 + floor((j - 1) / 4) * 120
		panel(x, y, 166, 107, if k == j then 4 else 1)
		A.fort(x + 83, y + 66, 0.77, { skin = j, dog = p.dog, hat = 1, scarf = p.scarf, mods = {} }, true)
		t(x + 3, y + 74, 160, 23, (j - 1) .. " · " .. d[1], 15, if j > p.rank + 1 then "C5BACF" else gold)
		hit(x, y, 166, 107, "choice", j)
	end
	panel(530, 468, 705, 207)
	t(
		543,
		484,
		676,
		34,
		tr("Улучшения  ") .. p.rank .. tr(" / 10      •      Здоровье  ") .. (100 + p.rank * 14),
		23,
		gold
	)
	t(
		543,
		522,
		676,
		36,
		if p.rank < 10
			then tr(
				"+14 здоровья    +10 урона    +9 дальности    •    Новый облик"
			)
			else tr("Крепость полностью улучшена"),
		17
	)
	local need = p.rank * 5 + 1
	button(
		598,
		580,
		570,
		58,
		if p.rank == 10
			then tr("Максимум")
			elseif p.level < need then tr("Откроется на уровне ") .. need
			else tr("Улучшить за ") .. B.towerCost(p.rank),
		if p.level >= need and p.rank < 10 then 2 else 1,
		"rank"
	)
end
local function field()
	local z = B.zone(b.n)
	local a = B.zones[z]
	local s = g.zoom
	local sx, sy = s * viewport.width / 1280, s * viewport.fieldH / 720
	local left, top = viewport.left, viewport.top
	local right, bottom = left + viewport.width, top + viewport.height
	local function xy(x, y)
		return left + (x - g.x) * sx, viewport.fieldY + (y - g.y) * sy
	end
	local function terrain()
		if b.zombie then
			fill("293C45")
			for k, q in ipairs(g.path) do
				local x, y = xy(q.x, q.y)
				A.oval(x, y, 60 * s, 60 * s, "565B6C", 9)
			end
			for k = 1, #g.path, 3 do
				local q = g.path[k]
				local x, y = xy(q.x, q.y)
				r(x, y, 11 * s, 7 * s, "D5AD72")
			end
			return
		end
		fill(a[2])
		for j = 1, 120 do
			local u, v = xy(j * 941 % 1920, j * j * 171 % 1080)
			A.oval(u, v, (j % 4 + 3) * s * 7, 13 * s, if j % 3 == 0 then a[5] else a[3], 4, 0.88)
		end
		for j = 1, 360 do
			local u = (j * 131 + z * 257) % 1920
			local v = (j * j * 111 + 17 * b.n + j * 39) % 1080
			local x, y = xy(u, v)
			if x > left - 35 and y > top and x < right and y < bottom then
				r(x, y, 11 * s, 3 * s, a[3])
				r(x + 6 * s, y - 5 * s, 2 * s, 6 * s, a[3])
				if j % 5 == 0 then r(x, y - 6 * s, 5 * s, 5 * s, white) end
			end
		end
		local function openSpace(x, y, margin)
			for _, q in ipairs(g.path) do
				if (q.x - x) ^ 2 + (q.y - y) ^ 2 < margin ^ 2 then return false end
			end
			return true
		end
		for j = 0, 16 do
			local u = (j * 437 + 121) % 1440 + 105
			local v = 270 + (j * 361) % 514
			if not openSpace(u, v, 91) then continue end
			local x, y = xy(u, v)
			for k = 0, 3 do
				r(x + k * 17 * s, y - 12 * s, 7 * s, 20 * s, "733D34")
				r(x + k * 17 * s, y - 12 * s, 7 * s, 4 * s, "E9B371")
			end
			r(x, y - 7 * s, 56 * s, 6 * s, "B5753D")
		end
		for j = 0, 76 do
			local u, v = (j * 113 + b.n * 197) % 1810, 190 + (j * 79) % 671
			if openSpace(u, v, 95) then
				local x, y = xy(u, v)
				for m = 0, 2 do
					r(x + m * 9 * s, y + m % 2 * 6 * s, 6 * s, 5 * s, if j % 2 == 0 then "FFF7D0" else "FF9B57")
					r(x + (m * 9 + 2) * s, y + (m % 2 * 6 - 2) * s, 2 * s, 8 * s, "FFD957")
				end
			end
		end
		for j = 0, 113 do
			local u = (j * 331 + z * 217) % 1910
			local v = if j % 2 == 0 then 115 + j * 31 % 84 else 995 - j * 19 % 91
			if j > 77 then
				u = 110 + (j * 213 + b.n * 95) % 1432
				v = 254 + j * 77 % 540
				if not openSpace(u, v - 45, 93) then continue end
			end
			local x, y = xy(u, v)
			if x > left - 30 and x < right + 30 and y > top and y < bottom + 90 then
				A.tree(x, y, (j % 3 + 2.5) * s, z)
			end
		end
		for _, w in ipairs({ 84, 72 }) do
			local col = if w == 84 then a[8] else a[7]
			for j = 2, #g.path do
				local last, q = g.path[j - 1], g.path[j]
				local x, y = xy(last.x, last.y)
				local u, v = xy(q.x, q.y)
				if max(x, u) > left - 70 and min(x, u) < right + 70 and max(y, v) > top and min(y, v) < bottom then
					A.line(x, y, u, v, w * s, col)
				end
			end
		end
		for j = 2, #g.path do
			local q = g.path[j]
			local x, y = xy(q.x + sin(j * 77) * 27, q.y + cos(j * 34) * 27)
			r(x, y, 6 * s, 3 * s, if j % 2 == 1 then white else a[8], 0.6)
		end
		for j = 2, #g.path, 3 do
			local q = g.path[j]
			local x, y = xy(q.x + sin(j) * 20, q.y)
			r(x, y, 9 * s, 4 * s, a[8], 0.44)
		end
	end
	local bg = g.scene
		and g.scene(
			if b.zombie then (if b.sector == 1 then "level0" else "night" .. b.sector) else "level" .. b.n,
			function()
				if b.zombie then return Scene.night(g.path, b.sector) end
				return Scene.field(b.n, g.path)
			end
		)
	if bg then
		local ox, oy = xy(0, 0)
		if oy > top then
			g.image(bg, ox, oy - 1080 * sy, 1920 * sx, 1080 * sy, true)
			r(left - 1, top - 1, viewport.width + 2, oy - top + 1, "142F40", 0.38)
		end
		g.image(bg, ox, oy, 1920 * sx, 1080 * sy)
		if bg.mills then
			for _, pt in ipairs(bg.mills) do
				local x, y = xy(pt[1] * 2, pt[2] * 2)
				A.draw("rotor" .. (floor(time * 11) % 12), x, y, pt[3] * s * 2)
			end
			for _, pt in ipairs(bg.water) do
				local x, y = xy(pt[1] * 2, pt[2] * 2)
				for j = 1, 13 do
					r(
						x + sin(j * 7) * 40 * sx,
						y + sin(j * 9) * 30 * sy,
						(7 + sin(j + time * 2) * 4) * s,
						2 * s,
						"CDF9FF",
						0.33
					)
				end
				A.draw("duck", x + (-11 + sin(time * 0.65) * 13) * sx, y + (11 + sin(time * 2) * 3) * sy, 1.65 * s)
			end
			for _, pt in ipairs(bg.smoke) do
				local x, y = xy(pt[1] * 2, pt[2] * 2)
				for j = 0, 2 do
					local f = (time * 0.41 + j / 3) % 1
					A.oval(
						x + (f * 16 + sin(time * 3 + j) * 3) * sx,
						y - f * 31 * sy,
						(3 + f * 5) * s,
						(3 + f * 2) * s,
						"FFF4DC",
						4,
						0.36 + f * 0.56
					)
				end
			end
			for _, pt in ipairs(bg.beacons) do
				local x, y = xy(pt[1] * 2, pt[2] * 2)
				for j = 1, 3 do
					local k = (6 * j + sin(time * 3) * 2) * s
					A.oval(x, y, k, k, "50F7FF", 6, 0.81 + 0.05 * j)
					r(
						x + cos(time + j * 2) * 12 * s,
						y - (time * 14 + j * 6) % 28 * s,
						3 * s,
						3 * s,
						"A5F9FF",
						0.21
					)
				end
			end
		elseif bg.mill then
			local x, y = xy(bg.mill[1] * 1920 / bg.w, bg.mill[2] * 1080 / bg.h)
			A.draw("rotor" .. (floor(time * 11) % 12), x, y, 0.95 * 1920 * s / bg.w)
		end
	elseif g.drawTerrain then
		A.bind(r, g.image, time)
		g.drawTerrain(if b.zombie then -b.sector else b.n, g.x, g.y, s, terrain)
	else
		terrain()
	end
	if not bg and not b.zombie then
		local scale = s * 1.85
		local mx, my = xy(111, if g.path[1].y < 450 then 457 else 332)
		for j, c in ipairs({ "735038", "DABD63", "7BDDEC", "1DA4D9", "257FBD" }) do
			A.oval(mx, my, (88 - j * 8) * s, (53 - j * 5) * s, c, 11)
		end
		for j = 1, 8 do
			r(mx + (sin(j * 7) * 32) * s, my + cos(j) * s * 17, 12 * s, 2 * s, "95E8FF")
		end
		local tx, ty = xy(1521, if g.path[1].y < 450 then 347 else 326)
		A.draw("mill", tx, ty, scale)
		A.draw("rotor" .. (math.floor(time * 11) % 12), tx, ty - 25 * scale, scale)
	end
	for j = 1, 22 do
		local x, y = xy((191 * j + time * 12) % 1920, (73 * j + time * 19) % 1080)
		if b.zombie then
			local rx, ry = xy((j * 193 - time * 85) % 1920, (j * 103 + time * 350) % 1080)
			r(rx, ry, 2 * s, 8 * s, "A3D8FC", 0.63)
			r(rx - 2 * s, ry + 8 * s, 2 * s, 4 * s, "A3D8FC", 0.8)
		else
			r(x, y, 4, 4, if z == 3 then white else gold, 0.24)
		end
	end
	local x, y = xy(1750, 560)
	if x > left - 180 and x < right + 180 then
		if b.zombie then
			local scale = 2.52 * s * math.sqrt(viewport.hud)
			A.draw("checkpoint", x, y, scale)
			if sin(time * 6) > 0 then
				A.oval(x - 25 * scale, y - 60 * scale, 9 * scale, 9 * scale, "FF3524", 7, 0.68)
				r(x - 27 * scale, y - 61 * scale, 5 * scale, 2 * scale, "FFF9B8")
			end
		else
			A.fort(x, y, 3.83 * s * math.sqrt(viewport.hud), p)
		end
		for _, i in ipairs(p.mods) do
			local u = x + ({ -111, -59, 0, 77, -155, -175, 79, -134 })[i] * s
			local v = y + ({ -5, -43, 0, -62, 53, -26, 57, -164 })[i] * s
			if i == 8 then
				v += sin(time * 3) * 9
			end
			if i ~= 3 then A.ally(i, u, v, (if i == 6 or i == 8 then 5.9 else 4.1) * s) end
		end
		box(x - 69 * s, y + 67 * s, 138 * s, 12 * s, ink)
		r(x - 66 * s, y + 70 * s, 132 * s * b.hp / b.maxHP, 6 * s, if b.shield > 0 then "45F9FF" else "91EA56")
		if b.shield > 0 then
			for j = 1, 50 do
				r(
					x + math.cos(j * 0.12566) * 122 * s,
					y - 61 * s + math.sin(j * 0.12566) * 121 * s,
					8 * s,
					8 * s,
					"79DEFF"
				)
			end
		end
	end
	for _, e in ipairs(g.fallen or {}) do
		local u, v = xy(e.x, e.y)
		local f = math.min(1, (time - e.at) * 5)
		if e.kind == "ruins" then
			for j = 1, 9 do
				r(
					u + sin(j * 2) * 22 * s,
					v + cos(j) * 10 * s,
					15 * s,
					10 * s,
					if j % 2 == 0 then "68444D" else "94878B"
				)
			end
		elseif b.zombie then
			A.draw("fallen" .. e.i, u, v, 1.72 * s)
		elseif g.image then
			A.fallen(e.i, e.id, u, v, 2.2 * s, math.ceil(b.n / 5), f)
		end
	end
	local threats = {}
	for _, e in ipairs(b.units) do
		if e[15] and e[15] > 0 then threats[e[15]] = e[16] end
	end
	for j, o in ipairs(b.towers) do
		local u, v = xy(o.x, o.y)
		local d = battleCards()[o.card]
		local c = B.colors[d[2]]
		if u < left - 60 or u > right + 60 or v < top or v > bottom + 90 then continue end
		if g.focus == j then
			local radius = (d[4] + (if b.zombie and o.card > 2 then 0 else (o.rank - 1) * 13))
				* s
				* (if p.dog == 7 then 1.1 else 1)
			for k = 1, 50 do
				r(u + radius * sx / s * cos(k * 0.12566), v + radius * sy / s * sin(k * 0.12566), 6, 5, white)
			end
		end
		if b.zombie then
			A.draw(defenseSprite(o.card, o.rank), u, v, s * 2.08)
		else
			A.draw("base" .. o.rank, u, v, s * 2)
			r(u - 7 * s, v - 28 * s, 15 * s, 21 * s, if o.frozen > 0 then "6DF3FF" else c)
			for k = 1, o.rank do
				r(u - 4 * s, v - (6 + k * 6) * s, 9 * s, 4 * s, ink)
			end
			A.weapon(o.card, u, v - (54 + (if o.cd > d[6] - 0.12 then 5 else 0)) * s, (5.1 + o.rank * 0.55) * s)
		end
		if b.shield > 0 or o.frozen > 0 then box(u - 31 * s, v - 82 * s, 62 * s, 82 * s, "76E9FF", 0.63) end
		if o.hp < o.max or threats[o.id] then
			r(u - 34 * s, v - 97 * s, 68 * s, 10 * s, ink)
			r(
				u - 32 * s,
				v - 95 * s,
				64 * s * o.hp / o.max,
				6 * s,
				if o.hp / o.max > 0.45 then "A5FF72" else "FF6756"
			)
			if threats[o.id] then
				t(u - 34, v - 101 * s - 28, 68, 28, string.format("! %.1f", threats[o.id]), 20, "FF9560")
			end
		end
		if not b.zombie then
			r(u - 28 * s, v + 6 * s, 56 * s, 6 * s, ink)
			r(u - 28 * s, v + 6 * s, 56 * s * o.shots / (d[7] - (p.dog == 8 and 1 or 0)), 6 * s, c)
		end
	end
	if g.build and g.cursorX and g.cursorY and g.cursorY > 75 and g.cursorY < 610 then
		local d = battleCards()[p.deck[g.build]]
		local radius = d[4] * s * (if p.dog == 7 then 1.1 else 1)
		local x, y =
			math.round((g.cursorX - left) / sx + g.x), math.round((g.cursorY - viewport.fieldY) / sy + g.y)
		local px, py = g.cursorX, g.cursorY
		local blocked = B.blocked(b.towers, x, y)
		if b.zombie then
			local reason, ax, ay = B.nightPlot(g.path, b.towers, g.build, x, y, b.sector)
			blocked = reason
			if not blocked then
				px, py = xy(ax, ay)
			end
		end
		local col = if blocked or b.coins < d[3] then "FF535C" else white
		for k = 1, 50 do
			r(px + radius * sx / s * cos(k * 0.12566), py + radius * sy / s * sin(k * 0.12566), 6, 5, col)
		end
		r(px - 21 * s, py - 7 * s, 42 * s, 14 * s, col, 0.24)
		if b.zombie then
			A.draw(defenseSprite(g.build, 1), px, py, 2.08 * s)
		else
			A.weapon(p.deck[g.build], px, py - 37 * s, 5 * s)
		end
	end
	local boss, volley = nil, nil
	local order = table.clone(b.units)
	table.sort(order, function(l, rhs)
		if (l[2] == 7) ~= (rhs[2] == 7) then return l[2] ~= 7 end
		return l[4] < rhs[4]
	end)
	for _, e in ipairs(order) do
		local i = e[2]
		if i == 7 then
			boss = e
		elseif e[14] and e[10] > 0 then
			volley = e[10]
		end
		local old = g.previous and g.previous[e[1]]
		local u, v = xy(e[3], e[4])
		if old then
			local lag = math.clamp(1 - (time - g.received) / 0.115, 0, 1)
			u += (old[3] - e[3]) * lag * sx
			v += (old[4] - e[4]) * lag * sy
		end
		if i ~= 7 then
			u += ((e[1] % 3) - 1) * 11 * s
			v += (e[1] % 2 - 0.5) * 12 * s
		end
		local size = s * math.sqrt(viewport.hud) * (if i == 7 then 7.6 elseif e[14] then 3.7 else 2.5)
		if u < left - 110 or u > right + 110 or v < top or v > bottom + 200 then continue end
		if b.zombie then
			size = s * math.sqrt(viewport.hud) * (if i == 7 then 5.3 elseif i == 14 then 2.45 else 1.94)
			A.draw("dead" .. i .. "f" .. (floor(time * 6 + e[1]) % 2), u, v, size)
		else
			A.enemy(i, u, v + sin(time * 8 + e[1]) * 2, size, math.max(1, math.ceil(b.n / 5)), e[1], e[11])
		end
		local high = v - size * (if b.zombie then 30 elseif i == 2 then 12 elseif i == 5 or i > 6 then 27 else 22)
		if e[15] and e[15] > 0 then
			for _, target in ipairs(b.towers) do
				if target.id ~= e[15] then continue end
				local tx, ty = xy(target.x, target.y)
				local col = if b.shield > 0 then "6EFAFA" elseif i == 14 then "FF9A43" else "EC69FF"
				for k = 0, 9 do
					local f = (k + time * 3 % 1) * 0.1
					r(u + (tx - u) * f, v + (ty - v) * f - 26 * s, 5, 5, col)
				end
			end
		end
		if i ~= 7 then
			r(u - 19 * s, high, 38 * s, 6 * s, ink)
			r(u - 17 * s, high + 1, 34 * s * e[5] / e[6], 4 * s, if e[7] > 0 then "61E6FF" else "92FE6F")
			if e[14] then A.star(u, high - 12, 2, true) end
		end
		if e[8] or e[12] then t(u - 10, high - 25, 20, 25, if e[12] then "!" else "✦", 21, gold) end
		if e[9] then r(u - 9, v - 17, 6, 18, "FF6638") end
		if e[13] then r(u - 16, v, 33, 3, "5DE9FF") end
	end
	for _, a1 in ipairs(g.fx) do
		local k, xx, yy, u, v, col = unpack(a1)
		local x1, y1 = xy(xx, yy)
		local x2, y2 = xy(u, v)
		if k == "shot" or k == "bolt" then
			local phase = math.min(1, (time - g.lastFx) * 6)
			local dx, dy = x2 - x1, y2 - y1
			if k == "shot" then
				for j = 0, 4 do
					local f = math.max(0, phase - j * 0.045)
					r(x1 + dx * f, y1 + dy * f, 7 - j, 7 - j, col)
				end
			else
				for j = 0, 32 do
					r(x1 + dx * j / 32, y1 + dy * j / 32 + sin(j * 8) * 4, 6, 5, col)
				end
			end
		elseif k == "surge" then
			t(x1 - 106, y1 - 49, 212, 32, B.cards[u][9], 21, gold)
		elseif k == "gas" then
			for i = 1, 8 do
				A.oval(x1 - i * 14, y1 + sin(i) * 18, 24, 18, col, 5)
			end
		else
			for i = 1, 10 do
				r(x1 + cos(i * 3) * 21, y1 + sin(i * 3) * 21, 7, 7, col)
			end
		end
	end
	return boss, volley
end
local function battle()
	local boss, volley = field()
	row("top")
	panel(17, 14, 344, 60)
	if b.zombie then
		A.draw("ranger", 52, 69, 1.83)
	else
		A.draw("dog" .. p.dog .. "s" .. p.scarf, 51, 43, 1.92)
	end
	t(76, 17, 143, 30, b.hp .. " / " .. b.maxHP, 19)
	r(79, 51, 136, 9, ink)
	r(
		79,
		51,
		136 * b.hp / b.maxHP,
		9,
		if b.shield > 0 then "66EEFF" elseif b.hp > b.maxHP * 0.35 then "88DF53" else "FE686B"
	)
	A.coin(243, 42, 3)
	t(260, 18, 85, 48, b.coins, 21, gold)
	panel(371, 14, 523, 60)
	if boss then
		local k = b.n / 5
		t(
			380,
			15,
			504,
			33,
			(if b.zombie then tr("Титан") else B.boss[k][1])
				.. "   "
				.. boss[5]
				.. " / "
				.. boss[6]
				.. tr("   •   Фаза ")
				.. boss[11] + 1,
			20
		)
		r(391, 51, 483, 9, ink)
		r(391, 51, 483 * boss[5] / boss[6], 8, "FF594F")
		if boss[7] > 0 then r(391, 51, 483 * boss[7] / boss[6], 8, "70D9FF") end
		if boss[10] > 0 then
			panel(368, 88, 528, 48, if b.shield >= boss[10] then 3 else 6)
			t(
				377,
				89,
				510,
				43,
				(if b.zombie then tr("Рёв") else B.boss[k][2])
					.. "  •  "
					.. string.format("%.1f", boss[10])
					.. " c  •  "
					.. (if b.shield >= boss[10] then tr("Защита!") else tr("Щит [E]")),
				22
			)
		end
	else
		t(
			378,
			14,
			510,
			56,
			if b.zombie
				then b.levelId .. "  " .. B.missions[b.levelId] .. tr("   •   Волна ") .. b.wave .. "/5"
				else tr("Ур. ")
					.. b.n
					.. "   "
					.. B.zones[B.zone(b.n)][1]
					.. tr("   •   Волна ")
					.. b.wave
					.. "/3",
			21,
			gold
		)
	end
	if volley then
		panel(368, 88, 528, 48, if b.shield >= volley then 3 else 6)
		t(
			377,
			89,
			510,
			43,
			tr("Залп капитана  •  ")
				.. string.format("%.1f", volley)
				.. tr(" с  •  ")
				.. (if b.shield >= volley then tr("Защита!") else tr("Щит [E]")),
			22
		)
	end
	button(909, 14, 70, 58, "×" .. b.speed, 3, "speed")
	button(990, 14, 77, 58, "?", 3, "help")
	button(1078, 14, 181, 58, tr("Пауза"), 1, "pause")
	local corner = if not b.zombie and g.zoom > 0.67 and (1750 - g.x) * g.zoom < 1380 then 32 else 1058
	g.miniX = corner
	if g.zoom > 0.67 then
		panel(corner - 10, 89, 209, 117)
		if g.ground then g.image(g.ground, corner * factor + dx, 97 * factor + dy, 188 * factor, 95 * factor) end
		for j = 1, #g.path, 2 do
			local q = g.path[j]
			r(corner + q.x * 0.098, 97 + q.y * 0.088, 5, 5, gold)
		end
		for _, e in ipairs(b.units) do
			r(corner - 1 + e[3] * 0.098, 96 + e[4] * 0.088, 6, 6, "FF4444")
		end
		local x, y = corner + g.x * 0.098, 97 + g.y * 0.088
		local w, h = 125 / g.zoom, 63 / g.zoom
		r(x, y, w, 2, white)
		r(x, y + h, w, 2, white)
		r(x, y, 2, h, white)
		r(x + w, y, 2, h, white)
		hit(corner - 10, 89, 209, 117, "mini")
	end
	local top = if g.zoom > 0.67 then 215 else 90
	button(corner - 8, top, 60, 40, "−", 3, "zoom", -1)
	button(corner + 58, top, 76, 40, tr("Всё"), 1, "resetcam", nil, nil, 16)
	button(corner + 140, top, 60, 40, "+", 3, "zoom", 1)
	row("bottom")
	panel(17, 612, 1244, 93)
	button(
		29,
		624,
		130,
		65,
		if b.gas > 0
			then math.ceil(b.gas) .. tr(" с")
			elseif b.zombie then tr("Налёт [F]")
			else tr("       Пук [F]"),
		if b.gas > 0 then 1 else 2,
		"gas",
		nil,
		nil,
		19
	)
	if not b.zombie and b.gas <= 0 then A.draw("gas", 56, 656, 2.35) end
	for j, i in ipairs(p.deck) do
		card(167 + (j - 1) * 186, 619, i, 181, 79, j == g.build, "pick", j)
	end
	button(
		918,
		625,
		134,
		63,
		if b.shield > 0
			then tr("Защита")
			elseif b.cd > 0 then math.ceil(b.cd) .. tr(" с")
			else tr("Щит [E]"),
		if b.cd > 0 then 1 else 3,
		"guard",
		nil,
		nil,
		19
	)
	button(
		1062,
		625,
		188,
		63,
		if b.running
			then tr("Врагов ") .. b.remaining
			elseif (b.zombie and b.wave == 5) or (b.wave == 3 and B.isBoss(b.n)) then tr(
				"Вызвать босса"
			)
			else tr("Начать волну"),
		if b.running then 1 else 2,
		"launch",
		nil,
		nil,
		19
	)
	row(nil)
	local o = b.towers[g.focus or 0]
	if o then
		local d = battleCards()[o.card]
		local cost = floor(d[3] * o.rank * 0.81)
		local y = if (o.y - g.y) * g.zoom > 410 then 180 else 474
		panel(65, y, 1150, 81)
		t(75, y + 6, 385, 31, d[1] .. "   " .. o.rank .. (if b.zombie then "/3" else "/3  ·  " .. d[9]), 19, gold)
		t(
			75,
			y + 40,
			395,
			28,
			"HP "
				.. math.ceil(o.hp)
				.. "/"
				.. o.max
				.. (
					if b.zombie
						then "  " .. d[9]
						else tr("   Урон ") .. floor(d[5] * (1 + 0.77 * (o.rank - 1))) .. tr(
							"  •  Заряд "
						) .. o.shots .. "/" .. (d[7] - (p.dog == 8 and 1 or 0))
				),
			17
		)
		button(
			472,
			y + 14,
			240,
			49,
			if o.rank < 3 then tr("Улучшить  ") .. cost else tr("Максимум"),
			2,
			"upgrade",
			g.focus,
			o.id,
			19
		)
		local costRepair = math.ceil((o.max - o.hp) * 0.16)
		button(
			722,
			y + 14,
			220,
			49,
			if costRepair > 0 then tr("Ремонт  ") .. costRepair else tr("Исправна"),
			if costRepair > 0 then 3 else 1,
			"repair",
			g.focus,
			o.id,
			19
		)
		button(
			952,
			y + 14,
			245,
			49,
			tr("Продать  +") .. floor(o.paid * 0.65 * o.hp / o.max),
			6,
			"sell",
			g.focus,
			o.id,
			19
		)
	elseif g.build then
		row("bottom")
		panel(360, 545, 560, 48)
		t(
			364,
			547,
			552,
			42,
			if b.zombie
				then (if g.build > 2
					then tr("Ставь на дорогу")
					else tr("Ставь рядом с дорогой"))
				else tr("Выбери место. Повторный выбор — отмена"),
			18
		)
	elseif not b.running and b.wave == 1 and #b.towers == 0 then
		row("bottom")
		panel(104, 536, 754, 58)
		t(
			109,
			536,
			744,
			53,
			if b.zombie
				then tr("Оружие у дороги, преграды на дороге")
				else tr(
					"Выбери карту внизу и поставь защиту вдоль дороги"
				),
			20
		)
	elseif b.chat ~= "" then
		row("bottom")
		panel(753, 537, 489, 58)
		if b.zombie then
			A.draw("ranger", 797, 584, 1.42)
		else
			A.dog(791, 564, 2.4, p.dog, p.hat, p.scarf)
		end
		t(826, 538, 403, 51, tr(b.chat), 17)
	end
end
local function dialog()
	g.buttons = {}
	fill("13152A", 0.25)
	if g.help then
		panel(206, 85, 868, 545)
		t(220, 107, 840, 52, tr("Справочник"), 32, gold)
		local lines = if b and b.zombie
			then B.zHelp
			else {
				tr(
					"100 уровней • 10 регионов • Босс на каждом пятом уровне"
				),
				tr(
					"Покупай карты за золото. На постройки тратятся монеты боя."
				),
				tr(
					"1–4 — выбрать карту. Нажми на свободное место, чтобы построить."
				),
				tr("Нажми на башню для ремонта, улучшения или продажи."),
				tr(
					"F — отпугнуть врагов. E — щит. Включай его перед ударом босса."
				),
				tr("Камера — мышь, колесо, стрелки или WASD. Home — обзор."),
				tr(
					"Пробел — старт или пауза. F11 — полный экран Roblox на ПК."
				),
				tr(
					"Крушила и Искрогрыз ломают башни. Щит блокирует их удар."
				),
			}
		for i, s in ipairs(lines) do
			t(230, 137 + i * 43, 820, 38, s, 19)
		end
		button(270, 536, 224, 60, if g.sound then tr("Звук вкл.") else tr("Звук выкл."), 3, "sound")
		button(514, 536, 185, 60, if g.en then "Русский" else "English", 3, "lang")
		button(720, 536, 285, 60, tr("Понятно"), 2, "close")
	elseif b then
		panel(335, 125, 610, 470)
		t(
			349,
			155,
			583,
			65,
			if b.paused
				then tr("Пауза")
				elseif b.zombie then (if b.over == "won"
					then tr("Блокпост выстоял!")
					else tr("Заражённые прорвались"))
				elseif b.over == "won" then (if b.n == 100
					then tr("Кампания пройдена!")
					else tr("Победа!"))
				else tr("Крепость пала"),
			34,
			gold
		)
		t(
			350,
			218,
			580,
			51,
			if b.zombie
				then tr("Зомби  •  Волна ") .. b.wave .. "/5"
				else B.zones[B.zone(b.n)][1] .. tr("   •   Уровень ") .. b.n,
			22
		)
		if b.over == "won" then
			for j = 1, 3 do
				A.star(541 + j * 50, 295, 4, j <= b.stars)
			end
			t(
				354,
				331,
				570,
				38,
				if b.zombie
					then tr("Жетоны за волны") .. "   +" .. b.earned
					else "+" .. b.reward .. tr(" золота"),
				25,
				gold
			)
			if b.zombie then
				if b.levelId < 18 then
					button(415, 389, 450, 60, tr("Следующий уровень"), 2, "nextNight")
				else
					button(415, 389, 450, 60, tr("Повторить"), 2, "zombie")
				end
			elseif b.n < 100 then
				button(415, 389, 450, 60, tr("Следующий уровень"), 2, "start", b.n + 1)
			end
		else
			if b.paused then button(415, 294, 450, 60, tr("Продолжить"), 2, "pause") end
			button(415, 385, 450, 60, tr("Повторить"), 3, if b.zombie then "zombie" else "start", b.n)
		end
		button(
			415,
			474,
			450,
			60,
			if b.zombie then tr("В штаб зомби") else tr("На карту"),
			1,
			if b.zombie then "leaveHQ" else "map"
		)
	end
end
local function vista(area, x, y, s)
	if g.image then
		A.draw("vista" .. area, x, y, s)
	else
		-- With EditableImage disabled a whole scene of pixel spans would exhaust the UI pool.
		r(x, y, s * 320, s * 180, ({ "283C53", "6792AB", "965244" })[area])
		for j = 0, 5 do
			r(x, y + j * 8 * s, 320 * s, 9 * s, ({ "201C44", "173A55", "8A3845" })[area], j * 0.1)
		end
		A.oval(x + 246 * s, y + 28 * s, 12 * s, 12 * s, "FFDE94")
		for j = 1, 36 do
			local h = 5 + j * 13 % 21
			r(x + (j - 1) * 8.8 * s, y + (54 - h) * s, 10 * s, h * s, "213048")
		end
		local path = B.path(B.sectors[area][2])
		for j, q in ipairs(path) do
			local u, v = B.projectWatch(q.x, q.y)
			local k = (v - 101) * s / 7
			A.oval(x + u * s / 2.25, y + v * s / 2.25, k, math.max(1, k * 0.41), "494C61", 5)
		end
	end
end
local function defensePanel()
	local i = g.kitPick or 1
	local item = B.kits[i]
	local base = B.zCards[item.slot]
	local owned = table.find(p.kits, i)
	local active = p.loadout[item.slot] == i
	t(666, 217, 267, 42, item.name, 26, "88F9BD")
	t(935, 218, 295, 41, base[1] .. " • " .. base[3] .. tr(" монет"), 19, gold)
	t(665, 261, 566, 32, item.desc, 19, white)
	for id, kit in ipairs(B.kits) do
		local x = 670 + floor((id - 1) / 4) * 113
		local y = 302 + (kit.slot - 1) * 63
		local installed = p.loadout[kit.slot] == id
		local bought = table.find(p.kits, id)
		local style = if id == i then 3 elseif installed then 2 elseif bought then 5 else 1
		panel(x, y, 108, 58, style)
		hit(x, y, 108, 58, "inspectKit", id)
		A.draw("kit" .. id .. "r1", x + 31, y + 42, 1.16)
		if installed then
			A.star(x + 80, y + 27, 2.4, true)
		else
			t(x + 55, y + 2, 48, 49, if bought then "✓" else tostring(kit.cost), 18, if bought then "88F9BD" else gold)
		end
	end
	local title = if active then tr("УСТАНОВЛЕНО") elseif owned then tr("ВЫБРАТЬ") else tr("КУПИТЬ") .. "   " .. item.cost
	button(652, 585, 596, 91, title, if active then 1 else 4, if active then nil else "buyKit", i, nil, 27)
end
local function hq()
	local a = g.sector or p.sector
	local i = g.armPick or p.arm
	local z = B.sectors[a]
	local d = B.arms[i]
	local active = i == p.arm
	local owned = table.find(p.arms, i)
	fill("0F172B")
	if g.image then
		vista(a, 0, 0, 4)
		fill("080F20", 0.12)
	end
	panel(32, 23, 1216, 80)
	button(43, 32, 158, 60, tr("НАЗАД"), 3, "back")
	t(329, 30, 622, 60, tr("ШТАБ") .. "  /  " .. tr("ЗОМБИ"), 32, "9CFBCA")
	t(985, 30, 250, 60, tr("ЖЕТОНЫ") .. "  " .. p.tokens, 24, gold)
	panel(32, 132, 596, 433)
	panel(652, 132, 596, 433)
	r(44, 144, 572, 7, "8FF3BD")
	local stage = g.mission or p.mission
	local offset = (a - 1) * 6
	t(52, 151, 234, 50, tr("ЛОКАЦИЯ") .. "  " .. a .. " / 3", 21)
	t(406, 151, 192, 50, z[4], 21, ({ "8BFABA", "FFD465", "FF8A65" })[a])
	vista(a, 50, 201, 1.75)
	r(50, 384, 560, 165, "312639")
	A.draw("dead" .. ({1, 2, 9, 14, 2, 7})[stage] .. "f" .. (floor(time * 3) % 2), 500, 377, 3.7)
	t(50, 207, 560, 52, z[1], 30)
	t(50, 336, 560, 46, B.missions[offset + stage], 23, "97FFD3")
	t(50, 389, 560, 43, B.nightModes[stage] .. "  •  +" .. (z[6] + stage - 1) .. " " .. tr("за волну"), 20, gold)
	for j = 1, 6 do
		local x = 53 + (j - 1) * 93
		local id = offset + j
		local stars = p.nightStars[id]
		button(x, 437, 85, 68, tostring(id), if stage == j then 4 elseif stars > 0 then 2 else 1, "mission", j, nil, 25)
		for k = 1, 3 do
			A.star(x + 42 + (k - 2) * 21, 526, 1.8, k <= stars)
		end
	end
	for _, k in ipairs({ -1, 1 }) do
		button(if k < 0 then 62 else 539, 260, 60, 78, if k < 0 then "‹" else "›", 1, "location", k, nil, 34)
	end
	button(32, 585, 596, 91, tr("ВЫЛАЗКА") .. " " .. (offset + stage) .. "  ›", 2, "zombie", a, nil, 30)
	button(669, 145, 277, 63, tr("ОРУЖЕЙНАЯ"), if g.shopDefense then 1 else 3, "equipment", 1)
	button(953, 145, 277, 63, tr("Магазин обороны"), if g.shopDefense then 3 else 1, "equipment", 2, nil, 20)
	if g.shopDefense then return defensePanel() end
	r(669, 217, 561, 110, "151D31")
	A.draw("side" .. i, 950, 272, 3.65)
	for _, k in ipairs({ -1, 1 }) do
		button(if k < 0 then 681 else 1157, 228, 60, 74, if k < 0 then "‹" else "›", 1, "browse", k, nil, 34)
	end
	t(670, 330, 561, 39, d[1], 27, d[8])
	t(670, 369, 561, 29, d[7], 18)
	for j, label in ipairs({ tr("УРОН"), tr("ВЫСТР./С"), tr("МАГАЗИН") }) do
		local u = 679 + (j - 1) * 180
		t(u, 406, 178, 30, label, 16, "ABC2DF")
		t(u, 433, 178, 37, ({ d[3], string.format("%.1f", 1 / d[4]), d[5] })[j], 24)
	end
	for j = 1, 6 do
		local x = 671 + (j - 1) * 94
		panel(x, 483, 87, 63, if j == i then 3 elseif table.find(p.arms, j) then 2 else 1)
		hit(x, 483, 87, 63, "browseTo", j)
		A.draw("side" .. j, x + 44, 513, 1.07)
	end
	button(
		652,
		585,
		596,
		91,
		if active
			then tr("В РУКАХ")
			elseif owned then tr("ВЗЯТЬ")
			else tr("КУПИТЬ") .. "   " .. d[2],
		if active then 1 else 4,
		"equipArm",
		i,
		nil,
		27
	)
end
local function splash()
	fill("101A32")
	for j = 1, 84 do
		r(j * 173 % 1280, (j * 457 + 22 * time) % 720, 3, 3, if j % 5 == 0 then "6488AB" else "20355A")
	end
	A.draw("crest", 640, 224, 3.13)
	A.draw("dog1s1", 640, 217, 6.65)
	t(225, 346, 830, 104, tr("МОПС"), 76, gold)
	t(225, 447, 830, 67, tr("НА СТРАЖЕ"), 49, white)
	r(423, 555, 434, 18, ink)
	r(426, 558, 428 * min(1, time / 1.35), 12, "88F9BD")
	t(402, 582, 476, 57, tr("Загрузка…"), 23, "94B8D5")
end

function V.draw(state, rect, text)
	g = state
	B = if g.en then en else ru
	viewport = g.viewport or standard
	r_fill = rect
	baseText = text
	p = g.profile
	b = g.b
	if b and b.zombie then p = { deck = { 1, 2, 3, 4 }, dog = 0, mods = {} } end
	time = g.time
	r = rect
	t = text
	A.bind(r, g.image, time)
	panel = A.panel
	box = A.box
	g.buttons = {}
	if g.loading then
		splash()
		return
	elseif b then
		battle()
	elseif g.screen == "hq" then
		hq()
	elseif g.screen == "map" then
		map()
	else
		local bg = g.scene
			and g.scene("region" .. g.region, function()
				return Scene.map(g.region, lowPoints[g.region])
			end)
		if bg then
			skyImage(bg)
			fill("151332", 0.2)
		else
			backdrop(g.region)
			fill("172347", 0.23)
		end
		A.bind(r, g.image, time)
		if g.screen == 3 then
			pets()
		elseif g.screen == 4 then
			castle()
		else
			shop()
		end
	end
	row(nil)
	if g.help or b and (b.paused or b.over ~= "") then dialog() end
	if time < g.untilTime and g.msg ~= "" then
		panel(351, 89, 578, 50)
		t(359, 89, 562, 46, tr(g.msg), 18, gold)
	end
end
return V
