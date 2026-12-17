-- HUD uses a single uniform scale, with a separate full-bleed projection for terrain.
local V = {}
function V.measure(w, h, l, t, r, b)
	local safeW, safeH = math.max(w - l - r, 1), math.max(h - t - b, 1)
	local s = math.min(safeW / 1280, safeH / 720)
	local x = l + (safeW - 1280 * s) * 0.5
	local y = t + (safeH - 720 * s) * 0.5
	-- Keep the highest winding road below phone controls. The treeline bleeds into the top inset.
	local hud = math.min(1.38, safeW / s / 1280)
	local pad = math.clamp((t / s + hud * 85 + 41 - 0.19 * h / s) / 0.81, 0, 0.2 * h / s)
	return {
		fieldY = (pad - y / s),
		fieldH = h / s - pad,
		hud = hud,
		scale = s,
		ox = x,
		oy = y,
		left = -x / s,
		top = -y / s,
		width = w / s,
		height = h / s,
		padY = math.max(0, (safeH / s - 720) * 0.5),
	}
end
function V.project(v, x, y)
	return v.left + v.width * x / 1280, v.fieldY + v.fieldH * y / 720
end
function V.unproject(v, x, y)
	return (x - v.left) * 1280 / v.width, (y - v.fieldY) * 720 / v.fieldH
end
return V
