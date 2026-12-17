-- Keep only one chapter and one field per device. No downloads from third parties.
local index = if game then require(script.Parent:WaitForChild("AtlasIndex")) else require("./AtlasIndex")
local Backdrop = {}
function Backdrop.unpack(name, pixels)
	local im = table.clone(index[name])
	assert(buffer.len(pixels) == im.w * im.h * 4, "Scenery dimensions")
	im.pixels = pixels
	return im
end
function Backdrop.loader()
	local remote = game:GetService("ReplicatedStorage"):WaitForChild("PugScenery")
	local codec = game:GetService("EncodingService")
	local islands = game:GetService("ReplicatedStorage"):WaitForChild("Islands")
	local mapCache, fieldCache = {}, {}
	local function fetch(name)
		local cfg = index[name]
		if not cfg then return end
		local cache = if #cfg.points > 0 then mapCache else fieldCache
		if cache.key == name then return cache.bitmap end
		if cache.busy or os.clock() < (cache.retry or 0) then return end
		if cache == mapCache then
			local folder = islands:FindFirstChild(name)
			if not folder then return end
			local parts = {}
			for _, part in ipairs(folder:GetChildren()) do
				parts[tonumber(part.Name)] = part.Value
			end
			local ok, result = pcall(function()
				local packed = codec:Base64Decode(buffer.fromstring(table.concat(parts)))
				return Backdrop.unpack(name, codec:DecompressBuffer(packed, Enum.CompressionAlgorithm.Zstd))
			end)
			if not ok then
				cache.retry = os.clock() + 1
				return
			end
			cache.key = name
			cache.bitmap = result
			return result
		end
		cache.busy = true
		task.defer(function()
			local ok, result = pcall(function()
				local packed = remote:InvokeServer(name)
				if not packed then return nil end
				return Backdrop.unpack(name, codec:DecompressBuffer(packed, Enum.CompressionAlgorithm.Zstd))
			end)
			if ok and result then
				cache.key = name
				cache.bitmap = result
			else
				cache.retry = os.clock() + 2
				if not ok then warn("Scenery: ", result) end
			end
			cache.busy = false
		end)
		return nil
	end
	return fetch
end
return Backdrop
