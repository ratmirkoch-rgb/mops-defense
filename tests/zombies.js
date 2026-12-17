const assert = require("node:assert/strict"),
  fs = require("node:fs");
const NightWatch = new Function(
  ["book", "engine", "zombies"]
    .map((f) => fs.readFileSync("pc/" + f + ".js", "utf8"))
    .join("\n") + ";return NightWatch",
)();
const trial = () => new NightWatch().prepare();
let g = trial();
assert(
  !g.build(1, 180, 222) && !g.build(3, 306, 800) && !g.build(2, 1170, 310),
);
assert.equal(g.coins, 260);
const wall = g.build(4, 206, 246);
assert.equal(wall.y, 222);
assert(!g.build(3, 206, 226));
g.launch();
g.protect();
for (let i = 0; i < 42; i++) g.step();
assert.equal(wall.hp, 205);
for (let i = 0; i < 180; i++) g.step();
assert.equal(g.towers.length, 0);
for (let i = 0; i < 1200; i++) g.step();
assert.equal(g.over, "lost");
g = trial();
for (const [j, pt] of [
  [270, 350],
  [540, 505],
  [360, 479],
  [412, 603],
].entries())
  assert(g.build(j + 1, ...pt));
assert.equal(g.coins, 0);
let boss = false;
for (let w = 1; w <= 5; w++) {
  assert.equal(g.wave, w);
  if (w === 2) assert(g.improve(g.towers[1], "upgrade"));
  if (w === 3) assert(g.improve(g.towers[0], "upgrade"));
  if (w === 4) assert(g.build(2, 557, 280));
  if (w === 5) {
    assert(g.build(3, 595, 655));
    assert(g.build(4, 654, 529));
  }
  g.launch();
  for (let tick = 1; tick <= 3000 && g.running; tick++) {
    if (g.units.length > 9) g.fart();
    if (g.units.some((e) => e.i === 7)) boss = true;
    if (g.units.some((e) => e.cast > 0 && e.cast < 1)) g.protect();
    if (w === 5 && tick === 300) assert(g.improve(g.towers[0], "upgrade"));
    g.step();
  }
  assert(!g.running);
}
assert(boss && g.over === "won" && g.hp > 0);
console.log(
  "PASS: night defense, snapping, barrier damage, loss, 5 waves and Titan",
  g.hp,
  g.coins,
);
