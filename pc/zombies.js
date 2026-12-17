// Night watch is a self-contained sortie. Its budget and roster never use campaign upgrades.
// Perspective used only by the location thumbnails in headquarters.
function projectWatch(x, y) {
  const scale = 510 / (2170 - x);
  return [360 + (560 - y) * scale, 101 + 209 * scale];
}
function equipArm(p, i) {
  if (!B.arms[i]) return false;
  if (!p.arms.includes(i)) {
    const price = B.arms[i][1];
    if (p.tokens < price) return false;
    p.tokens -= price;
    p.arms.push(i);
  }
  p.arm = i;
  return true;
}
const infected = {
  // base health, speed, gate damage, melee power
  1: [57, 84, 10, 11],
  2: [37, 142, 8, 7],
  9: [98, 75, 16, 14],
  14: [175, 64, 23, 42],
  7: [1830, 58, 45, 75],
};
function nearestLane(path, x, y) {
  let best = Infinity,
    at;
  for (let j = 1; j < path.length; j++) {
    const p = path[j - 1],
      q = path[j],
      u = q.x - p.x,
      v = q.y - p.y;
    const t = clamp(((x - p.x) * u + (y - p.y) * v) / (u * u + v * v), 0, 1);
    const dx = p.x + t * u,
      dy = p.y + t * v,
      d = Math.hypot(x - dx, y - dy);
    if (d < best) {
      best = d;
      at = {
        x: Math.round(dx),
        y: Math.round(dy),
        s: p.d + t * (q.d - p.d),
        dist: d,
      };
    }
  }
  return at;
}
function buyKit(p, i) {
  const item = B.kits[i];
  if (!item) return false;
  if (!p.kits.includes(i)) {
    if (p.tokens < item.cost) return false;
    p.tokens -= item.cost;
    p.kits.push(i);
  }
  p.loadout[item.slot - 1] = i;
  return true;
}
function nightEnemy(mission, wave, j) {
  if (mission === 2 && j % 2 === 0) return 2;
  if (mission === 3 && j % 4 === 0) return 9;
  if (mission === 4 && j % 7 === 0) return 14;
  if (mission === 5 && j % 4 === 1) return 2;
  if (mission === 6 && j % 6 === 0) return wave < 3 ? 9 : 14;
  if (wave >= 3 && j % 8 === 0) return 14;
  if (wave >= 2 && j % 5 === 0) return 9;
  return j % 3 === 0 ? 2 : 1;
}
class NightWatch extends Battle {
  constructor(sector = 1, arm = 1, mission = 1, kits = []) {
    super(1, { rank: 0, dog: 0, mods: [], deck: [1, 2, 3, 4] });
    this.zombie = true;
    this.sector = sector;
    this.arm = arm;
    this.mission = mission;
    this.levelId = (sector - 1) * 6 + mission;
    this.kits = [0, 0, 0, 0];
    for (const id of kits) {
      if (B.kits[id]) this.kits[B.kits[id].slot - 1] = id;
    }
    this.gear = this.kits.map((id) => B.kits[id] || {});
    this.path = route(B.sectors[sector][1]);
    this.len = this.path.at(-1).d;
    this.earned = this.reload = 0;
    this.ammo = B.arms[arm][4];
    this.cards = B.zCards;
    this.coins = 260;
    this.chat = 0;
  }
  step(dt = 0.05) {
    if (!this.running || this.paused || this.over) return;
    const w = this.wave;
    if (this.reload > 0 && (this.reload -= dt) <= 0)
      this.ammo = B.arms[this.arm][4];
    const repair = this.gear[3].repair;
    if (repair) {
      for (const t of this.towers)
        if (t.card === 4) t.hp = Math.min(t.max, t.hp + dt * repair);
    }
    super.step(dt);
    if (!this.running) {
      if (this.over !== "lost") {
        const pay = (B.sectors[this.sector][5] + this.mission - 1) * (w === 5 ? 3 : 1);
        this.earned += pay;
        this.onTokens?.(pay);
        this.reload = this.attack = 0;
        this.ammo = B.arms[this.arm][4];
      }
    }
  }
  spawn(i, s = 0, child = false) {
    const e = super.spawn(i, s, child);
    e.hp = e.life = Math.floor(
      infected[i][0] *
        B.sectors[this.sector][4] *
        (1 + (this.mission - 1) * 0.045) *
        (i === 7 && this.mission === 6 ? 1.28 : 1) *
        (i === 7 ? 1 : 0.62 + 0.38 * this.wave),
    );
    e.armor = i === 9 ? e.hp * 0.65 : 0;
    return e;
  }
  launch() {
    if (this.running || this.over || this.paused) return;
    const w = this.wave;
    this.running = true;
    this.wait = 0.55;
    const extra = this.mission === 5 ? 10 : this.mission - 1;
    for (let j = 1; j <= 9 + w * 5 + extra; j++) {
      if (w === 5 && j === 14) this.queue.push(7);
      this.queue.push(nightEnemy(this.mission, w, j));
    }
  }
  plot(i, x, y) {
    const a = nearestLane(this.path, x, y);
    if (i > 2) {
      if (a.dist > 92) return;
      x = a.x;
      y = a.y;
    } else if (
      a.dist < 53 ||
      B.lamps[this.sector].some(
        ([u, v]) => Math.abs(x - u) < 46 && Math.abs(y - v) < 72,
      ) ||
      B.sites[this.sector].some(
        ([u, v, w, h]) => Math.abs(x - u) < w && Math.abs(y - v) < h,
      )
    )
      return;
    if (!this.free(x, y)) return;
    return { x, y, s: a.s };
  }
  build(i, x, y) {
    const p = this.plot(i, x, y);
    if (!p) return;
    const t = super.build(i, p.x, p.y);
    if (t) {
      t.s = p.s;
      t.max = t.hp = [0, 115, 115, 80, this.gear[3].hp || 205][i];
    }
    return t;
  }
  range(t) {
    return (this.gear[t.card - 1].range || this.cards[t.card][4]) + (t.card <= 2 ? (t.rank - 1) * 13 : 0);
  }
  fart() {
    if (!this.running || this.gas > 0 || this.paused) return false;
    this.gas = 21;
    for (const e of this.units) {
      this.effect("shot", e.x - 110, e.y - 330, e.x, e.y, "#ff9947", 0.25);
      this.effect("pop", e.x, e.y, 0, 0, "#ff7635", 0.55, 0.18);
      this.hurt(e, 48 + 6 * this.wave, true);
      this.stun(e, 1.3);
    }
    this.onSound?.("shot", 2, 940);
    return true;
  }
  move(e, dt) {
    if (e.hp <= 0) return;
    e.age += dt;
    e.stun -= dt;
    e.melee -= dt;
    e.slow -= dt;
    const [, v, hit, strength] = infected[e.i];
    if (e.i === 7) {
      e.phase = e.hp < e.life * 0.33 ? 2 : e.hp < e.life * 0.66 ? 1 : 0;
      if (e.cast > 0) {
        if ((e.cast -= dt) <= 0) {
          this.damage(18 + 5 * e.phase);
          e.cd = 11;
          this.effect("pop", 1720, 500, 0, 0, "#ff7154", 0.7);
          for (let j = 1; j <= 2 + e.phase; j++)
            this.spawn(2, Math.max(0, e.s - 29 * j), true);
        }
      } else if ((e.cd -= dt) <= 0) e.cast = 2.2;
    }
    if (e.stun > 0) return;
    let wall;
    const trap = this.gear[2];
    for (const t of this.towers) {
      if (t.card === 3 && Math.abs(t.s - e.s) < (trap.range || 56)) {
        e.slow = Math.max(e.slow, trap.slow || 0.35);
        if (trap.corrode) e.armor = Math.max(0, e.armor - dt * trap.corrode);
        const heavy = e.i === 7 || e.i === 14;
        const damage = heavy && trap.heavy ? trap.heavy : trap.damage || 10;
        this.hurt(e, dt * (damage + 6 * (t.rank - 1)), true, true);
        if (e.hp <= 0) return;
      }
      if (t.card === 4 && t.s - e.s >= -4 && t.s - e.s < 46) wall = t;
    }
    if (wall) {
      if (e.melee <= 0) {
        e.melee = 1.05;
        this.effect("pop", wall.x, wall.y - 14, 0, 0, "#ffb945", 0.18);
        if (this.guard <= 0) {
          const barrier = this.gear[3];
          wall.hp -= Math.max(1, strength - (barrier.block || 0));
          if (barrier.reflect) this.hurt(e, barrier.reflect, true);
          wall.flash = 0.18;
          if (wall.hp <= 0) {
            this.towers.splice(this.towers.indexOf(wall), 1);
            if (barrier.blast) {
              this.effect("pop", wall.x, wall.y, 0, 0, "#ff7238", 0.75);
              for (const q of this.units)
                if (Math.abs(q.s - wall.s) < 145) this.hurt(q, barrier.blast);
            }
            this.effect("ruins", wall.x, wall.y, 0, 0, "#ffce87", 1.3);
          }
        }
      }
      return;
    }
    e.s = Math.min(
      this.len,
      e.s +
        v *
          (e.slow > 0 ? (e.i === 7 ? 0.64 : 0.32) : 1) *
          (1 + e.phase * 0.17) *
          dt,
    );
    Object.assign(e, this.pos(e.s));
    if (e.s >= this.len && e.melee <= 0) {
      this.damage(hit);
      e.melee = 2;
      if (e.i !== 7) e.hp = 0;
    }
  }
  shoot(t) {
    if (t.card > 2) return;
    const r = this.range(t),
      d = this.cards[t.card];
    const e = this.units.find(
      (q) => q.hp > 0 && Math.hypot(q.x - t.x, q.y - t.y) <= r,
    );
    if (!e) return;
    const kit = this.gear[t.card - 1];
    t.cd = (kit.interval || d[6]) / (1 + 0.1 * (t.rank - 1));
    const mortar = t.card === 2;
    const radius = kit.radius || (mortar ? 94 : 0);
    const power = (kit.damage || d[5]) * (1 + 0.77 * (t.rank - 1));
    this.onSound?.("shot", mortar ? 2 : 6, t.x);
    this.effect(
      "shot",
      t.x,
      t.y - 40,
      e.x,
      e.y - 12,
      mortar ? "#ff8b38" : "#fff7ac",
      mortar ? 0.26 : 0.11,
    );
    if (mortar) this.effect("pop", e.x, e.y - 8, 0, 0, "#ff9b37", 0.47, 0.19);
    this.strike(e, kit, power);
    if (!radius) return;
    let hits = 1;
    for (const q of this.units) {
      if (q === e || q.hp <= 0 || Math.abs(q.s - e.s) >= radius) continue;
      this.strike(q, kit, power);
      if (kit.limit)
        this.effect("shot", e.x, e.y - 12, q.x, q.y - 12, "#90faff", 0.14);
      if (++hits === kit.limit) break;
    }
  }
  strike(q, kit, power) {
    this.hurt(q, power, kit.pierce);
    if (kit.slow) q.slow = Math.max(q.slow, kit.slow);
    if (kit.stun) this.stun(q, kit.stun);
  }
  defend() {
    if (this.attack > 0 || this.reload > 0) return;
    const target = this.units.find((q) => q.hp > 0 && this.len - q.s < 270);
    if (!target) return;
    const [, , damage, interval, , reload] = B.arms[this.arm];
    this.attack = interval;
    if (--this.ammo === 0) this.reload = reload;
    this.onSound?.("shot", [0, 6, 12, 2, 14, 12, 10][this.arm], 1750);
    this.effect("shot", 1715, 435, target.x, target.y - 16, "#ffeb94", 0.13);
    this.hurt(target, damage, this.arm === 4);
    if (this.arm !== 3 && this.arm !== 6) return;
    const explosive = this.arm === 6;
    if (explosive)
      this.effect("pop", target.x, target.y - 8, 0, 0, "#ff9b37", 0.47, 0.19);
    let extra = 0;
    for (const q of this.units) {
      if (q === target || q.hp <= 0) continue;
      if (Math.hypot(q.x - target.x, q.y - target.y) >= (explosive ? 122 : 70)) continue;
      this.hurt(q, damage);
      if (!explosive && ++extra === 4) break;
    }
  }
}
