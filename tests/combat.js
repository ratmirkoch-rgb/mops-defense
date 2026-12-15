const fs = require("node:fs"),
  assert = require("node:assert/strict");
const { Battle, loadProfile } = Function(
  ["book", "engine"]
    .map((file) => fs.readFileSync("pc/" + file + ".js", "utf8"))
    .join("\n") + ";return {Battle,loadProfile}",
)();
const legacy = loadProfile({
  v: 2,
  stars: [3, 2],
  gold: 50,
  keep: 3,
  mods: [0, 2],
  deck: [2, 0, 5, 3],
  owned: [0, 2, 3, 5],
});
assert.deepEqual(legacy.deck, [3, 1, 6, 4]);
assert.deepEqual(legacy.mods, [1, 3]);
assert.equal(legacy.rank, 2);
assert.equal(legacy.level, 3);
assert.deepEqual(loadProfile(JSON.parse(JSON.stringify(legacy))), legacy);
for (const i of [14, 15]) {
  const p = loadProfile(),
    g = new Battle(9, p);
  const t = g.build(1, 160, Math.round(g.path[0].y) + 35);
  assert.ok(t);
  assert.ok(!g.build(1, t.x, t.y));
  t.cd = 999;
  g.launch();
  g.queue = [];
  const e = g.spawn(i, 160);
  e.hp = e.life = 10000;
  g.step();
  assert.equal(e.target, t);
  assert.ok(g.protect());
  while (e.target) g.step();
  assert.equal(t.hp, t.max);
  assert.ok(t.frozen <= 0);
  g.guard = 0;
  for (let j = 0; j < 6; j++) {
    e.raid = 0;
    e.s = 160;
    e.x = 124;
    e.y = g.path[0].y;
    g.step();
    assert.equal(e.target, t);
    while (e.target) g.step();
    if (!g.towers.length) break;
    assert.ok(t.hp < t.max);
    if (i === 15) assert.ok(t.frozen > 0);
    if (!j) {
      const coins = g.coins,
        cost = g.fixCost(t);
      assert.ok(g.improve(t, "repair"));
      assert.equal(g.coins, coins - cost);
      assert.equal(t.hp, t.max);
    }
  }
  assert.equal(g.towers.length, 0);
  assert.ok(!g.improve(t, "sell"));
  assert.ok(g.build(1, t.x, t.y));
}
for (let i = 1; i <= 30; i++) {
  const p = loadProfile();
  p.deck = [i];
  const g = new Battle(95, p);
  const t = g.build(i, 200, g.path[0].y + 10);
  const target = g.spawn(9, 221);
  g.spawn(7, 205);
  t.shots = g.charge(i) - 1;
  g.shoot(t);
  assert.equal(t.shots, 0);
  assert.ok(target.armor < target.life * 0.44 || target.hp < target.life);
}
for (let n = 5; n <= 100; n += 5) {
  const g = new Battle(n, loadProfile()),
    e = g.spawn(7);
  g.boss(e);
  assert.ok(g.hp < 100);
  const hp = g.hp;
  g.guard = 1;
  g.boss(e);
  assert.equal(g.hp, hp);
}
console.log(
  "PASS: save migration, raids, shielding, repair, rebuilding, 30 cards and all boss attacks",
);
