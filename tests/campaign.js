const fs = require("fs"),
  assert = require("node:assert/strict");
const { Battle, B, loadProfile, price, rankCost, required, reward, isBoss } =
  Function(
    ["book", "engine"]
      .map((f) => fs.readFileSync("pc/" + f + ".js", "utf8"))
      .join("\n") +
      ";return {Battle,B,loadProfile,price,rankCost,required,reward,isBoss}",
  )();
const p = loadProfile();
let lost = 0,
  seen = new Set(),
  damage = 0;
function spend(cost, cb) {
  if (p.gold >= cost) {
    p.gold -= cost;
    cb();
  }
}
for (let n = 1; n <= 100; n++) {
  assert.equal(n, p.level);
  for (let [i, l, s] of [
    [23, 26, 3],
    [29, 50, 0],
    [6, 3, 3],
    [9, 12, 2],
  ])
    if (n >= l && required(i) <= n && !p.cards.includes(i))
      spend(price(i), () => {
        p.cards.push(i);
        p.deck[s] = i;
      });
  for (let j = 1; j <= 8; j++)
    if (!p.mods.includes(j) && B.talents[j][2] <= n)
      spend(B.talents[j][3], () => p.mods.push(j));
  if (n > 4 && p.rank < 10 && n >= p.rank * 5 + 1)
    spend(rankCost(p.rank), () => p.rank++);
  if (n >= 91 && p.dog !== 8) spend(B.pugs[8][2], () => (p.dog = 8));
  const gold = p.gold;
  for (let attempt = 1; attempt <= 30; attempt++) {
    const g = new Battle(n, p).prepare();
    function buy() {
      for (let j = 0; j < 18; j++) {
        const k = g.towers.length,
          t = g.towers.at(-1);
        if (t && t.rank < 3 && (k > 1 || n <= 3)) {
          if (!g.improve(t, "upgrade")) return;
        } else {
          let slot = [1, 4, 3, 2, 4, 4, 4, 2, 4, 4][k];
          if (!slot) return;
          if (attempt % 4 === 2 && k === 0) slot = 4;
          if (attempt % 4 === 3 && k === 1) slot = 3;
          if (attempt % 4 === 0 && k === 2) slot = 4;
          let s = [0.19, 0.53, 0.75, 0.27, 0.33, 0.6, 0.21, 0.75, 0.4, 0.13][k];
          if (attempt > 1)
            s = Math.max(
              0.09,
              Math.min(0.76, s + 0.135 * Math.sin(4 * attempt + 3 * k)),
            );
          let { x, y } = g.pos(g.len * s);
          for (let d = 0; d <= 80; d += 20)
            if (g.build(p.deck[slot - 1], Math.floor(x) + d, Math.floor(y)))
              break;
          if (g.towers.length === k) return;
        }
      }
    }
    for (let j = 0; j < 10000 && !g.over; j++) {
      if (!g.running) {
        for (let t of g.towers) if (t.hp < t.max * 0.6) g.improve(t, "repair");
        buy();
        g.launch();
      }
      if (j % 20 === 0) buy();
      for (let e of g.units) {
        seen.add(e.i);
        if (e.cast > 0.1 && e.cast < 1.8) g.protect();
        if (e.target && e.wind < 0.35 && (!isBoss(n) || g.wave < 3))
          g.protect();
      }
      if (g.gas <= 0 && (g.units.length >= 9 || g.units.some((u) => u.i === 7)))
        g.fart();
      if (g.towers.some((t) => t.hp < t.max)) damage++;
      g.step();
    }
    if (g.over === "won") {
      assert.equal(p.gold, gold + reward(n));
      if (n % 5 === 0) console.log(n, g.hp, g.maxHP, attempt);
      break;
    }
    lost++;
    assert.equal(p.gold, gold);
    assert.ok(attempt < 30, "failed at level " + n);
  }
}
assert.equal(p.stars.filter(Boolean).length, 100);
assert.equal(seen.size, 15);
assert.ok(damage > 0);
console.log("PASS: 100 wins, 20 bosses, 15 enemy types. Defeats:", lost);
