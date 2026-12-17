"""Simulate Roblox input callbacks in the Luau CLI. No claim to emulate the Roblox renderer."""
from pathlib import Path
import tempfile,subprocess
src=Path('src/client/Main.client.luau').read_text()
mocks='''
local B=require("../src/shared/Book")
local E=require("../src/server/Engine")
local V=require("../src/client/View")
local Viewport=require("../src/client/Viewport")
local Pixels=require("../src/client/Pixels")
local index=require("../src/client/AtlasIndex")
local model=E.new()
local Sound={play=function() end}
local function signal() return {Connect=function(self,f) self.fire=f end} end
local Run={RenderStepped=signal()}
local Input={InputBegan=signal(),InputEnded=signal(),InputChanged=signal(),WindowFocusReleased=signal(),IsKeyDown=function() return false end,GetFocusedTextBox=function() return nil end}
local event={OnClientEvent=signal()}
function event:FireServer(...)
 E.act(model,...)
 self.OnClientEvent.fire(E.view(model))
end
local Players={LocalPlayer={WaitForChild=function() return {} end, LocaleId="ru-ru"}}
local props={GetPropertyChangedSignal=function() return signal() end,RemoveDefaultLoadingScreen=function() end,GetGuiInset=function() return {X=40,Y=44},{X=40,Y=14} end}
function props:CreateEditableImage()
 return {WritePixelsBuffer=function() end,Destroy=function() end}
end
local task={wait=function() end,delay=function(_,f) f() end}
local game={GetService=function() return props end}
local Backdrop={loader=function() return function(name) local v=index[name] v.pixels=buffer.create(v.w*v.h*4) return v end end}
local workspace={}
local Enum=setmetatable({},{__index=function() return setmetatable({},{__index=function(_,k) return k end}) end})
local function stub() return {} end
local UDim2={fromScale=stub,fromOffset=stub}
local Vector2={new=stub}
local Content={fromObject=stub}
local Color3={fromHex=stub}
local Instance={new=function() return {AbsoluteSize={X=844,Y=390},GetPropertyChangedSignal=signal,Limit={}} end}
'''
script=src[src.index('local playerGui ='):]
test='''
local function frame()
 canvas.AbsolutePosition={X=view.ox,Y=view.oy}
 Run.RenderStepped.fire(.08)
end
frame()
assert(g.loading) g.time=2 frame()
local function press(x,y)
 local obj={UserInputType="Touch",Position={X=view.ox+x*view.scale,Y=view.oy+y*view.scale}}
 Input.InputBegan.fire(obj,false)
 Input.InputEnded.fire(obj)
 frame()
end
local function tap(name,n)
 for _,a in ipairs(g.buttons) do
  if a.cmd==name and (not n or a.a==n) then press(a.x+a.w*.5,a.y+a.h*.5) return end
 end
 error(name)
end
tap("help") tap("lang") tap("sound") tap("close")
assert(g.en and not g.sound)
tap("tab",3) tap("back") tap("start",1)
assert(g.b.n==1)
tap("pick",1)
press(Viewport.project(view,350,245))
assert(g.b.towers[1].x==525 and g.b.towers[1].y==368)
press(Viewport.project(view,350,245))
tap("upgrade")
assert(g.b.towers[1].rank==2)
tap("launch") assert(g.b.running)
tap("guard") assert(g.b.shield>0)
tap("pause") assert(g.b.paused)
tap("map") assert(g.screen=="map" and not g.b)
tap("hq") assert(g.screen=="hq")
tap("equipment",2) tap("inspectKit",4) tap("buyKit",4)
assert(g.profile.tokens==0 and g.profile.kits[1]==4)
tap("mission",6) tap("zombie")
assert(g.b.levelId==6)
model.b.wave=5
tap("launch")
model.b.queue={} model.b.units={}
E.step(model,.05)
event.OnClientEvent.fire(E.view(model))
frame()
assert(g.profile.nightStars[6]==3 and g.profile.tokens==45)
tap("nextNight") assert(g.b.levelId==7)
tap("pause") tap("leaveHQ")
tap("location",-1) tap("mission",1)
tap("equipment",1) tap("browse",1) tap("equipArm",2)
assert(g.profile.arm==2 and g.profile.tokens==15)
tap("location",1) tap("location",-1)
tap("zombie") assert(g.b.zombie and g.b.coins==260)
tap("pick",1) press(Viewport.project(view,180,233))
assert(g.b.towers[1].card==1)
tap("pick",4) press(Viewport.project(view,144,148))
assert(g.b.towers[2].card==4 and g.b.towers[2].hp==380)
tap("launch")
for _,button in ipairs(g.buttons) do assert(button.cmd~="view") end
tap("gas") assert(g.b.gas>0)
tap("pause") tap("zombie") assert(#g.b.towers==0 and g.b.zombie)
tap("pause") tap("leaveHQ") tap("back") tap("start",1) assert(not g.b.zombie)
print("PASS • simulated phone taps, settings, map, store, build, upgrade, wave, shield and pause")
'''
with tempfile.NamedTemporaryFile(mode="w",dir="tests",suffix=".luau") as f:
    f.write(mocks+script+test)
    f.flush()
    subprocess.run(["luau",f.name],check=True)
