// The simulation runs at a fixed step and is independent of the screen size.
const zone = (n) => Math.floor((n - 1) / 10),
  isBoss = (n) => n % 5 === 0,
  reward = (n) => 40 + Math.floor(n * 1.6) + (isBoss(n) ? 65 : 0),
  price = (i) => (i < 5 ? 0 : 20 + B.cards[i][2] ** 2 * 17 + i * 4),
  required = (i) =>
    i <= 10
      ? Math.max(1, i - 3)
      : [0, 1, 4, 11, 24, 43][B.cards[i][2]] + ((i - 11) % 5) * 2,
  rankCost = (k) => 50 + k * 45,
  clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function loadProfile(old) {
  const p = {
    v: 4,
    tokens: 30,
    arms: [1],
    arm: 1,
    sector: 1,
    mission: 1,
    nightStars: Array(18).fill(0),
    kits: [],
    loadout: [0, 0, 0, 0],
    stars: Array(100).fill(0),
    rank: 0,
    skin: 1,
    level: 1,
    mods: [],
    gold: 0,
    dog: 1,
    dogs: [1],
    hat: 1,
    scarf: 1,
    cards: [1, 2, 3, 4],
    deck: [1, 2, 3, 4],
    quality: 3,
    res: 0,
    lights: true,
    particles: true,
    sound: true,
    full: true,
    limit: 60,
  };
  if (old?.stage >= 1 && old.stage <= 5 && !old.v) {
    old = {
      v: 2,
      keep: clamp(old.keep || 1, 1, 5),
      gold: clamp(old.money || 0, 0, 160),
      stars: Array(5)
        .fill(0)
        .fill(1, 0, old.stage - 1),
    };
  }
  if (!old || ![2, 4].includes(old.v)) return p;
  if (old.language === "ru" || old.language === "en") p.language = old.language;
  const prev = old.v === 2;
  const list = (a, b, shift = 0) => [
    ...new Set(
      (Array.isArray(a) ? a : [])
        .map((i) => i + shift)
        .filter((i) => Number.isInteger(i) && i > 0 && i <= b),
    ),
  ];
  if (Number.isInteger(old.tokens)) p.tokens = clamp(old.tokens, 0, 99999999);
  p.arms = [...new Set([1, ...list(old.arms, 6)])];
  if (p.arms.includes(old.arm)) p.arm = old.arm;
  if (Number.isInteger(old.sector)) p.sector = clamp(old.sector, 1, 3);
  if (Number.isInteger(old.mission)) p.mission = clamp(old.mission, 1, 6);
  p.kits = list(old.kits, B.kits.length - 1);
  // Profiles from 5.4 had a single automatic replacement per slot.
  for (const id of p.kits) {
    const slot = B.kits[id].slot - 1;
    if (!p.loadout[slot] || old.loadout?.[slot] === id) p.loadout[slot] = id;
  }
  p.nightStars = p.nightStars.map((_, i) =>
    clamp(Math.floor(+old.nightStars?.[i] || 0), 0, 3),
  );
  p.gold = clamp(Math.floor(+old.gold || 0), 0, 99999999);
  p.stars = p.stars.map((_, i) =>
    clamp(Math.floor(+old.stars?.[i] || 0), 0, 3),
  );
  const first = p.stars.findIndex((s) => !s);
  p.level = first === -1 ? 100 : first + 1;
  p.rank = clamp(Math.floor(prev ? old.keep - 1 : old.rank) || 0, 0, 10);
  p.skin = clamp(Math.floor(old.skin) || p.rank + 1, 1, p.rank + 1);
  p.cards = list(
    [...p.cards, ...list(prev ? old.owned : old.cards, 30, +prev)],
    30,
  );
  const deck = list(old.deck, 30, +prev);
  if (deck.length === 4 && deck.every((i) => p.cards.includes(i)))
    p.deck = deck;
  p.mods = list(old.mods, 8, +prev);
  p.dogs = list([1, ...list(old.dogs, 8)], 8);
  if (p.dogs.includes(old.dog)) p.dog = old.dog;
  for (let k of ["hat", "scarf"])
    if (Number.isInteger(old[k])) p[k] = clamp(old[k], 1, 7);
  for (let k of ["lights", "particles", "full", "sound"])
    if (typeof old[k] === "boolean") p[k] = old[k];
  if (prev) p.sound = !old.mute;
  if ([0, 1, 2, 3].includes(old.quality)) p.quality = old.quality;
  if ([0, 720, 900, 1080, 1440, 2160].includes(old.res)) p.res = old.res;
  if ([30, 60, 90, 120, 144, 0].includes(old.limit)) p.limit = old.limit;
  return p;
}
function route(n) {
  const pts = [];
  function point(x, y) {
    const p = pts.at(-1);
    pts.push({ x, y, d: p ? p.d + Math.hypot(x - p.x, y - p.y) : 0 });
  }
  function bend(a, b, c, d, x, y) {
    let p = pts.at(-1);
    for (let j = 1; j <= 28; j++) {
      let t = j / 28,
        r = 1 - t;
      point(
        r ** 3 * p.x + 3 * r * r * t * a + 3 * r * t * t * c + t ** 3 * x,
        r ** 3 * p.y + 3 * r * r * t * b + 3 * r * t * t * d + t ** 3 * y,
      );
    }
  }
  const z = zone(n) + 1,
    low = 675 + ((n * 23) % 145),
    high = 205 + ((n * 17) % 130),
    y = z % 2 ? high : low,
    m = z % 2 ? low : high;
  point(-36, y);
  bend(200, y, 216, y, 270, y);
  bend(465, y, 250, m, 510, m);
  bend(780, m, 552, y, 820, y);
  if (z % 3 === 0) {
    bend(1100, y, 795, m, 1130, m);
    bend(1410, m, 1120, y, 1395, y);
    bend(1570, y, 1430, 560, 1660, 560);
  } else {
    let end = 485 + ((n * 9) % 160);
    bend(1080, y, 880, m, 1160, m);
    bend(1420, m, 1190, end, 1440, end);
    bend(1570, 560, 1580, 560, 1660, 560);
  }
  point(1750, 560);
  return pts;
}
class Battle {
  constructor(n, p) {
    this.n = n;
    this.p = p;
    this.cards = B.cards;
    this.path = route(n);
    this.len = this.path.at(-1).d;
    this.maxHP = this.hp = 100 + 14 * p.rank;
    this.coins =
      110 + Math.floor(8 * n + 48 * Math.sqrt(n)) + (p.dog === 4 ? 30 : 0);
    this.wave = 1;
    this.towers = [];
    this.units = [];
    this.queue = [];
    this.mods = Array(9).fill(0);
    this.guard =
      this.shieldCD =
      this.gas =
      this.haste =
      this.freeze =
      this.fire =
      this.attack =
      this.wall =
      this.elapsed =
      this.id =
        0;
    this.over = "";
    this.running = this.paused = false;
    this.speed = 1;
    this.fx = [];
    this.reward = 0;
    this.chat = 0;
    this.say("start");
  }
  pos(s) {
    let a = 0,
      b = this.path.length - 1;
    while (b - a > 1) {
      let i = (a + b) >> 1;
      if (this.path[i].d <= s) a = i;
      else b = i;
    }
    const p = this.path[a],
      q = this.path[b],
      t = clamp((s - p.d) / (q.d - p.d), 0, 1);
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
  }
  say(key) {
    this.speech = key;
    this.chat = 3;
  }
  effect(kind, x, y, u = 0, v = 0, col = "#fff4c5", life = 0.28, delay = 0) {
    if (this.fx.length < 150)
      this.fx.push({ kind, x, y, u, v, col, life, t: -delay });
  }
  spawn(i, s = 0, child = false) {
    let n = this.n,
      hp = Math.floor(
        B.enemy[i][2] *
          (1.12 + 0.111 * n + 0.17 * this.wave) *
          (child ? 0.43 : 1),
      );
    if (!isBoss(n) && n > 10)
      hp = Math.floor(hp * (1 + Math.min(0.38, (n - 10) * 0.006)));
    if (i === 7) {
      hp = Math.floor(720 + n * 106 + n * n * 0.3);
      this.say("boss");
    }
    let e = {
      i,
      id: ++this.id,
      ...this.pos(s),
      s,
      hp,
      life: hp,
      child,
      slow: 0,
      stun: 0,
      burn: 0,
      dot: 0,
      weak: 0,
      fear: 0,
      armor: i === 9 ? hp * 0.44 : 0,
      phase: 0,
      cd: 3.5,
      cast: 0,
      age: 0,
      melee: 0,
      raid: 0,
      wind: 0,
    };
    this.units.push(e);
    return e;
  }
  prepare() {
    for (let j = 0; j < 4; j++)
      this.spawn(this.n > 8 && !j ? 9 : 1, 146 - j * 40);
    return this;
  }
  launch() {
    if (this.paused || this.running || this.over) return;
    this.running = true;
    let { n, wave: w } = this;
    const order = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 6],
      cap = Math.min(order.length, 3 + Math.floor(n / 3) + w),
      count = 10 + w * 3 + Math.floor(n * 0.18) + (isBoss(n) ? 3 : 0);
    for (let j = 1; j <= count; j++) {
      let i = order[(j * 13 + Math.floor(j / 4) + n + w) % cap];
      if (j % 6 === 0) i = order[Math.min(cap, 4 + zone(n)) - 1];
      if (n > 15 && j % 9 === 0) i = 9;
      if (j < count && n >= 3 && j === 8 && w >= 2) i = 14;
      if (
        j < count &&
        n >= 9 &&
        (j === 12 || (n > 36 && j === 21 && !isBoss(n)))
      )
        i = 15;
      if (n >= 25 && j === 4 && !isBoss(n)) i = 14;
      this.queue.push(i);
    }
    if (isBoss(n) && w === 3)
      this.queue.splice(Math.floor(count * 0.57) - 1, 0, 7);
    this.wait = 0.45;
  }
  free(x, y) {
    return (
      x >= 38 &&
      y >= 138 &&
      x <= 1882 &&
      y <= 925 &&
      !(x > 1510 && y > 295 && y < 722) &&
      !this.towers.some((t) => Math.abs(t.x - x) < 72 && Math.abs(t.y - y) < 88)
    );
  }
  build(i, x, y) {
    if (
      !this.free(x, y) ||
      !this.p.deck.includes(i) ||
      this.coins < this.cards[i][3] ||
      this.over ||
      this.paused
    )
      return;
    let cost = this.cards[i][3];
    this.coins -= cost;
    const t = {
      x,
      y,
      card: i,
      rank: 1,
      paid: cost,
      shots: 0,
      frozen: 0,
      rapid: 0,
      cd: 0,
      hp: 110,
      max: 110,
      flash: 0,
    };
    this.towers.push(t);
    this.say("build");
    return t;
  }
  upCost(t) {
    return Math.floor(this.cards[t.card][3] * t.rank * 0.81);
  }
  fixCost(t) {
    return Math.ceil((t.max - t.hp) * 0.16);
  }
  improve(t, action) {
    if (!this.towers.includes(t) || this.over || this.paused) return false;
    if (action === "sell") {
      this.coins += Math.floor((t.paid * 0.65 * t.hp) / t.max);
      this.towers.splice(this.towers.indexOf(t), 1);
      return true;
    }
    const repair = action === "repair",
      cost = repair ? this.fixCost(t) : this.upCost(t);
    if (cost > this.coins || (!repair && t.rank === 3) || !cost) return false;
    this.coins -= cost;
    if (!repair) {
      t.rank++;
      t.paid += cost;
      t.max += 60;
      this.say("upgrade");
    }
    t.hp = t.max;
    this.effect("repair", t.x, t.y - 50, 0, 0, "#92ff98", 0.65);
    return true;
  }
  protect() {
    if (!this.running || this.shieldCD > 0 || this.paused) return false;
    this.guard = this.p.dog === 3 ? 3.8 : 2.8;
    this.shieldCD = this.p.dog === 6 ? 8.8 : 10;
    this.fire = this.freeze = 0;
    this.say("shield");
    return true;
  }
  fart() {
    if (!this.running || this.paused || this.gas > 0) return false;
    this.gas = 21 - 0.45 * this.p.rank;
    this.say("gas");
    this.effect("gas", 1700, 520, 0, 0, "#97e24c", 1.75);
    for (const e of [...this.units]) {
      e.fear = e.i === 7 ? 0.48 : this.p.dog === 1 ? 2.45 : 1.95;
      this.hurt(e, 35 + 5 * this.p.rank + 4 * this.wave);
    }
    return true;
  }
  hurt(e, d, pierce = false, periodic = false) {
    if (e.hp <= 0) return;
    if (!periodic && d > 0) {
      const contact =
        !pierce && e.armor > 0
          ? "shield"
          : e.i === 7 || e.i === 6 || e.i === 14
            ? "heavy"
            : "impact";
      this.onSound?.(contact, e.i, e.x, this.flightTime || 0);
    }
    if (e.weak > 0) d *= 1.55;
    if (!pierce && e.armor > 0) {
      let stop = Math.min(d, e.armor);
      d -= stop;
      e.armor -= stop;
    }
    e.hp -= d;
    if (e.hp <= 0) {
      this.onDefeat?.(e);
      if (!e.child) this.coins += e.i === 7 ? 12 : e.life > 450 ? 5 : 3;
      this.effect("pop", e.x, e.y, 0, 0, "#ffe47d", 0.28, this.flightTime);
      if (e.i === 13 && !e.child) {
        this.spawn(2, e.s, true);
        this.spawn(2, Math.max(0, e.s - 26), true);
      }
    }
  }
  damage(d) {
    if (this.guard > 0) return false;
    this.hp = Math.max(0, this.hp - d);
    this.say("hit");
    this.effect("dmg", 1750, 403, d, 0, "#ff6745", 0.85);
    if (!this.hp) {
      this.over = "lost";
      this.running = false;
    }
    return true;
  }
  boss(e) {
    const k = this.n / 5;
    this.effect("bolt", e.x, e.y - 68, 1750, 505, "#ff4c84");
    if (!this.damage(Math.floor(17 + k * 1.6 + e.phase * 5))) return;
    if ([1, 7, 18].includes(k)) e.s += 96;
    if ([2, 6, 11, 18].includes(k))
      for (let t of this.towers)
        if (k === 6 || Math.hypot(t.x - e.x, t.y - e.y) < 330) t.frozen = 2.1;
    if ([3, 15, 17, 20].includes(k)) this.fire = 4;
    if ([4, 8, 14, 20].includes(k))
      for (let j = 1; j <= 3; j++)
        this.spawn(k === 4 ? 3 : 11, e.s - j * 26, true);
    if ([5, 13].includes(k)) e.armor = e.life * 0.095;
    if ([7, 9, 16, 20].includes(k)) this.haste = 4;
    if ([10, 19].includes(k)) e.hp = Math.min(e.life, e.hp + e.life * 0.07);
    if ([12, 13, 19].includes(k)) this.freeze = 5;
    if (k === 15) this.damage(10);
  }
  raid(e, dt) {
    const melee = e.i === 14;
    e.raid -= dt;
    if (e.fear > 0 || e.stun > 0 || e.raid > 0) {
      e.target = null;
      return false;
    }
    if (!this.towers.includes(e.target)) {
      let best = melee ? 106 : 187;
      e.target = null;
      for (let t of this.towers) {
        const dist = Math.hypot(t.x - e.x, t.y - e.y);
        if (dist < best) {
          best = dist;
          e.target = t;
        }
      }
      if (!e.target) return false;
      e.wind = melee ? 1.25 : 1.6;
    }
    if ((e.wind -= dt) > 0) return melee;
    const t = e.target;
    this.effect(
      "bolt",
      e.x,
      e.y - 24,
      t.x,
      t.y - 45,
      this.guard > 0 ? "#6efafa" : melee ? "#ff9a43" : "#ec69ff",
    );
    if (this.guard <= 0) {
      const d = (melee ? 43 : 25) + Math.floor(this.n * 0.18);
      t.hp -= d;
      t.flash = 0.38;
      this.effect("dmg", t.x, t.y - 70, d, 0, "#ff623a", 0.8);
      if (!melee) t.frozen = 1.25;
      if (t.hp <= 0) {
        this.towers.splice(this.towers.indexOf(t), 1);
        this.effect("ruins", t.x, t.y, 0, 0, "#f79c42", 2);
        this.say("ruins");
      }
    }
    e.raid = melee ? 0.65 : 3.5;
    e.target = null;
    return false;
  }
  move(e, dt) {
    if (e.hp <= 0) return;
    e.age += dt;
    for (let k of ["slow", "stun", "weak", "fear", "cd", "melee"]) e[k] -= dt;
    if (e.burn > 0) {
      e.burn -= dt;
      this.hurt(e, e.dot * dt * (this.p.dog === 2 ? 1.35 : 1), false, true);
      if (e.hp <= 0) return;
    } else e.dot = 0;
    let i = e.i;
    if (e.elite && this.n >= 7) {
      if (e.cast > 0) {
        e.cast -= dt;
        if (e.cast <= 0) {
          this.effect("bolt", e.x, e.y, 1750, 500, "#ff784c");
          this.damage(13 + Math.floor(this.n * 0.21) + this.wave);
          e.volley = this.n >= 36 ? 15 : Infinity;
        }
      } else if (e.age >= e.volley) {
        e.cast = 2.4;
        e.volley = Infinity;
        e.age = 0;
      }
    }
    if (i === 7) {
      if (e.phase < 2 && e.hp <= (e.life * (2 - e.phase)) / 3) {
        e.phase++;
        e.armor = Math.max(e.armor, e.life * (0.035 + this.n * 0.00035));
        for (let j = 1; j <= 2 + e.phase; j++)
          this.spawn(e.phase === 1 ? 9 : 10, e.s - j * 25, true);
        this.say("boss");
      }
      if (e.cast > 0) {
        e.cast -= dt;
        if (e.cast <= 0) {
          this.boss(e);
          e.cd = 8.9 - e.phase * 0.95 - this.n * 0.012;
        }
      } else if (e.cd <= 0) {
        e.cast = 2.35;
        e.cd = 99;
      }
    } else if (i === 8 && e.cd <= 0) {
      e.cd = 4;
      for (let q of this.units)
        if (q.hp > 0 && q.i !== 7 && Math.abs(q.s - e.s) < 100)
          q.hp = Math.min(q.life, q.hp + q.life * 0.12);
    } else if (i === 12 && e.cd <= 0) {
      e.cd = 4.5;
      for (let t of this.towers)
        if (Math.hypot(t.x - e.x, t.y - e.y) < 112) t.frozen = 0.95;
    }
    if (i >= 14 && this.raid(e, dt)) return;
    let v = B.enemy[i][3] * (1 + 0.0038 * this.n);
    if (i === 7) v *= 1 + e.phase * 0.18;
    if (
      (i === 10 && e.hp < 0.5 * e.life) ||
      (i === 11 && e.age % 3 < 0.8) ||
      this.haste > 0
    )
      v *= 1.45;
    if (e.slow > 0 && i !== 12) v *= i === 7 ? 0.85 : 0.5;
    if (this.p.mods.includes(3) && e.s > this.len - 150)
      v *= i === 7 ? 0.81 : 0.58;
    if (e.fear > 0) v = -62;
    else if (e.stun > 0) v = 0;
    e.s = clamp(e.s + v * dt, 0, this.len);
    Object.assign(e, this.pos(e.s));
    if (e.s >= this.len) {
      if (i === 7) {
        if (e.melee <= 0) {
          e.melee = 2.15;
          this.damage(42 + Math.floor(this.n * 0.5));
        }
      } else {
        e.hp = 0;
        this.damage(B.enemy[i][4] + Math.floor(this.n / 14));
      }
    }
  }
  stun(e, t) {
    e.stun = Math.max(e.stun, t * (e.i === 7 ? 0.14 : 1));
  }
  ignite(e, d) {
    e.dot = Math.max(e.dot, d);
    e.burn = 2.7;
  }
  push(e, d) {
    e.s = Math.max(0, e.s - d * (e.i === 7 ? 0.09 : 1));
  }
  range(t) {
    return (
      (B.cards[t.card][4] + (t.rank - 1) * 13) * (this.p.dog === 7 ? 1.1 : 1)
    );
  }
  charge(i) {
    return B.cards[i][7] - (this.p.dog === 8 ? 1 : 0);
  }
  shoot(t) {
    let r = this.range(t),
      i = t.card,
      a = B.cards[i],
      targets = this.units.filter(
        (e) => e.hp > 0 && (e.x - t.x) ** 2 + (e.y - t.y) ** 2 <= r * r,
      );
    if (!targets.length) return;
    const e = targets[0],
      d = a[5] * (1 + (t.rank - 1) * 0.77),
      col = "#" + B.colors[a[2]];
    t.cd = (a[6] / (1 + (t.rank - 1) * 0.1)) * (t.rapid > 0 ? 0.55 : 1);
    const surge = ++t.shots >= this.charge(i);
    if (surge) {
      t.shots = 0;
      this.effect("surge", t.x, t.y - 74, i, 0, col, 0.83);
    }
    this.onSound?.("shot", i, t.x);
    this.effect("shot", t.x, t.y - 42, e.x, e.y - 10, col, 0.2);
    if ([4, 13, 18].includes(i)) {
      for (
        let j = 0;
        j < (surge ? targets.length : Math.min(targets.length, 3));
        j++
      ) {
        let q = targets[j];
        if (surge && i === 18) q.armor = 0;
        if (surge && i === 13) this.ignite(q, d);
        if (j)
          this.effect(
            "bolt",
            targets[j - 1].x,
            targets[j - 1].y,
            q.x,
            q.y,
            col,
          );
        this.hurt(q, d * (surge ? 1.65 : 0.81));
      }
      return;
    }
    const splash =
      {
        2: 58,
        3: 49,
        5: 56,
        7: 55,
        8: 46,
        10: 69,
        15: 53,
        17: 56,
        21: 55,
        24: 54,
        25: 48,
        26: 48,
      }[i] || 0;
    for (let q of targets)
      if (q === e || Math.abs(q.s - e.s) < splash * (surge ? 1.7 : 1)) {
        if (i === 3 || i === 16) q.slow = 1.6;
        if (i === 7) this.push(q, 14);
        if ([5, 8, 21, 26].includes(i)) this.ignite(q, d * 0.42);
        this.hurt(q, d * (i === 9 && q.i === 7 ? 2 : 1), i === 6);
      }
    if (!surge) return;
    this.effect("pop", e.x, e.y, 0, 0, col);
    if (i === 12) t.rapid = 2;
    if (i === 29) {
      let q = targets.reduce((x, y) => (x.hp >= y.hp ? x : y));
      this.hurt(q, d * 6, true);
      this.effect("bolt", t.x, t.y, q.x, q.y, col);
      return;
    }
    if (i === 1 || i === 9) {
      for (let j = 0; j < (i === 1 ? 3 : 5); j++)
        this.hurt(targets[j] || e, d * 0.64);
      return;
    }
    targets.forEach((q, j) => {
      if (q.hp <= 0) return;
      const near = Math.abs(q.s - e.s) < 105;
      if (i === 2 && near) {
        this.stun(q, 0.85);
        this.hurt(q, d);
      }
      if (i === 3 && near) {
        this.stun(q, 2);
        this.hurt(q, d);
      }
      if ([5, 20].includes(i) && near) {
        q.weak = 4;
        this.hurt(q, d);
      }
      if (i === 6 && !j) this.hurt(q, d * 2, true);
      if (i === 7 && near) {
        this.push(q, 62);
        this.hurt(q, d);
      }
      if ([8, 26].includes(i) && near) {
        this.ignite(q, d * (i === 8 ? 1.3 : 0.65));
        this.hurt(q, d);
      }
      if (i === 10 && Math.abs(q.s - e.s) < 150) this.hurt(q, d * 1.2);
      if (i === 11 && j < 3) {
        this.stun(q, 1.1);
        this.hurt(q, d);
      }
      if (i === 14 && (q === e || j === targets.length - 1))
        this.hurt(q, d * 2.3);
      if (i === 15) {
        this.stun(q, 1.15);
        this.hurt(q, d);
      }
      if (i === 16) {
        q.slow = 3;
        q.weak = 2;
      }
      if (i === 17 && near) {
        this.push(q, 44);
        this.stun(q, 0.6);
        this.hurt(q, d);
      }
      if (i === 19 && j < 6) this.hurt(q, d * 1.5);
      if (i === 21 && near) {
        this.hurt(q, d * 1.5);
        if (q.hp <= 0) this.hp = Math.min(this.maxHP, this.hp + 3);
      }
      if (i === 22 && Math.abs(q.s - e.s) < 135) this.hurt(q, d * 2.5);
      if (i === 23 && (q === e || q.i === 7))
        this.hurt(q, d * (q.i === 7 ? 4 : 2), true);
      if (i === 24) this.hurt(q, d * 2);
      if (i === 25) {
        this.push(q, 50);
        this.hurt(q, d * 1.3);
      }
      if (i === 27 && !j) {
        this.push(q, 160);
        this.hurt(q, d * 2);
      }
      if (i === 28) {
        this.stun(q, 1.7);
        this.hurt(q, d);
      }
      if (i === 30)
        this.hurt(
          q,
          q.hp < q.life * 0.3 && q.i !== 7 ? q.hp + q.armor : d * 1.3,
        );
    });
  }
  defend(dt) {
    if (this.freeze > 0) return;
    const rank = this.p.rank;
    if (this.attack <= 0) {
      let e = this.units.find(
        (q) => q.hp > 0 && this.len - q.s <= 177 + rank * 9,
      );
      if (e) {
        this.attack = 0.7 / (1 + 0.08 * rank);
        this.onSound?.("shot", 1, 1750);
        this.hurt(e, 16 + rank * 10);
        this.effect("shot", 1750, 450, e.x, e.y, "#ffe077");
      }
    }
    this.flightTime = 0;
    for (let i of this.p.mods) {
      if ((this.mods[i] -= dt) > 0) continue;
      let a = B.talents[i],
        first;
      for (let q of this.units) {
        if (q.hp <= 0 || this.len - q.s > a[5]) continue;
        if (!first) {
          first = q;
          this.onSound?.("shot", [0, 1, 8, 7, 2, 1, 10, 2, 8][i], 1695);
          this.mods[i] = a[7];
          this.effect(
            "bolt",
            1695,
            500,
            q.x,
            q.y,
            i === 8 ? "#ff6437" : "#71defa",
          );
        }
        if (i === 1 && ++this.wall % 3 === 0) this.stun(q, 1.3);
        if (i === 2) this.ignite(q, 23);
        if (i === 3) {
          q.slow = 1.6;
          this.push(q, 50);
        }
        if (i === 5) this.stun(q, 0.63);
        if (i === 6) {
          this.push(q, 46);
          this.stun(q, 0.9);
        }
        if (i === 7) {
          q.armor = 0;
          q.weak = 2;
        }
        if (i === 8) this.ignite(q, 49);
        if ((i !== 4 && i !== 7) || first.s - q.s < 92) this.hurt(q, a[6]);
        if (i === 1) break;
      }
    }
  }
  step(dt = 0.05) {
    if (!this.running || this.over || this.paused) return;
    this.elapsed += dt;
    for (let k of [
      "guard",
      "gas",
      "freeze",
      "shieldCD",
      "attack",
      "haste",
      "chat",
    ])
      this[k] -= dt;
    for (let f of this.fx) f.t += dt;
    this.fx = this.fx.filter((f) => f.t < f.life);
    if (this.fire > 0) {
      let next = Math.max(0, this.fire - dt);
      if (Math.ceil(next) < Math.ceil(this.fire)) this.damage(4);
      this.fire = next;
      if (this.over) return;
    }
    if ((this.wait -= dt) <= 0 && this.queue.length) {
      let q = this.spawn(this.queue.shift());
      if (!this.zombie && !this.queue.length && !isBoss(this.n)) {
        q.hp = q.life = Math.floor(
          (150 + this.n * 27) * (0.55 + 0.15 * this.wave),
        );
        q.armor = q.hp * 0.24;
        q.elite = true;
        q.volley = 5.5;
      }
      this.wait = this.zombie
        ? 0.72 - this.wave * 0.065 - (this.mission === 5 ? 0.09 : 0)
        : Math.max(0.38, 0.77 - this.n * 0.0026 - this.wave * 0.05);
    }
    for (let j = 0, end = this.units.length; j < end; j++) {
      const e = this.units[j];
      e.ox = e.x;
      e.oy = e.y;
      this.move(e, dt);
      if (this.over) return;
    }
    this.units.sort((a, b) => b.s - a.s);
    this.flightTime = 0.15;
    for (let t of this.towers) {
      t.cd -= dt;
      t.frozen -= dt;
      t.rapid -= dt;
      t.flash -= dt;
      if (t.cd <= 0 && t.frozen <= 0) this.shoot(t);
    }
    this.defend(dt);
    this.flightTime = 0;
    this.units = this.units.filter((q) => q.hp > 0);
    if (!this.units.length && !this.queue.length) {
      this.running = false;
      this.say("clear");
      if (this.wave === (this.zombie ? 5 : 3)) {
        const p = this.p,
          n = this.n;
        this.over = "won";
        this.stars =
          this.hp === this.maxHP ? 3 : this.hp >= this.maxHP * 0.5 ? 2 : 1;
        if (this.zombie) return;
        this.reward = Math.floor(reward(n) * (p.stars[n - 1] ? 0.22 : 1));
        p.gold += this.reward;
        p.stars[n - 1] = Math.max(p.stars[n - 1], this.stars);
        p.level = Math.min(100, Math.max(n + 1, p.level));
      } else {
        for (const t of this.towers)
          t.hp = Math.min(t.max, t.hp + Math.ceil(t.max * 0.35));
        this.wave++;
        this.coins += this.zombie ? 43 : 25 + Math.floor(0.65 * this.n);
        this.gas -= 5;
        if (this.p.dog === 5) this.hp = Math.min(this.maxHP, this.hp + 8);
      }
    }
  }
}
