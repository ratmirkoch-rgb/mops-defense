-- Small pool of Roblox client sounds. Devs can assign their own licensed uploads
-- by replacing individual SoundIds without changing game logic.
local ids = require(script.Parent:WaitForChild("AudioIds"))
local groups = {
	twang = { 1, 6, 11, 12, 14, 19 },
	boom = { 2, 10, 17, 22, 24 },
	chime = { 3, 9, 15, 28 },
	spark = { 4, 13, 18, 29 },
	ember = { 5, 8, 21, 26 },
	splash = { 7, 16, 25 },
}
local voices = {}
for group, list in pairs(groups) do
	for _, i in ipairs(list) do
		voices[i] = group
	end
end
local sounds = {
	shield = { "electronicpingshort.wav", 1.3, 0.14 },
	heavy = { "impact_water.mp3", 0.96, 0.14 },
	tap = { "electronicpingshort.wav", 1.24, 0.14 },
	shot = { "action_jump.mp3", 1.45, 0.14 },
	bolt = { "electronicpingshort.wav", 1.95, 0.11 },
	impact = { "impact_water.mp3", 1.75, 0.13 },
	surge = { "electronicpingshort.wav", 0.82, 0.18 },
	gas = { "action_swim.mp3", 0.67, 0.24 },
	fall = { "action_jump.mp3", 0.77, 0.16 },
	ruins = { "impact_water.mp3", 0.82, 0.24 },
	won = { "electronicpingshort.wav", 1.5, 0.24 },
	lost = { "electronicpingshort.wav", 0.54, 0.21 },
}
local board = {}
for name, id in pairs(ids) do
	if id > 0 then sounds[name] = { "rbxassetid://" .. id, 1, 0.13 } end
end
function board.play(name, card)
	if name == "shot" and card then
		local voice = voices[card] or "pulse"
		if ids[voice] > 0 then name = voice end
	end
	local a = sounds[name]
	if not a or os.clock() < (a.last or 0) then return end
	if not a.sound then
		local s = Instance.new("Sound")
		s.Name = name
		s.SoundId = if a[1]:match("^rbxassetid") then a[1] else "rbxasset://sounds/" .. a[1]
		s.Volume = a[3]
		s.Parent = game:GetService("SoundService")
		a.sound = s
	end
	a.last = os.clock() + 0.085
	a.sound.PlaybackSpeed = a[2] * (0.95 + 0.1 * math.random())
	a.sound.TimePosition = 0
	a.sound:Play()
end
return board
