local B = if game
	then require(game:GetService("ReplicatedStorage"):WaitForChild("Pug"):WaitForChild("Book"))
	else require("../shared/Book")
local A = if game then require(script.Parent:WaitForChild("Art")) else require("./Art")
local Scene = if game then require(script.Parent:WaitForChild("Scene")) else require("./Scene")
local V = {}
local floor, max, min, cos, sin = math.floor, math.max, math.min, math.cos, math.sin
local ink, white, gold = "211A31", "FFF4D1", "FFDA5B"
local r, t, g, p, b, box, panel, time
local function hit(x, y, w, h, cmd, a, d)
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
		t(110, 17, 244, 56, "МОПС НА СТРАЖЕ", 24, gold)
	else
		button(35, 24, 95, 40, "‹ Карта", 3, "back", nil, nil, 17)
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
	r(0, 0, 1280, 720, a[6])
	for j = 1, 9 do
		r(0, 160 + j * 58, 1280, 59, "FFDEB8", 0.96 - j * 0.061)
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
local points = {
	{ 118, 384 },
	{ 233, 418 },
	{ 350, 361 },
	{ 243, 269 },
	{ 440, 295 },
	{ 822, 355 },
	{ 967, 400 },
	{ 1118, 353 },
	{ 1008, 260 },
	{ 860, 243 },
}
local function mill(bg, x, y, s)
	if bg.mill then
		A.draw("rotor" .. (math.floor(time * 11) % 12), x + bg.mill[1] * s, y + bg.mill[2] * s, 0.95 * s)
	end
end
local function map()
	local z = g.region
	local bg = g.scene and g.scene("region" .. z, function()
		return Scene.map(z, points)
	end)
	if bg then
		g.image(bg, 0, 0, 1280, 720)
		mill(bg, 0, 0, 1280 / bg.w)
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
				A.line(753, 366, 822, 355, 22, "F7CC78")
			end
			A.line(x, y, ex, ey, 26, "BD793C")
			A.line(x, y, ex, ey, 19, "FFDC88")
		end
	end
	for i, d in ipairs(points) do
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
			t(x + 20, y - 42, 42, 26, "БОСС", 12, gold)
		end
		if p.stars[n] then
			for j = 1, 3 do
				A.star(x - 37 + j * 18, y + 30, 1.8, p.stars[n] >= j)
			end
		end
		hit(x - 41, y - 31, 82, 69, "select", n)
	end
	header("")
	panel(405, 16, 390, 62)
	t(450, 15, 300, 59, z .. " / 10   " .. B.zones[z][1], 22)
	button(410, 24, 46, 42, "‹", 3, "region", -1)
	button(742, 24, 46, 42, "›", 3, "region", 1)
	for i = 1, 10 do
		local x = 405 + (i - 1) * 48
		button(
			x,
			551,
			40,
			36,
			i,
			if z == i then 4 elseif B.zone(p.level) >= i then 3 else 1,
			"region",
			i - z,
			nil,
			17
		)
	end
	panel(21, 608, 1238, 93)
	for j, v in ipairs({ "Магазин", "Колода", "Мопсы", "Башня" }) do
		button(34 + (j - 1) * 139, 624, 130, 58, v, ({ 4, 3, 5, 3 })[j], "tab", j, nil, 19)
	end
	local n = g.sel
	t(608, 617, 342, 31, "Уровень " .. n .. "  ·  " .. B.zones[z][1], 20, gold)
	t(
		600,
		654,
		354,
		27,
		if B.isBoss(n)
			then "Босс · " .. B.boss[n / 5][1]
			else "3 волны   •   +" .. floor(B.reward(n) * (p.stars[n] and 0.22 or 1)) .. " золота",
		18
	)
	button(
		973,
		624,
		270,
		58,
		if n <= p.level then "В БОЙ   ›" else "Закрыто",
		if n <= p.level then 2 else 1,
		"start",
		n
	)
end
local function card(x, y, i, w, h, selected, cmd, num)
	local a = B.cards[i]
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
			then "В колоде"
			elseif table.find(p.cards, i) then "Куплено"
			elseif p.level < B.requirement(i) then "Ур. " .. B.requirement(i)
			else B.price(i) .. " зол."
		t(x + 4, y + h - 39, w - 8, 26, caption, 16, gold)
	else
		A.weapon(i, x + 34, y + 39, 4.4)
		t(x + 54, y + 15, w - 62, 24, a[1], 17)
		t(x + 54, y + 38, w - 62, 23, (num or "") .. "   •   " .. a[3], 16, col)
	end
	hit(x, y, w, h, cmd, i, num)
end
local function shop()
	local deck = g.screen == 2
	header(if deck then "Колода" else "Магазин")
	if deck then
		for j = 1, 4 do
			card(134 + (j - 1) * 257, 92, p.deck[j], 244, 80, g.swap ~= nil, "slot", j)
		end
	else
		button(256, 98, 370, 53, "Карты обороны", if g.fort then 1 else 3, "section", false)
		button(645, 98, 370, 53, "Защита ворот", if g.fort then 3 else 1, "section", true)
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
					then "Установлено"
					elseif a[2] > p.level then "С уровня " .. a[2]
					else a[3] .. " зол.",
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
				.. "   /   каждый "
				.. (a[7] - (p.dog == 8 and 1 or 0))
				.. "-й удар",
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
			then "Постоянное улучшение крепости"
			else "Цена в бою  " .. a[3] .. "     Урон  " .. a[5] .. "     Радиус  " .. floor(
				a[4] * (if p.dog == 7 then 1.1 else 1)
			),
		17,
		"ADDFFF"
	)
	local label = if g.swap
		then "Выбери слот вверху"
		elseif equipped then "В колоде"
		elseif have then (if fort then "Установлено" else "В колоду")
		elseif p.level < req then "Нужен уровень " .. req
		else "Купить за " .. price
	button(842, 602, 362, 66, label, if equipped or (fort and have) or p.level < req then 1 else 2, "purchase", i)
end
local function pets()
	header("Гардероб")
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
			then "На страже"
			elseif owned then "Выбрать"
			else "Купить за " .. dog[2],
		if i == p.dog then 3 else 2,
		"dog",
		i
	)
	t(50, 627, 380, 26, "Покупки за игровое золото", 16, "D0D7FA")
	for j, d in ipairs(B.pugs) do
		local x = 460 + (j - 1) % 4 * 197
		local y = 102 + floor((j - 1) / 4) * 151
		panel(x, y, 181, 136, if i == j then 4 else 1)
		A.dog(x + 87, y + 53, 4, j, 1, p.scarf)
		t(x + 5, y + 93, 171, 26, d[1], 19)
		hit(x, y, 181, 136, "choice", j)
	end
	t(460, 402, 770, 34, "ГОЛОВНОЙ УБОР", 18, gold)
	for j = 1, 7 do
		local x = 463 + (j - 1) * 112
		panel(x, 446, 100, 86, if p.hat == j then 3 else 1)
		A.dog(x + 47, 489, 2.8, i, j, p.scarf)
		hit(x, 446, 100, 86, "hat", j)
	end
	t(460, 545, 770, 34, "ЦВЕТ ШАРФА", 18, gold)
	for j, col in ipairs(B.scarves) do
		local x = 463 + (j - 1) * 112
		panel(x, 587, 100, 68, if p.scarf == j then 4 else 1)
		box(x + 12, 599, 76, 40, col)
		hit(x, 587, 100, 68, "scarf", j)
	end
end
local function castle()
	header("Крепость")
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
			then "Выбрано"
			elseif k > p.rank + 1 then "Ещё не открыто"
			else "Применить облик",
		if k > p.rank + 1 then 1 else 3,
		"skin",
		k
	)
	t(56, 612, 425, 36, "Внешний вид не меняет силу башни", 17)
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
		"Улучшения  " .. p.rank .. " / 10      •      Здоровье  " .. (100 + p.rank * 14),
		23,
		gold
	)
	t(
		543,
		522,
		676,
		36,
		if p.rank < 10
			then "+14 здоровья    +10 урона    +9 дальности    •    Новый облик"
			else "Крепость полностью улучшена",
		17
	)
	local need = p.rank * 5 + 1
	button(
		598,
		580,
		570,
		58,
		if p.rank == 10
			then "Максимум"
			elseif p.level < need then "Откроется на уровне " .. need
			else "Улучшить за " .. B.towerCost(p.rank),
		if p.level >= need and p.rank < 10 then 2 else 1,
		"rank"
	)
end
local function field()
	local z = B.zone(b.n)
	local a = B.zones[z]
	local s = g.zoom
	local function xy(x, y)
		return (x - g.x) * s, (y - g.y) * s
	end
	local function terrain()
		r(0, 0, 1280, 720, a[2])
		for j = 1, 120 do
			local u, v = xy(j * 941 % 1920, j * j * 171 % 1080)
			A.oval(u, v, (j % 4 + 3) * s * 7, 13 * s, if j % 3 == 0 then a[5] else a[3], 4, 0.88)
		end
		for j = 1, 360 do
			local u = (j * 131 + z * 257) % 1920
			local v = (j * j * 111 + 17 * b.n + j * 39) % 1080
			local x, y = xy(u, v)
			if x > -35 and y > 0 and x < 1300 and y < 725 then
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
			if x > -30 and x < 1310 and y > 0 and y < 800 then A.tree(x, y, (j % 3 + 2.5) * s, z) end
		end
		for _, w in ipairs({ 84, 72 }) do
			local col = if w == 84 then a[8] else a[7]
			for j = 2, #g.path do
				local last, q = g.path[j - 1], g.path[j]
				local x, y = xy(last.x, last.y)
				local u, v = xy(q.x, q.y)
				if max(x, u) > -70 and min(x, u) < 1350 and max(y, v) > 0 and min(y, v) < 720 then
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
	local bg = g.scene and g.scene("level" .. b.n, function()
		return Scene.field(b.n, g.path)
	end)
	if bg then
		g.image(bg, -g.x * s, -g.y * s, 1920 * s, 1080 * s)
		mill(bg, -g.x * s, -g.y * s, 1920 * s / bg.w)
	elseif g.drawTerrain then
		g.drawTerrain(b.n, g.x, g.y, s, terrain)
	else
		terrain()
	end
	if not bg then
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
		r(x, y, 4, 4, if z == 3 then white else gold, 0.24)
	end
	local x, y = xy(1750, 560)
	if x > -150 and x < 1450 then
		A.fort(x, y, 2.96 * s, p)
		for _, i in ipairs(p.mods) do
			local u = x + ({ -111, -59, 0, 77, -155, -175, 79, -134 })[i] * s
			local v = y + ({ -5, -43, 0, -62, 53, -26, 57, -164 })[i] * s
			if i == 8 then
				v += sin(time * 3) * 9
			end
			if i ~= 3 then A.ally(i, u, v, (if i == 6 or i == 8 then 5.9 else 4.1) * s) end
		end
		box(x - 69 * s, y + 64 * s, 138 * s, 12 * s, ink)
		r(x - 66 * s, y + 67 * s, 132 * s * b.hp / b.maxHP, 6 * s, if b.shield > 0 then "45F9FF" else "91EA56")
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
	for j, o in ipairs(b.towers) do
		local u, v = xy(o.x, o.y)
		local d = B.cards[o.card]
		local c = B.colors[d[2]]
		if u < -60 or u > 1340 or v < 0 or v > 810 then continue end
		if g.focus == j then
			local radius = (d[4] + (o.rank - 1) * 13) * s * (if p.dog == 7 then 1.1 else 1)
			for k = 1, 50 do
				r(u + radius * cos(k * 0.12566), v + radius * sin(k * 0.12566), 6, 5, white)
			end
		end
		A.draw("base" .. o.rank, u, v, s * 2)
		r(u - 7 * s, v - 28 * s, 15 * s, 21 * s, if o.frozen > 0 then "6DF3FF" else c)
		for k = 1, o.rank do
			r(u - 4 * s, v - (6 + k * 6) * s, 9 * s, 4 * s, ink)
		end
		A.weapon(o.card, u, v - (54 + (if o.cd > d[6] - 0.12 then 5 else 0)) * s, (5.1 + o.rank * 0.55) * s)
		r(u - 28 * s, v + 6 * s, 56 * s, 6 * s, ink)
		r(u - 28 * s, v + 6 * s, 56 * s * o.shots / (d[7] - (p.dog == 8 and 1 or 0)), 6 * s, c)
	end
	if g.build and g.cursorX and g.cursorY and g.cursorY > 75 and g.cursorY < 610 then
		local d = B.cards[p.deck[g.build]]
		local radius = d[4] * s * (if p.dog == 7 then 1.1 else 1)
		local blocked = b.coins < d[3]
			or B.blocked(b.towers, math.round(g.cursorX / s + g.x), math.round(g.cursorY / s + g.y))
		local col = if blocked then "FF535C" else white
		for k = 1, 50 do
			r(g.cursorX + radius * cos(k * 0.12566), g.cursorY + radius * sin(k * 0.12566), 6, 5, col)
		end
		r(g.cursorX - 21 * s, g.cursorY - 7 * s, 42 * s, 14 * s, col, 0.24)
		A.weapon(p.deck[g.build], g.cursorX, g.cursorY - 37 * s, 5 * s)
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
			u += (old[3] - e[3]) * lag * s
			v += (old[4] - e[4]) * lag * s
		end
		if i ~= 7 then
			u += ((e[1] % 3) - 1) * 11 * s
			v += (e[1] % 2 - 0.5) * 12 * s
		end
		local size = s * (if i == 7 then 7.6 elseif e[14] then 3.7 else 2.5)
		if u < -90 or u > 1370 or v < 0 or v > 870 then continue end
		A.enemy(i, u, v + sin(time * 8 + e[1]) * 2, size, math.max(1, math.ceil(b.n / 5)), e[1], e[11])
		local high = v - size * (if i == 2 then 12 elseif i == 5 or i > 6 then 27 else 22)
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
	panel(17, 14, 344, 60)
	A.draw("dog" .. p.dog .. "s" .. p.scarf, 51, 43, 1.92)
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
			B.boss[k][1] .. "   " .. boss[5] .. " / " .. boss[6] .. "   •   Фаза " .. boss[11] + 1,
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
				B.boss[k][2]
					.. "  •  "
					.. string.format("%.1f", boss[10])
					.. " c  •  "
					.. (if b.shield >= boss[10] then "Защита!" else "Щит [E]"),
				22
			)
		end
	else
		t(
			378,
			14,
			510,
			56,
			"Ур. " .. b.n .. "   " .. B.zones[B.zone(b.n)][1] .. "   •   Волна " .. b.wave .. "/3",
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
			"Залп капитана  •  "
				.. string.format("%.1f", volley)
				.. " с  •  "
				.. (if b.shield >= volley then "Защита!" else "Щит [E]"),
			22
		)
	end
	button(909, 14, 70, 58, "×" .. b.speed, 3, "speed")
	button(990, 14, 77, 58, "?", 3, "help")
	button(1078, 14, 181, 58, "Пауза", 1, "pause")
	local corner = if g.zoom > 0.67 and (1750 - g.x) * g.zoom < 1380 then 32 else 1058
	g.miniX = corner
	if g.zoom > 0.67 then
		panel(corner - 10, 89, 209, 117)
		if g.ground then g.image(g.ground, corner, 97, 188, 95) end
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
	button(corner + 58, top, 76, 40, "Всё", 1, "resetcam", nil, nil, 16)
	button(corner + 140, top, 60, 40, "+", 3, "zoom", 1)
	panel(17, 612, 1244, 93)
	button(
		29,
		624,
		130,
		65,
		if b.gas > 0 then math.ceil(b.gas) .. " с" else "       Пук [F]",
		if b.gas > 0 then 1 else 2,
		"gas",
		nil,
		nil,
		19
	)
	if b.gas <= 0 then A.draw("gas", 56, 656, 2.35) end
	for j, i in ipairs(p.deck) do
		card(167 + (j - 1) * 186, 619, i, 181, 79, j == g.build, "pick", j)
	end
	button(
		918,
		625,
		134,
		63,
		if b.shield > 0 then "Защита" elseif b.cd > 0 then math.ceil(b.cd) .. " с" else "Щит [E]",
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
			then "Врагов " .. b.remaining
			elseif b.wave == 3 and B.isBoss(b.n) then "Вызвать босса"
			else "Начать волну",
		if b.running then 1 else 2,
		"launch",
		nil,
		nil,
		19
	)
	local o = b.towers[g.focus or 0]
	if o then
		local d = B.cards[o.card]
		local cost = floor(d[3] * o.rank * 0.81)
		local y = if (o.y - g.y) * g.zoom > 410 then 156 else 517
		panel(155, y, 920, 81)
		t(170, y + 6, 378, 31, d[1] .. "   " .. o.rank .. "/3  ·  " .. d[9], 19, gold)
		t(
			163,
			y + 40,
			395,
			28,
			"Урон "
				.. floor(d[5] * (1 + 0.77 * (o.rank - 1)))
				.. "  •  Заряд "
				.. o.shots
				.. "/"
				.. (d[7] - (p.dog == 8 and 1 or 0)),
			17
		)
		button(
			569,
			y + 14,
			240,
			49,
			if o.rank < 3 then "Улучшить  " .. cost else "Максимум",
			2,
			"upgrade",
			g.focus,
			nil,
			19
		)
		button(819, y + 14, 234, 49, "Продать  +" .. floor(o.paid * 0.65), 6, "sell", g.focus, nil, 19)
	elseif g.build then
		panel(360, 545, 560, 48)
		t(364, 547, 552, 42, "Выбери место. Повторный выбор — отмена", 18)
	elseif not b.running and b.wave == 1 and #b.towers == 0 then
		panel(104, 536, 754, 58)
		t(
			109,
			536,
			744,
			53,
			"Выбери карту внизу и поставь защиту вдоль дороги",
			20
		)
	elseif b.chat ~= "" then
		panel(24, 537, 489, 58)
		A.dog(62, 564, 2.4, p.dog, p.hat, p.scarf)
		t(97, 538, 403, 51, b.chat, 17)
	end
end
local function dialog()
	g.buttons = {}
	r(0, 0, 1280, 720, "13152A", 0.25)
	if g.help then
		panel(206, 85, 868, 545)
		t(220, 107, 840, 52, "Справочник", 32, gold)
		local lines = {
			"100 уровней • 10 регионов • Босс на каждом пятом уровне",
			"Покупай карты за золото. На постройки тратятся монеты боя.",
			"1–4 — выбрать карту. Нажми на свободное место, чтобы построить.",
			"Нажми на башню, чтобы улучшить её или продать.",
			"F — отпугнуть врагов. E — щит. Включай его перед ударом босса.",
			"Камера — мышь, колесо, стрелки или WASD. Home — обзор.",
			"Пробел — старт или пауза. F11 — полный экран Roblox на ПК.",
			"Капитан со звездой с 7-го уровня бьёт издали. Прикройся щитом.",
		}
		for i, s in ipairs(lines) do
			t(230, 137 + i * 43, 820, 38, s, 19)
		end
		button(462, 536, 355, 60, "Понятно", 2, "close")
	elseif b then
		panel(335, 125, 610, 470)
		t(
			349,
			155,
			583,
			65,
			if b.paused
				then "Пауза"
				elseif b.over == "won" then (if b.n == 100
					then "Кампания пройдена!"
					else "Победа!")
				else "Крепость пала",
			34,
			gold
		)
		t(350, 218, 580, 51, B.zones[B.zone(b.n)][1] .. "   •   Уровень " .. b.n, 22)
		if b.over == "won" then
			for j = 1, 3 do
				A.star(541 + j * 50, 295, 4, j <= b.stars)
			end
			t(354, 331, 570, 38, "+" .. b.reward .. " золота", 25, gold)
			if b.n < 100 then
				button(415, 389, 450, 60, "Следующий уровень", 2, "start", b.n + 1)
			end
		else
			if b.paused then button(415, 294, 450, 60, "Продолжить", 2, "pause") end
			button(415, 385, 450, 60, "Повторить", 3, "start", b.n)
		end
		button(415, 474, 450, 60, "На карту", 1, "map")
	end
end
function V.draw(state, rect, text)
	g = state
	p = g.profile
	b = g.b
	time = g.time
	r = rect
	t = text
	A.bind(r, g.image, time)
	panel = A.panel
	box = A.box
	g.buttons = {}
	if b then
		battle()
	elseif g.screen == "map" then
		map()
	else
		local bg = g.scene
			and g.scene("region" .. g.region, function()
				return Scene.map(g.region, points)
			end)
		if bg then
			g.image(bg, 0, 0, 1280, 720)
			r(0, 0, 1280, 720, "151332", 0.2)
		else
			backdrop(g.region)
			r(0, 0, 1280, 720, "172347", 0.23)
		end
		if g.screen == 3 then
			pets()
		elseif g.screen == 4 then
			castle()
		else
			shop()
		end
	end
	if g.help or b and (b.paused or b.over ~= "") then dialog() end
	if time < g.untilTime and g.msg ~= "" then
		panel(351, 89, 578, 50)
		t(359, 89, 562, 46, g.msg, 18, gold)
	end
end
return V
