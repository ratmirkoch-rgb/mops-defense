(style) => {
  let report = [];
  illuminate = () => map;
  save = () => {};
  details = () => {};
  for (let n = 1; n <= 12; n++) {
    start(n);
    let plans = [
      null,
      [
        [240, 212, 0],
        [320, 207, 1],
        [240, 212, 0],
        [240, 212, 0],
        [191, 152, 0],
        [191, 152, 0],
        [191, 152, 0],
        [320, 207, 1],
        [157, 204, 2],
        [382, 135, 0],
        [382, 135, 0],
        [382, 135, 0],
        [320, 207, 1],
        [270, 140, 0],
        [270, 140, 0],
        [270, 140, 0],
      ],
      [
        [240, 212, 0],
        [320, 207, 1],
        [240, 212, 0],
        [240, 212, 0],
        [146, 188, 2],
        [320, 207, 1],
        [380, 147, 5],
        [380, 147, 5],
        [380, 147, 5],
        [320, 207, 1],
        [201, 166, 5],
        [201, 166, 5],
        [201, 166, 5],
        [272, 134, 5],
        [272, 134, 5],
      ],
    ];
    let plan = plans[style],
      log = [];
    if (n >= 2 && style !== 0) {
      if (style === 2 && n === 4) {
        profile.gold -= 65;
        profile.owned.push(5);
        profile.deck[3] = 5;
      }
      for (let idx = 0; idx < 8; idx++) {
        let cost = (idx + 1) * 40;
        if (own(idx) || profile.gold < cost || addons[idx][1] > n) continue;
        profile.gold -= cost;
        profile.mods.push(idx);
      }
    }
    function build() {
      while (plan.length) {
        let [x, y, type] = plan[0],
          t = spots.find((s) => s.x === x && s.y === y);
        if (t) {
          if (money < upgradePrice(t)) break;
          upgrade(t);
        } else {
          if (money < defs[type][1]) break;
          if (!profile.deck.includes(type) || !free(x, y))
            throw Error("Invalid build " + type + " at " + x + "," + y);
          selected = type;
          place(x, y);
        }
        plan.shift();
      }
    }
    let bh = 0,
      dist = 0;
    for (let j = 1; j <= 3; j++) {
      build();
      launch();
      let k = 0;
      while (running && !over && k++ < 5000) {
        if (units.some((e) => e.cast > 0) && shieldCD <= 0) protect();
        if (k % 40 === 1) build();
        if (
          !cd &&
          (units.length >= 8 || units.some((e) => e.i === 6 && e.s > 207))
        )
          fart();
        let boss = units.find((e) => e.i === 6);
        if (boss) {
          bh = round(boss.h);
          dist = round(boss.s);
        }
        tick(0.04);
      }
      log.push(hp);
      if (over) break;
    }
    report.push([
      n,
      ...log,
      profile.mods.length,
      spots.map((t) => "" + t.level).join(""),
      money,
      bh,
      dist,
    ]);
    if (
      !won ||
      !stars ||
      money < 0 ||
      profile.gold < 0 ||
      (bh === 0 && dist === 0)
    )
      throw Error("Level " + n + " failed: " + JSON.stringify(report));
  }
  return report;
};
