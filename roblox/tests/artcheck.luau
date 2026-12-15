local P = require("../src/client/Pixels")
local atlas = P.atlas()
print(atlas.w, atlas.h)
for _, k in ipairs({ "mob1f0", "chief20", "castle2", "dog1s1", "guard8", "base2", "card4", "oak2", "isle", "pine" }) do
	local p = P.library[k]
	print(k, #P.spans(p))
end
local S = require("../src/client/Scene")
local B = require("../src/shared/Book")
for _, n in ipairs({ 1, 15, 25, 35, 45, 55, 65, 75, 85, 100 }) do
	local start = os.clock()
	local out = S.field(n, B.path(n))
	assert(buffer.len(out.pixels) == 896 * 504 * 4 and out.mill)
	assert(buffer.len(S.region(B.zone(n)).pixels) > 0)
	print(n, os.clock() - start, buffer.len(out.pixels))
end
