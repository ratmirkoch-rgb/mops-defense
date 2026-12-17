local Players = game:GetService("Players")
local Rep = game:GetService("ReplicatedStorage")
local Input = game:GetService("UserInputService")
local Run = game:GetService("RunService")
local B = require(Rep:WaitForChild("Pug"):WaitForChild("Book"))
local V = require(script.Parent:WaitForChild("View"))
local Pixels = require(script.Parent:WaitForChild("Pixels"))
local event = Rep:WaitForChild("PugEvent")
local Viewport = require(script.Parent:WaitForChild("Viewport"))
local Backdrop = require(script.Parent:WaitForChild("Backdrop"))
local Sound = require(script.Parent:WaitForChild("Soundboard"))
local playerGui = Players.LocalPlayer:WaitForChild("PlayerGui")
playerGui.ScreenOrientation = Enum.ScreenOrientation.LandscapeSensor
local gui = Instance.new("ScreenGui")
gui.Name = "PugDefense"
gui.ResetOnSpawn = false
gui.DisplayOrder = 20
gui.ZIndexBehavior = Enum.ZIndexBehavior.Global
-- Input positions include the Roblox top bar. Use one coordinate system
-- for both input and drawing, leaving the system buttons unobstructed.
gui.IgnoreGuiInset = true
gui.ScreenInsets = Enum.ScreenInsets.None
gui.ClipToDeviceSafeArea = false
gui.Parent = Players.LocalPlayer:WaitForChild("PlayerGui")
local bg = Instance.new("Frame")
bg.Size = UDim2.fromScale(1, 1)
bg.BackgroundColor3 = Color3.fromHex("122239")
bg.BorderSizePixel = 0
bg.Parent = gui
local canvas = Instance.new("Frame")
canvas.AnchorPoint = Vector2.new(0.5, 0.5)
canvas.Position = UDim2.fromScale(0.5, 0.5)
canvas.Size = UDim2.fromOffset(1280, 720)
canvas.BackgroundTransparency = 1
canvas.ClipsDescendants = false
canvas.Parent = bg
local scale = Instance.new("UIScale")
scale.Parent = canvas
local ui = game:GetService("GuiService")
local view = Viewport.measure(1280, 720, 0, 0, 0, 0)
local function resize()
	local tl, br = ui:GetGuiInset()
	local size = bg.AbsoluteSize
	if size.X < 1 or size.Y < 1 then return end
	view = Viewport.measure(size.X, size.Y, tl.X, tl.Y, br.X, br.Y)
	canvas.Position = UDim2.fromOffset(view.ox + 640 * view.scale, view.oy + 360 * view.scale)
	scale.Scale = view.scale
end
bg:GetPropertyChangedSignal("AbsoluteSize"):Connect(resize)
ui:GetPropertyChangedSignal("TopbarInset"):Connect(resize)
resize()
if workspace.CurrentCamera then workspace.CurrentCamera.CameraType = Enum.CameraType.Scriptable end
game:GetService("ReplicatedFirst"):RemoveDefaultLoadingScreen()
-- Drawing reuses Instances. Only changed properties are sent to the UI renderer.
local pools, cache =
	{ texture = { used = 0, count = 0 }, [true] = { used = 0, count = 0 }, [false] = { used = 0, count = 0 } }, {}
local layer = 0
local function color(hex)
	if not cache[hex] then cache[hex] = Color3.fromHex(hex) end
	return cache[hex]
end
local function item(isText, x, y, w, h)
	if
		w <= 0
		or h <= 0
		or x + w < view.left
		or x > view.left + view.width
		or y + h < view.top
		or y > view.top + view.height
	then
		return
	end
	layer += 1
	local pool = pools[isText]
	pool.count += 1
	local idx = pool.count
	local o = pool[idx]
	if not o then
		local node =
			Instance.new(if isText == "texture" then "ImageLabel" elseif isText then "TextLabel" else "Frame")
		node.BorderSizePixel = 0
		node.Active = false
		if isText == "texture" then
			node.BackgroundTransparency = 1
			node.ResampleMode = Enum.ResamplerMode.Pixelated
		elseif isText then
			node.Font = Enum.Font.GothamBold
			node.TextStrokeColor3 = color("21182F")
			node.TextStrokeTransparency = 0.12
			node.BackgroundTransparency = 1
			node.TextWrapped = true
			node.TextScaled = true
			local limit = Instance.new("UITextSizeConstraint")
			limit.Name = "Limit"
			limit.MinTextSize = 6
			limit.Parent = node
		end
		node.Parent = canvas
		o = { node = node }
		pool[idx] = o
	end
	local n = o.node
	if o.z ~= layer then
		n.ZIndex = layer + 1
		o.z = layer
	end
	if idx > pool.used then n.Visible = true end
	local u, v = math.round(x), math.round(y)
	local width, height = math.max(1, math.round(x + w) - u), math.max(1, math.round(y + h) - v)
	if o.x ~= u or o.y ~= v then
		n.Position = UDim2.fromOffset(u, v)
		o.x = u
		o.y = v
	end
	if o.w ~= width or o.h ~= height then
		n.Size = UDim2.fromOffset(width, height)
		o.w = width
		o.h = height
	end
	return o
end
local function rect(x, y, w, h, col, alpha)
	local o = item(false, x, y, w, h)
	if not o then return end
	if o.col ~= col then
		o.node.BackgroundColor3 = color(col)
		o.col = col
	end
	if o.a ~= (alpha or 0) then
		o.node.BackgroundTransparency = alpha or 0
		o.a = alpha or 0
	end
end
local function text(x, y, w, h, str, size, col)
	local o = item(true, x, y, w, h)
	if not o then return end
	str = tostring(str)
	col = col or "FFF3CF"
	if o.col ~= col then
		o.node.TextColor3 = color(col)
		o.col = col
	end
	if o.str ~= str then
		o.node.Text = str
		o.str = str
	end
	if o.size ~= size then
		o.node.Limit.MaxTextSize = size
		o.size = size
	end
end
local g: { [string]: any } = {
	screen = "map",
	touch = Input.TouchEnabled,
	loading = true,
	sound = true,
	fallen = {},
	buttons = {},
	zoom = 2 / 3,
	x = 0,
	y = 0,
	choice = 1,
	region = 1,
	sel = 1,
	page = 0,
	fort = false,
	fx = {},
	time = 0,
	lastFx = 0,
	untilTime = 0,
	msg = "",
}
-- Two local textures, one for all actors and one for the current scene.
-- With restricted image APIs or a low memory budget, draw the sprites as
-- pixel spans instead and use the lightweight scenery in View.
local function texture(bitmap)
	local size = Vector2.new(bitmap.w, bitmap.h)
	local object = game:GetService("AssetService"):CreateEditableImage({ Size = size })
	if not object then error("No image memory") end
	object:WritePixelsBuffer(Vector2.zero, size, bitmap.pixels)
	return { object = object, content = Content.fromObject(object) }
end
local ok, atlas = pcall(function()
	return texture(Pixels.atlas())
end)
if ok then
	local fetch = Backdrop.loader()
	local key, background, high
	function g.scene(name, build)
		local original = fetch(name)
		if name == key and (high or not original) then
			if high and not g.b and g.sel <= g.profile.level then fetch("level" .. g.sel) end
			return g.ground
		end
		if background then
			background.object:Destroy()
			background = nil
		end
		g.ground = nil
		local bitmap = original or build()
		local allocated, result = pcall(texture, bitmap)
		if not allocated then
			g.scene = nil
			g.image = nil
			return nil
		end
		key = name
		high = original ~= nil
		background = result
		g.ground = bitmap
		if not high then bitmap.pixels = nil end
		return bitmap
	end
	function g.image(img, x, y, w, h, flip)
		local o = item("texture", x, y, w, h)
		if not o then return end
		local source = if img == g.ground then background else atlas
		if source ~= o.source then
			o.node.ImageContent = source.content
			o.source = source
		end
		if o.img ~= img or o.flip ~= flip then
			o.flip = flip
			o.node.ImageRectOffset = Vector2.new(img.x or 0, if flip then img.h else img.y or 0)
			o.node.ImageRectSize = Vector2.new(img.w, if flip then -img.h else img.h)
			o.img = img
		end
	end
end
-- Static terrain is always the first, rectangle-only draw pass. Preserve its
-- instances while the camera is still. Dynamic scenery draws above this layer.
local terrainCache = {}
function g.drawTerrain(n, x, y, z, paint)
	local c = terrainCache
	if c.view == view and c.n == n and c.x == x and c.y == y and c.z == z then
		pools[false].count = c.count
		layer = c.count
	else
		paint()
		terrainCache = { view = view, n = n, x = x, y = y, z = z, count = pools[false].count }
	end
end
local function draw()
	g.viewport = view
	if not g.b then terrainCache.n = nil end
	layer = 0
	for _, pool in pairs(pools) do
		pool.count = 0
	end
	g.loading = not g.profile or (g.time < 1.35 and not g.skip)
	V.draw(g, rect, text)
	for _, pool in pairs(pools) do
		for i = pool.count + 1, pool.used do
			pool[i].node.Visible = false
		end
		pool.used = pool.count
	end
end
local function tell(s)
	g.msg = s
	g.untilTime = g.time + 2.1
end
local function focusLevel(n)
	g.region = B.zone(n)
	g.sel = n
end
local function send(a, i, j)
	event:FireServer(a, i, j)
end
local function resetCamera()
	g.zoom = 2 / 3
	g.x = 0
	g.y = 0
end
local function pan(x, y)
	g.x = math.clamp(x, 0, math.max(0, 1920 - 1280 / g.zoom))
	g.y = math.clamp(y, 0, math.max(0, 1080 - 720 / g.zoom))
end
local function zoom(step, x, y)
	local old = g.zoom
	g.zoom = math.clamp(old + step / 3, 2 / 3, 2)
	pan(g.x + x / old - x / g.zoom, g.y + y / old - y / g.zoom)
end
local function navigate(s)
	g.screen = s
	g.choice = if s == 3 then g.profile.dog elseif s == 4 then g.profile.skin else 1
	g.page = 0
	g.fort = false
	g.swap = nil
	g.help = false
	g.focus = nil
	g.build = nil
end
event.OnClientEvent:Connect(function(v)
	local first = not g.profile
	if first then
		focusLevel(v.profile.level)
		g.sector = v.profile.sector
		g.mission = v.profile.mission
		g.armPick = v.profile.arm
		g.en = v.profile.language == "en"
			or (v.profile.language == nil and Players.LocalPlayer.LocaleId:sub(1, 2) == "en")
		g.sound = v.profile.sound ~= false
	end
	if v.seq ~= g.seq then
		g.seq = v.seq
		tell(v.msg or "")
	end
	if g.pending and v.profile.cards and table.find(v.profile.cards, g.pending) then
		local i = g.pending
		navigate(2)
		g.choice = i
		g.page = math.floor((i - 1) / 10)
		g.swap = i
		g.pending = nil
	end
	if g.profile and v.profile.rank ~= g.profile.rank then g.choice = v.profile.skin end
	if g.sound and v.b and g.b and g.b.over == "" and v.b.over ~= "" then Sound.play(v.b.over) end
	g.previous = nil
	if v.b then
		if g.b and g.b.n == v.b.n and v.b.running and not v.b.paused and g.b.wave == v.b.wave then
			g.previous = {}
			g.received = g.time
			for _, unit in ipairs(g.b.units) do
				g.previous[unit[1]] = unit
			end
		end
		if not g.b or v.b.zombie ~= g.b.zombie or v.b.n ~= g.b.n or g.b.over ~= "" and v.b.over == "" then
			g.path = B.path(if v.b.zombie then B.sectors[v.b.sector][2] else v.b.n)
			resetCamera()
			g.focus = nil
			g.build = nil
			g.fx = {}
			g.fallen = {}
		end
		if g.focus and g.b then
			local before = g.b.towers[g.focus]
			g.focus = nil
			for i, tower in ipairs(v.b.towers) do
				if before and tower.id == before.id then g.focus = i end
			end
		end
		if g.sound and v.b.contact then
			local level = v.b.n
			task.delay(0.1, function()
				if g.sound and g.b and g.b.n == level then Sound.play(v.b.contact) end
			end)
		end
		if #v.b.fx > 0 then
			for _, e in ipairs(v.b.fx) do
				if g.sound then Sound.play(e[1], e[7]) end
				if e[1] == "fall" or e[1] == "ruins" then
					table.insert(g.fallen, { kind = e[1], x = e[2], y = e[3], i = e[4], id = e[5], at = g.time })
					if #g.fallen > 28 then table.remove(g.fallen, 1) end
				end
			end
			g.fx = v.b.fx
			g.lastFx = g.time
		end
	elseif g.b then
		if g.b.zombie then
			navigate("hq")
			g.armPick = v.profile.arm
		else
			navigate("map")
		end
		focusLevel(v.profile.level)
	end
	g.profile = v.profile
	g.b = v.b
end)
local function action(cmd, i, j, x, y)
	local p, b = g.profile, g.b
	if cmd == "sound" then
		g.sound = not g.sound
		send("sound", g.sound)
	end
	if cmd == "lang" then
		g.en = not g.en
		send("lang", if g.en then "en" else "ru")
		return
	end
	if g.sound then Sound.play("tap") end
	if cmd == "sound" then
		return
	elseif cmd == "select" then
		g.sel = i
	elseif cmd == "region" then
		g.region = math.clamp(g.region + i, 1, 10)
		g.sel = math.clamp(p.level, g.region * 10 - 9, g.region * 10)
	elseif cmd == "tab" then
		navigate(i)
	elseif cmd == "back" then
		navigate("map")
	elseif cmd == "help" then
		g.help = true
		if b and b.running and not b.paused then
			send("pause")
			g.resume = true
		end
	elseif cmd == "close" then
		g.help = false
		if g.resume then
			send("pause")
			g.resume = false
		end
	elseif cmd == "page" then
		g.page = i
		g.choice = i * 10 + 1
		g.swap = nil
	elseif cmd == "section" then
		g.fort = i
		g.choice = 1
		g.page = 0
	elseif cmd == "choice" then
		g.choice = i
		g.swap = nil
	elseif cmd == "purchase" then
		if g.fort then
			send("mod", i)
		elseif table.find(p.deck, i) then
			tell("Эта карта уже в колоде")
		elseif table.find(p.cards, i) then
			navigate(2)
			g.choice = i
			g.page = math.floor((i - 1) / 10)
			g.swap = i
		elseif p.level < B.requirement(i) then
			tell("Карта пока закрыта")
		else
			g.pending = if p.gold >= B.price(i) then i else nil
			send("card", i)
		end
	elseif cmd == "slot" then
		if g.swap then
			send("slot", g.swap, j)
			g.swap = nil
		else
			g.choice = i
			g.page = math.floor((i - 1) / 10)
		end
	elseif cmd == "hq" then
		navigate("hq")
		g.sector = p.sector
		g.mission = p.mission
		g.shopDefense = false
		g.armPick = p.arm
	elseif cmd == "location" then
		g.sector = (g.sector - 1 + i) % 3 + 1
	elseif cmd == "mission" then
		g.mission = i
	elseif cmd == "equipment" then
		g.shopDefense = i == 2
	elseif cmd == "inspectKit" then
		g.kitPick = i
	elseif cmd == "browse" then
		g.armPick = (g.armPick - 1 + i) % 6 + 1
	elseif cmd == "browseTo" then
		g.armPick = i
	elseif cmd == "leaveHQ" then
		send("map")
	elseif cmd == "zombie" or cmd == "nextNight" then
		if cmd == "nextNight" then
			g.sector = math.floor(b.levelId / 6) + 1
			g.mission = b.levelId % 6 + 1
		end
		g.help = false
		g.focus = nil
		g.build = nil
		g.fx = {}
		g.fallen = {}
		resetCamera()
		send("zombie", g.sector, g.mission)
	elseif cmd == "start" then
		if i <= p.level then
			g.help = false
			g.focus = nil
			g.build = nil
			resetCamera()
			send("start", i)
		else
			tell("Сначала пройди уровень " .. p.level)
		end
	elseif cmd == "pick" then
		g.build = if g.build == j then nil else j
		g.focus = nil
	elseif cmd == "sell" or cmd == "upgrade" or cmd == "repair" then
		if b and b.towers[i] then send(cmd, i, j) end
		if cmd == "sell" then g.focus = nil end
	elseif cmd == "zoom" then
		zoom(i, 640, 360)
	elseif cmd == "resetcam" then
		resetCamera()
	elseif cmd == "mini" then
		x, y = 640 + (x - 640) / view.hud, (y + view.padY) / view.hud
		pan((x - (g.miniX or 1058)) / 0.098 - 640 / g.zoom, (y - 97) / 0.088 - 360 / g.zoom)
	else
		send(cmd, i)
	end
end
local function point(v)
	local a = canvas.AbsolutePosition
	return (v.X - a.X) / scale.Scale, (v.Y - a.Y) / scale.Scale
end
local drag = nil
local pinch = nil
local function canMove()
	return g.b and g.b.over == "" and not g.b.paused and not g.help
end
local function click(x, y)
	for j = #g.buttons, 1, -1 do
		local a = g.buttons[j]
		if x >= a.x and x <= a.x + a.w and y >= a.y and y <= a.y + a.h then
			action(a.cmd, a.a, a.d, x, y)
			return
		end
	end
	if not canMove() then return end
	x, y = Viewport.unproject(view, x, y)
	x = math.round(x / g.zoom + g.x)
	y = math.round(y / g.zoom + g.y)
	if g.build then
		send("build", g.build, { x, y })
		g.build = nil
		return
	end
	g.focus = nil
	for j, o in ipairs(g.b.towers) do
		if math.abs(o.x - x) <= 36 and y >= o.y - 90 and y <= o.y + 10 then
			g.focus = j
			return
		end
	end
end
local types = Enum.UserInputType
Input.InputBegan:Connect(function(obj, processed)
	if processed or not g.profile then return end
	if g.loading then
		g.skip = true
		return
	end
	local k = obj.UserInputType
	if k == types.MouseButton1 or k == types.Touch then
		if drag then
			if
				k == types.Touch
				and drag.obj.UserInputType == types.Touch
				and not drag.locked
				and not pinch
				and canMove()
			then
				pinch = {
					one = drag.obj,
					two = obj,
					span = math.max((drag.obj.Position - obj.Position).Magnitude, 1),
					start = g.zoom,
				}
				drag.move = true
			end
			return
		end
		local x, y = point(obj.Position)
		local locked = false
		for _, a in ipairs(g.buttons) do
			if x >= a.x and x <= a.x + a.w and y >= a.y and y <= a.y + a.h then locked = true end
		end
		drag = { x = x, y = y, u = g.x, v = g.y, obj = obj, locked = locked }
	elseif k == types.MouseButton2 then
		g.build = nil
		g.focus = nil
		g.swap = nil
	elseif k == types.Keyboard and g.b and not g.help then
		local key = obj.KeyCode.Name
		if key == "Space" then
			send(if g.b.running or g.b.paused then "pause" else "launch")
		elseif key == "F" then
			send("gas")
		elseif key == "E" then
			send("guard")
		elseif key == "Home" then
			resetCamera()
		elseif key == "C" then
			g.zoom = 1.33
			pan(1750 - 640 / g.zoom, 560 - 360 / g.zoom)
		else
			local num = table.find({ "One", "Two", "Three", "Four" }, key)
			if num then action("pick", nil, num) end
		end
	end
end)
Input.InputChanged:Connect(function(obj, processed)
	if not canMove() then return end
	if pinch then
		local a, b = pinch.one.Position, pinch.two.Position
		local u, v = Viewport.unproject(view, point((a + b) * 0.5))
		zoom(3 * (pinch.start * (a - b).Magnitude / pinch.span - g.zoom), u, v)
		return
	end
	if obj.UserInputType == types.MouseWheel and not processed then
		zoom(obj.Position.Z, Viewport.unproject(view, point(Input:GetMouseLocation())))
	elseif drag and not drag.locked and (obj == drag.obj or obj.UserInputType == types.MouseMovement) then
		local x, y = point(obj.Position)
		local dx, dy = x - drag.x, y - drag.y
		if dx * dx + dy * dy > 42 then drag.move = true end
		if drag.move then
			if g.zoom <= 0.67 then
				zoom(1, Viewport.unproject(view, drag.x, drag.y))
				drag.u = g.x
				drag.v = g.y
			end
			pan(drag.u - dx * 1280 / view.width / g.zoom, drag.v - dy * 720 / view.fieldH / g.zoom)
		end
	end
end)
Input.WindowFocusReleased:Connect(function()
	drag = nil
	pinch = nil
end)
Input.InputEnded:Connect(function(obj)
	if pinch and (obj == pinch.one or obj == pinch.two) then
		drag = nil
		pinch = nil
		return
	end
	if
		not drag
		or not (
			obj == drag.obj
			or obj.UserInputType == types.MouseButton1 and drag.obj.UserInputType == types.MouseButton1
		)
	then
		return
	end
	local d = drag
	drag = nil
	if not d.move then click(d.x, d.y) end
end)
local elapsed = 0
local function held(a, b)
	return if Input:IsKeyDown(Enum.KeyCode[a]) or Input:IsKeyDown(Enum.KeyCode[b]) then 1 else 0
end
Run.RenderStepped:Connect(function(dt)
	g.time += dt
	elapsed += dt
	if canMove() and not Input:GetFocusedTextBox() then
		local dx = held("D", "Right") - held("A", "Left")
		local dy = held("S", "Down") - held("W", "Up")
		if dx ~= 0 or dy ~= 0 then
			if g.zoom <= 0.67 then zoom(1, 640, 360) end
			pan(g.x + dt * dx * 530 / g.zoom, g.y + dt * dy * 530 / g.zoom)
		end
	end
	if elapsed < 1 / (if g.image then 30 else 18) then return end
	elapsed = 0
	while g.fallen[1] and g.time - g.fallen[1].at > 4.2 do
		table.remove(g.fallen, 1)
	end
	if g.time - g.lastFx > 0.25 then g.fx = {} end
	if g.build and Input.MouseEnabled then
		g.cursorX, g.cursorY = point(Input:GetMouseLocation())
	else
		g.cursorX = nil
		g.cursorY = nil
	end
	draw()
end)
repeat
	send("hello")
	task.wait(1)
until g.profile
