() => {
  const assert = (ok, message) => {
    if (!ok) throw Error(message);
  };
  const setup = (i) => {
    stage = i;
    hp = startHP = 100;
    running = true;
    paused = false;
    over = "";
    mode = "";
    wave = 3;
    shield = shieldCD = gateBurn = gateFrost = 0;
    units = [];
    effects = [];
    pulses = [];
    spots.length = 0;
    profile.mods = [];
    baseTimer = 0;
    fortTimers.fill(0);
    add(6, 120);
    return units[0];
  };
  const bossNames = new Set();
  for (let i = 1; i <= 12; i++) {
    let boss = setup(i);
    bossNames.add(bossSkills[i - 1][0]);
    boss.h *= 0.75;
    boss.ability = 0;
    bossTurn(boss, 0.1);
    assert(hp === 100 && boss.cast > 0, "No warning on level " + i);
    bossTurn(boss, 2.9);
    assert(hp === 100 - bossSkills[i - 1][2], "No damage on level " + i);
    if (i === 3 || i === 11) assert(gateBurn === 3, "Fire");
    if (i === 5) assert(gateFrost === 4, "Ice");
    if (i === 6) assert(boss.guard > 0, "Armor");
    if (i === 10 || i === 12) assert(units.length === 3, "Minions");
    boss = setup(i);
    boss.ability = 0;
    bossTurn(boss, 0.1);
    protect();
    bossTurn(boss, 2.9);
    assert(
      hp === 100 && gateBurn === 0 && units.length === 1,
      "Shield failed " + i,
    );
  }
  assert(bossNames.size === 12, "Boss variety");
  let boss = setup(12);
  boss.s = path.length / 1.5;
  move(boss, 0.04);
  assert(hp === 58 && boss.h > 0 && !over, "Siege begins");
  for (let j = 0; j < 190 && running; j++) move(boss, 0.04);
  assert(hp === 0 && over, "Siege must destroy gate");
  for (let i = 0; i < 10; i++) {
    let e = setup(12);
    add(0, 123);
    add(2, 126);
    let t = { type: i, x: e.x, y: e.y + 26, level: 1, cd: 0, shots: 0 };
    for (let k = 0; k < perks[i][1]; k++) attack(t);
    assert(
      t.shots === 0 &&
        t.flare > 0 &&
        effects.some((a) => a.k === "word" && a.u === perks[i][0]),
      "Weapon " + i,
    );
    if (i === 2) assert(e.stun > 0, "Ice");
    if (i === 4) assert(e.weak > 0, "Poison");
    if (i === 6) assert(e.s < 120, "Tornado");
    if (i === 7) assert(pulses.length === 5, "Lava");
    if (i === 8)
      assert(effects.filter((a) => a.k === "beam").length === 5, "Prism");
    render();
  }
  for (let i = 0; i < 8; i++) {
    let e = setup(12);
    e.s = path.length / 1.5 - 55;
    Object.assign(e, pos(e.s));
    e.guard = 450;
    profile.mods = [i];
    baseTimer = 100;
    wall = 0;
    fortAttack(0.1);
    assert(fortTimers[i] > 0, "Defense " + i);
    if (i === 0) {
      fortAttack(1);
      fortAttack(1);
      assert(e.stun > 0, "Wall");
    }
    if (i === 1) assert(e.burn > 0, "Arrows");
    if (i === 2) assert(e.slow > 0, "Moat");
    if (i === 3)
      assert(
        effects.some((a) => a.k === "blast"),
        "Cannon",
      );
    if (i === 4 || i === 5) assert(e.stun > 0, "Stun");
    if (i === 6) assert(!e.guard && e.weak > 0, "Tank");
    if (i === 7) assert(pulses.length === 6, "Dragon");
    render();
  }
  return true;
};
