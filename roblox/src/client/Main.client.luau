local Players = game:GetService("Players")
local Rep = game:GetService("ReplicatedStorage")
local Input = game:GetService("UserInputService")
local Run = game:GetService("RunService")
local B = require(Rep:WaitForChild("Pug"):WaitForChild("Book"))
local V = require(script.Parent:WaitForChild("View"))
local Pixels = require(script.Parent:WaitForChild("Pixels"))
local event = Rep:WaitForChild("PugEvent")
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
canvas.ClipsDescendants = true
canvas.Parent = bg
local scale = Instance.new("UIScale")
scale.Parent = canvas
local ui = game:GetService("GuiService")
local function resize()
	local tl, br = ui:GetGuiInset()
	local size = bg.AbsoluteSize
	canvas.Position = UDim2.new(0.5, (tl.X - br.X) * 0.5, 0.5, (tl.Y - br.Y) * 0.5)
	scale.Scale = math.max(0.01, math.min((size.X - tl.X - br.X) / 1280, (size.Y - tl.Y - br.Y) / 720))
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
	if w <= 0 or h <= 0 or x + w < 0 or x > 1280 or y + h < 0 or y > 720 then return end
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
local g = {
	screen = "map",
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
	local key, background
	function g.scene(name, build)
		if name == key then return g.ground end
		if background then
			background.object:Destroy()
			background = nil
		end
		g.ground = nil
		local bitmap = build()
		local allocated, result = pcall(texture, bitmap)
		if not allocated then
			g.scene = nil
			return nil
		end
		key = name
		background = result
		g.ground = bitmap
		bitmap.pixels = nil
		return bitmap
	end
	function g.image(img, x, y, w, h)
		local o = item("texture", x, y, w, h)
		if not o then return end
		local source = if img == g.ground then background else atlas
		if source ~= o.source then
			o.node.ImageContent = source.content
			o.source = source
		end
		if o.img ~= img then
			o.node.ImageRectOffset = Vector2.new(img.x or 0, img.y or 0)
			o.node.ImageRectSize = Vector2.new(img.w, img.h)
			o.img = img
		end
	end
end
-- Static terrain is always the first, rectangle-only draw pass. Preserve its
-- instances while the camera is still. Dynamic scenery draws above this layer.
local terrainCache = {}
function g.drawTerrain(n, x, y, z, paint)
	local c = terrainCache
	if c.n == n and c.x == x and c.y == y and c.z == z then
		pools[false].count = c.count
		layer = c.count
	else
		paint()
		terrainCache = { n = n, x = x, y = y, z = z, count = pools[false].count }
	end
end
local function draw()
	if not g.b then terrainCache.n = nil end
	layer = 0
	for _, pool in pairs(pools) do
		pool.count = 0
	end
	if g.profile then
		V.draw(g, rect, text)
	else
		text(140, 310, 1000, 100, "Мопс на страже  •  Загрузка…", 35, "FFDA5B")
	end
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
	if first then focusLevel(v.profile.level) end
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
	g.previous = nil
	if v.b then
		if g.b and g.b.n == v.b.n and v.b.running and not v.b.paused and g.b.wave == v.b.wave then
			g.previous = {}
			g.received = g.time
			for _, unit in ipairs(g.b.units) do
				g.previous[unit[1]] = unit
			end
		end
		if not g.b or v.b.n ~= g.b.n or g.b.over ~= "" and v.b.over == "" then
			g.path = B.path(v.b.n)
			resetCamera()
			g.focus = nil
			g.build = nil
			g.fx = {}
		end
		if #v.b.fx > 0 then
			g.fx = v.b.fx
			g.lastFx = g.time
		end
	elseif g.b then
		navigate("map")
		focusLevel(v.profile.level)
	end
	g.profile = v.profile
	g.b = v.b
end)
local function action(cmd, i, j, x, y)
	local p, b = g.profile, g.b
	if cmd == "select" then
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
	elseif cmd == "sell" then
		g.focus = nil
		send(cmd, i)
	elseif cmd == "zoom" then
		zoom(i, 640, 360)
	elseif cmd == "resetcam" then
		resetCamera()
	elseif cmd == "mini" then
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
	local k = obj.UserInputType
	if k == types.MouseButton1 or k == types.Touch then
		if drag then return end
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
	if obj.UserInputType == types.MouseWheel and not processed then
		zoom(obj.Position.Z, point(Input:GetMouseLocation()))
	elseif drag and not drag.locked and (obj == drag.obj or obj.UserInputType == types.MouseMovement) then
		local x, y = point(obj.Position)
		local dx, dy = x - drag.x, y - drag.y
		if dx * dx + dy * dy > 42 then drag.move = true end
		if drag.move then
			if g.zoom <= 0.67 then
				zoom(1, drag.x, drag.y)
				drag.u = g.x
				drag.v = g.y
			end
			pan(drag.u - dx / g.zoom, drag.v - dy / g.zoom)
		end
	end
end)
Input.InputEnded:Connect(function(obj)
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
