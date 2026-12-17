// Standalone Canvas tests. Install @napi-rs/canvas to run without a browser.
const { createCanvas, GlobalFonts } = require("@napi-rs/canvas");
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const page = fs.readFileSync("index.html", "utf8");
const js = page.split("<script>")[1].split("</script>")[0];
GlobalFonts.register(
  Buffer.from(page.match(/base64,([A-Za-z0-9+/=]+)/)[1], "base64"),
  "Russo",
);
const canvas = createCanvas(1, 1);
const storage = new Map();
const context = vm.createContext({
  document: {
    createElement: () => createCanvas(1, 1),
    querySelector: () => canvas,
    addEventListener() {},
    documentElement: {},
  },
  window: {},
  localStorage: {
    getItem: (key) => storage.get(key),
    setItem: (key, v) => storage.set(key, v),
  },
  navigator: { maxTouchPoints: 5 },
  matchMedia: () => ({ matches: false }),
  requestAnimationFrame() {},
  console,
  innerWidth: 390,
  innerHeight: 844,
  devicePixelRatio: 1,
});
canvas.style = {};
canvas.getBoundingClientRect = () => ({
  left: 0,
  top: 0,
  width: context.innerWidth,
  height: context.innerHeight,
});
canvas.setPointerCapture = () => {};
function run(code) {
  return vm.runInContext(code, context);
}
function shot(name) {
  run("render()");
  if (process.env.SHOTS)
    fs.writeFileSync(
      process.env.SHOTS + "/" + name + ".png",
      canvas.toBuffer("image/png"),
    );
  assert.ok(
    run("buttons.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=W+1&&b.y+b.h<=H+1)"),
    name + " button outside screen",
  );
}
function resize(w, h) {
  context.innerWidth = w;
  context.innerHeight = h;
  run("resized();render()");
}
function finger(action, x, y, id = 1) {
  canvas["onpointer" + action]({
    clientX: (x * context.innerWidth) / run("W"),
    clientY: (y * context.innerHeight) / run("H"),
    pointerId: id,
    button: 0,
    pointerType: "touch",
  });
}
function tap(x, y) {
  finger("down", x, y);
  finger("up", x, y);
}
run(js);
assert.ok(run("profile.quality===1&&!profile.lights"));
shot("map");
for (const screen of ["shop", "pets", "keep", "deck"]) {
  run("go('" + screen + "')");
  shot(screen);
}
run('go("map");openOverlay("settings")');
shot("settings");
run('back();openOverlay("help")');
shot("help");
run("back()");
resize(360, 640);
shot("small");
let h = run("H");
tap(344, h - 37);
assert.equal(run("scene"), "battle");
shot("battle");
const [a, b] = run("screenPoint(420,413)");
tap(46, h - 99);
assert.ok(run("selected===1"));
tap(a, b);
assert.ok(
  run(
    "game.towers.length===1&&Math.abs(game.towers[0].x-420)<=3&&Math.abs(game.towers[0].y-413)<=2",
  ),
);
tap(a, b - 10);
assert.ok(run("focus===game.towers[0]"));
shot("tower");
tap(77, run("H") - 160);
assert.equal(run("game.towers[0].rank"), 2);
tap(51, h - 99);
const count = run("game.towers.length");
finger("down", 132, 232, 1);
finger("down", 212, 320, 2);
finger("move", 105, 190, 1);
finger("move", 244, 351, 2);
finger("up", 105, 190, 1);
finger("up", 244, 351, 2);
assert.ok(run("camera.z>1.45&&game.towers.length===" + count));
shot("pinch");
tap(363, 112);
assert.ok(run("camera.z===1"));
tap(210, h - 33);
assert.ok(run("game.running"));
tap(52, h - 30);
tap(357, h - 30);
assert.ok(run("game.gas>0&&game.guard>0"));
run("for(let i=0;i<35;i++)update(.05)");
shot("fight");
resize(844, 390);
assert.ok(run("!portrait&&game.towers.length===1&&game.running"));
shot("horizontal");
run("window.onblur()");
assert.equal(run("mode"), "pause");
resize(390, 844);
shot("pause");
run("back();start(1);render()");
h = run("H");
finger("down", 47, h - 91);
finger("move", 177, 347);
finger("up", 177, 347);
assert.ok(run("game.towers.length===1&&selected===0"));
shot("drag");
for (const [w, height] of [
  [320, 568],
  [393, 852],
  [412, 720],
  [768, 1024],
  [932, 430],
]) {
  resize(w, height);
  run('go("map")');
  shot("map" + w);
  for (let chapter = 0; chapter < 10; chapter++) {
    run("chooseChapter(" + chapter + ");render()");
    assert.ok(
      run(
        "nodes.every(([x,y],i)=>{mouse=[x,y];const q=hit();if(!q)return false;q.fn();return level===chapter*10+i+1})",
      ),
    );
  }
}
console.log(
  "PASS: map, 100 markers, menus, tap, drag, pinch, abilities, rotation, pause",
);

for (const [w, height] of [
  [390, 844],
  [844, 390],
]) {
  resize(w, height);
  run('go("map");render()');
  const tapButton = (query) =>
    tap(
      ...run(
        "(()=>{const q=buttons.find(b=>" +
          query +
          ");return [q.x+q.w/2,q.y+q.h/2]})()",
      ),
    );
  const before = run("JSON.stringify(profile)");
  tapButton("b.zombie");
  assert.equal(run("scene"), "hq");
  tapButton('b.watch==="deploy"');
  assert.ok(run("game.zombie&&game.coins===260"));
  tapButton("b.card===1");
  tap(...run("screenPoint(270,350)"));
  tapButton("b.card===4");
  tap(...run("screenPoint(412,603)"));
  assert.ok(run("game.towers.length===2&&game.coins===150"));
  run("advance();for(let j=0;j<20;j++)update(.05);render()");
  shot("night" + w);
  run('mode="pause";render();back();go("map");render()');
  assert.equal(run("JSON.stringify(profile)"), before);
}
console.log("PASS: zombie button and placement in portrait and landscape");
