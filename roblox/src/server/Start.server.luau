local Players = game:GetService("Players")
local Run = game:GetService("RunService")
local Event = game:GetService("ReplicatedStorage"):WaitForChild("PugEvent")
local Engine = require(script.Parent:WaitForChild("Engine"))
local sessions = {}
Players.CharacterAutoLoads = false
local studio = Run:IsStudio()
local store
if not studio then
	local ok, s = pcall(function()
		return game:GetService("DataStoreService"):GetDataStore("MopsCampaign3")
	end)
	if ok then store = s end
end
local closing = false
local function load(player)
	if sessions[player] then return end
	local s = {
		key = "player-" .. player.UserId,
		ready = false,
		last = os.clock(),
		credit = 30,
		saveAt = os.clock() + 45,
		dt = 0,
		send = 0,
	}
	sessions[player] = s
	local ok, data = false, nil
	if store then
		for _ = 1, 3 do
			ok, data = pcall(function()
				return store:GetAsync(s.key)
			end)
			if ok then break end
			task.wait(1)
		end
	end
	if not sessions[player] then return end
	s.rev = if ok and data then data.rev or 0 else 0
	s.persist = ok
	s.game = Engine.new(data)
	s.ready = true
	s.game.msg = if studio
		then "Studio • Тест без сохранения"
		elseif not ok then "Хранилище недоступно • прогресс временный"
		else ""
	s.game.seq = 1
end
local function save(s)
	if not s.persist or not s.game or not s.game.dirty or s.saving then return end
	s.saving = true
	s.game.dirty = false
	local data = table.clone(s.game.p)
	for k, t in pairs(data) do
		if type(t) == "table" then data[k] = table.clone(t) end
	end
	data.rev = s.rev + 1
	local ok, result = pcall(function()
		return store:UpdateAsync(s.key, function(old)
			if old and (old.rev or 0) ~= s.rev then return nil end
			return data
		end)
	end)
	if ok and result then
		s.rev = result.rev
	else
		s.game.dirty = true
		s.game.seq += 1
		s.game.msg = "Сохранение не удалось. Проверь подключение."
		s.send = 1
	end
	s.saving = false
end
local function finish(player)
	local s = sessions[player]
	if not s then return end
	while s.saving do
		task.wait(0.1)
	end
	if sessions[player] ~= s then return end
	save(s)
	sessions[player] = nil
end
Players.PlayerAdded:Connect(load)
Players.PlayerRemoving:Connect(finish)
for _, player in ipairs(Players:GetPlayers()) do
	task.spawn(load, player)
end
Event.OnServerEvent:Connect(function(player, action, i, j)
	local s = sessions[player]
	if closing or not s or not s.ready or type(action) ~= "string" then return end
	local now = os.clock()
	s.credit = math.min(30, s.credit + (now - s.last) * 18)
	s.last = now
	if s.credit < 1 then return end
	s.credit -= 1
	if action == "hello" then
		s.connected = true
	else
		Engine.act(s.game, action, i, j)
	end
	s.send = 1
end)
Run.Heartbeat:Connect(function(dt)
	if closing then return end
	for player, s in pairs(sessions) do
		if not s.ready then continue end
		local g = s.game
		if g.b and g.b.running and not g.b.paused then
			s.dt += math.min(0.25, dt) * g.b.speed
			while s.dt >= 0.05 do
				Engine.step(g, 0.05)
				s.dt -= 0.05
			end
			s.send += dt
			if not g.b.running then s.send = 1 end
		end
		if s.connected and s.send >= 0.12 then
			s.send = 0
			Event:FireClient(player, Engine.view(g))
		end
		if os.clock() > s.saveAt then
			s.saveAt = os.clock() + 45
			task.spawn(save, s)
		end
	end
end)
game:BindToClose(function()
	closing = true
	for p in pairs(sessions) do
		task.spawn(finish, p)
	end
	local untilTime = os.clock() + 26
	while next(sessions) and os.clock() < untilTime do
		task.wait(0.1)
	end
end)

-- ServerStorage prevents all 100 battlefields from replicating at login.
-- Serve only an unlocked battle, one compressed buffer.
local archive = game:GetService("ServerStorage"):WaitForChild("Scenery")
local transfer = game:GetService("ReplicatedStorage"):WaitForChild("PugScenery")
local codec = game:GetService("EncodingService")
transfer.OnServerInvoke = function(player, key)
	local s = sessions[player]
	if not s or not s.ready or type(key) ~= "string" or #key > 9 then return end
	local n = tonumber(key:match("^level(%d+)$") or "")
	if s.game.b and s.game.b.zombie and key == "night" .. s.game.b.sector then n = 0 end
	if not n or n > s.game.p.level or (n == 0 and not (s.game.b and s.game.b.zombie)) then return end
	local file = archive:FindFirstChild(key)
	if not file or os.clock() < (s.nextArt or 0) then return end
	s.nextArt = os.clock() + 0.4
	local parts = {}
	for _, part in ipairs(file:GetChildren()) do
		parts[tonumber(part.Name)] = part.Value
	end
	return codec:Base64Decode(buffer.fromstring(table.concat(parts)))
end
