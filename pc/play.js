const relics = [
  "...#.../..###../g..g..g/.ggggg./..wgw../...g.../..ggg..",
  ".....gg/....gwg/...gs../..gs.../.ggggg./.s...s./gg...gg",
  "...w.../..wgg../.wgggg./.ggggg./..ggg../.ssgss./..sss..",
  "...g.../..gg.../.ggggg./...gg../..gg.../..g..../.g.....",
  "..sss../...w.../..swg../.swwgg./.ggggg./.sgggs./..sss..",
  ".....gg/....gsg/...gs../..gs.../.gsg.../gss..../ss.....",
  ".ggggg./g....gg/..gggg./.gg..../..ggg../...gg../...g...",
  "...g.../.g.gg../.gggg.g/gggwggg/ggwwwgg/.gwwgg./..ggg..",
  "...g.../..gwg../.gwwgg./ggwgggg/.ggggg./..ggg../...g...",
  ".....gg/...ggg./..gggg./.ggwg../gwwgg../gwgg.../.gg....",
  ".s...s./s.ggg.s/.gwggg./.gggsg./.ggsgg./s.ggg.s/.s...s.",
  "..sss../.sgggs./sgwwggs/sgggsss/.sggs../..s.sgs/.ss.sss",
  "..ggg../.gwwwg./.sssss./ggsgsgg/gggsggg/.sssss./..ggg..",
  "....ggs/...ggws/..ggs../.ggs.../.ggs.../..ggs../...gggs",
  "...w.../..ggg../.gwggg./.gwggg./sgggggs/sssssss/...g...",
  ".s...s./s.ggg.s/.sgggs./ssgwgss/.sgggs./s.ggg.s/s.....s",
  "...g.../.wgggg./..sws../g..g..g/.ggwg../ssgggss/.sssss.",
  "...wgg./..wgg../.wggggg/..ssgg./...gg../..gg.../.g.....",
  "...w.../g.ggg../g.ggg.g/ggggg.g/..ggggg/..ggg../..sss..",
  "..sss../.s.g.s./.sgggs./.sgwgs./.sgggs./.sssss./...s...",
  "g..w..g/g.ggg.g/gggwggg/.ggggg./..sgs../.ggggg./.g.s.g.",
  "..ggg../.gwggs./gwgggss/.gwggs./.sgggs./..sgs../...s...",
  "g..g..g/.sgggs./.gwwwg./ggwwwgg/.gwwwg./.sgggs./g..g..g",
  "......./..ggg.s/.gwggss/.ggssg./.ssggg./s.ggg../.......",
  ".ggggg./g....sg/..gggs./.g..sg./...gg../..gg.../.g.....",
  ".....wg/....wgg/...wgg./.gggg.g/gwwgg../gwggg../.ggg...",
  "..ggg../.gssgg./gs..ssg/gs.g.sg/gs..ssg/.ggssg./..ggg..",
  "ggggggg/.swwws./..sws../...g.../..sgs../.sgggs./ggggggg",
  ".g...g./..gwg../.ggwgg./gwwwwwg/.ggwgg./..gwg../.g...g.",
  "..gggg./.ggss../ggss.../ggs...w/ggss.../.ggss../..gggg.",
];
const camera = { x: 0, y: 0, z: 1 },
  keys = new Set();
let drag,
  mark = 0;
const sx = () => (W / 1920) * camera.z,
  sy = () => (H / 1080) * camera.z,
  X = (x) => round((x - camera.x) * sx()),
  Y = (y) => round((y - camera.y) * sy()),
  wx = (x) => round(x / sx() + camera.x),
  wy = (y) => round(y / sy() + camera.y);
function pan(x, y) {
  camera.x = clamp(x, 0, 1920 - 1920 / camera.z);
  camera.y = clamp(y, 0, 1080 - 1080 / camera.z);
}
function zoom(z, x = W / 2, y = H / 2) {
  let u = wx(x),
    v = wy(y);
  camera.z = clamp(z, 1, 3.35);
  pan(u - x / sx(), v - y / sy());
}
function relic(i, x, y) {
  const data = relics[i - 1],
    color = [
      "#9ce243",
      "#88e637",
      "#ffca49",
      "#ff8541",
      "#f3c44a",
      "#cc75fc",
      "#55f1fc",
      "#ffe16a",
      "#8ddb59",
      "#ff9637",
      "#ff553a",
      "#76ccff",
      "#ffcc45",
      "#ffa068",
      "#7ea9ff",
      "#ff703f",
      "#ad72ff",
      "#75eaff",
      "#fa68c8",
      "#cb89ff",
    ][i - 11];
  for (let [u, v] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ])
    sprite(data, x - 7 + u, y - 7 + v, { g: ink, w: ink, s: ink }, 2);
  sprite(
    data,
    x - 7,
    y - 7,
    { g: color, w: cream, s: shadeColor(color, 0.59) },
    2,
  );
  data.split("/").forEach((row, j) =>
    [...row].forEach((a, k) => {
      if (a === "g") b(x - 7 + 2 * k, y - 7 + 2 * j, 1, 1, cream);
    }),
  );
  if (i > 20) {
    b(x - 6, y + 7, 12, 1, ink);
    b(x - 5, y + 7, 10, 1, gold);
    b(x, y + 6, 2, 2, cream);
  }
}
function start(n, zombie = false) {
  if (n > profile.level) return;
  go("battle");
  if (!zombie) level = n;
  chapter = region = zone(n);
  stage = [1, 3, 5, 4, 9, 2, 11, 7, 10, 12][region];
  keep = profile.rank + 1;
  game = (
    zombie
      ? new NightWatch(profile.sector, profile.arm, profile.mission, profile.loadout)
      : new Battle(n, profile)
  ).prepare();
  nextSound.clear();
  game.onSound = battleSound;
  if (zombie)
    game.onTokens = (pay) => {
      if (game.over === "won") {
        const index = game.levelId - 1;
        profile.nightStars[index] = max(profile.nightStars[index], game.stars);
      }
      profile.tokens = min(99999999, profile.tokens + pay);
      save();
      if (!game.over) tell(tr("Жетоны") + "  +" + pay);
    };
  game.onDefeat = fall;
  game.fallen = [];
  camera.x = camera.y = stepAcc = 0;
  camera.z = 1;
  terrain();
  if (profile.lights && profile.quality >= 2 && illuminate === undefined)
    illuminate = lighting();
  tone(226, 0.28, 0.055, 576);
}
function drawCircle(u, v, r, valid) {
  c.beginPath();
  c.ellipse(
    ...screenPoint(u, v),
    r * (portrait ? (W * camera.z) / 1080 : sx()),
    r * (portrait ? ((H - 232) * camera.z) / 1920 : sy()),
    0,
    0,
    Math.PI * 2,
  );
  c.fillStyle = valid ? "#adffd632" : "#ff3f3544";
  c.fill();
  c.strokeStyle = valid ? "#fffca9" : "#ff7867";
  c.setLineDash([3, 2]);
  c.stroke();
  c.setLineDash([]);
}
function lightning(x, y, u, v, k) {
  let m = max(2, round(hypot(x - u, y - v) / 9)),
    a = x,
    d = y;
  for (let i = 1; i <= m; i++) {
    let q =
        x + ((u - x) * i) / m + (i === m ? 0 : sin(i * 23 + clock * 35) * 3),
      l = y + ((v - y) * i) / m + (i === m ? 0 : cos(i * 7 + clock * 39) * 3);
    line(a - 1, d - 1, q - 1, l - 1, k, 3);
    line(a, d, q, l, cream);
    a = q;
    d = l;
  }
}
function effects() {
  for (let f of game.fx) {
    if (f.t < 0) continue;
    let a = clamp(f.t / f.life, 0, 1),
      [x, y] = screenPoint(f.x, f.y),
      [u, v] = screenPoint(f.u, f.v),
      k = f.col;
    if (f.kind === "shot") {
      if (portrait) {
        x -= (42 * W * camera.z) / 1080;
        y -= 16 * camera.z;
        u -= (10 * W * camera.z) / 1080;
        v -= 6 * camera.z;
      }
      if (profile.quality >= 2)
        glow(x + (u - x) * a, y + (v - y) * a, 10, k, 0.65);
      for (let i = 4; i >= 0; i--) {
        let n = max(0, a - i * 0.064);
        b(
          x + (u - x) * n,
          y + (v - y) * n - sin(n * 3.14) * 4,
          i ? 2 : 4,
          i ? 2 : 4,
          i ? k : cream,
        );
      }
    } else if (f.kind === "bolt") lightning(x, y, u, v, k);
    else if (f.kind === "gas") {
      c.globalAlpha = 0.65 * (1 - a);
      for (let j = 0; j < 18; j++) {
        el(
          portrait ? x + sin(j) * 19 : x - j * 12 * a,
          portrait ? y - j * 12 * a : y + sin(j) * 18 - 26 * a,
          round(8 + a * 19),
          round(6 + a * 14),
          j % 2 ? "#8ce846" : "#d2f839",
        );
      }
      c.globalAlpha = 1;
    } else if (f.kind === "dmg") label("−" + f.u, x, y - 22 * a, 11, k);
    else if (f.kind === "surge")
      label(fieldCards()[f.u][9], x, y - 14 * a, 10, gold);
    else {
      if (f.kind === "ruins") {
        el(x, y, 17, 5, "#3829389a");
        for (let j = 0; j < 9; j++)
          b(
            x - 17 + j * 4,
            y - 3 - 2 * sin(j),
            6,
            4,
            j % 2 ? "#88736b" : "#c9ae93",
          );
      }
      if (f.kind === "repair") label("+", x, y - 16 * a, 16, k);
      if (!profile.particles) continue;
      glow(x, y, 22 * (1 - a), k, 0.58);
      for (let j = 0; j < (profile.quality === 3 ? 17 : 8); j++) {
        let l = a * (12 + j),
          size = round(4 * (1 - a));
        b(
          x + l * cos(j * 8),
          y + l * sin(j * 8) + a * a * 8,
          size,
          size,
          j % 3 ? k : cream,
        );
      }
    }
  }
}
function bar(x, y, w, frac, col) {
  box(round(x), round(y), w, 5, ink, 1);
  b(x + 1, y + 1, round((w - 2) * clamp(frac, 0, 1)), 3, col);
  b(x + 1, y + 1, round((w - 2) * clamp(frac, 0, 1)), 1, "#ffffff48");
}
function paintUnit(e) {
  if (game?.zombie)
    return icon(0, 0, e.i === 7 ? 2.45 : e.i === 14 ? 1.36 : 1, () =>
      walker(e.i, floor(e.age * 6 + e.id) % 2),
    );
  const j = e.i === 14 ? 3 : e.i === 15 ? 0 : e.i - 1;
  enemyArt({ ...e, x: 0, y: 0, i: j, rage: e.phase === 2 });
  if (e.i === 14) {
    b(-13, -33, 27, 8, ink);
    b(-12, -32, 25, 6, "#f58a22");
    b(-10, -31, 20, 2, gold);
    line(5, -6, 18, -30, "#773021", 3);
    rect(11, -30, 15, 11, "#9cb7da");
    b(13, -29, 11, 2, cream);
  }
  if (e.i === 15) {
    el(0, -24, 10, 5, "#771c97");
    b(-7, -29, 14, 4, "#f16ffd");
    line(-11, -4, -11, -23, gold, 2);
    el(-11, -22, 4, 4, "#ff76ea");
    b(-12, -24, 2, 3, cream);
  }
  if (e.elite) costume(0, -27, 1, 2);
  if (e.burn > 0) extraWeapon(7, 7, -12);
  if (e.slow > 0) el(0, 0, 10, 2, "#73f6ff");
}
// Freeze the final sprite once. Resting bodies have no AI, health bar or collision.
function fall(e) {
  const boss = e.i === 7,
    side = e.id % 2 ? 1 : -1;
  const image = layer(),
    sz = boss ? 196 : 88;
  image.width = image.height = sz;
  const prev = c;
  c = image.getContext("2d");
  c.imageSmoothingEnabled = false;
  c.translate(sz / 2, sz - 8);
  paintUnit({ ...e, fear: 0, slow: 0, burn: 0 });
  c = prev;
  const life = boss ? 6 : 4.2;
  if (game.fallen.length >= 36) game.fallen.shift();
  game.fallen.push({
    image,
    side,
    x: e.x,
    y: e.y,
    boss,
    elite: e.elite,
    life,
    t: -(game.flightTime || 0),
  });
}
function drawFallen(z) {
  for (const body of game.fallen) {
    const [x, y] = screenPoint(body.x, body.y),
      k = body.boss ? 2.15 : 1;
    if (x < -90 * z || x > W + 90 * z || y < -80 * z || y > H + 80 * z)
      continue;
    const t = clamp(body.t / (body.boss ? 0.54 : 0.32), 0, 1);
    const rotation = t * t * (3 - 2 * t);
    const alpha = min(1, body.life - body.t) * (0.95 - 0.28 * t);
    const lean = body.side;
    icon(x, y, z, () => {
      c.globalAlpha = alpha;
      el(lean * 6 * t * k, 2, round(12 * k), 4, "#28143370");
      c.translate(-lean * k * t * 4, -sin(t * Math.PI) * 7 * k);
      c.scale(1, 1 - 0.4 * t);
      c.rotate(lean * rotation * Math.PI * 0.5);
      const s = (body.boss ? 0.74 : body.elite ? 0.95 : 0.74) * (1 - 0.2 * t);
      c.scale(s, s);
      const size = body.image.width;
      c.drawImage(body.image, -size / 2, 8 - size);
    });
  }
}

function enemyUnit(e, z) {
  let a = clamp(stepAcc / 0.05, 0, 1),
    u = e.x + (e.ox === undefined ? 0 : (e.ox - e.x) * (1 - a)),
    v = e.y + (e.oy === undefined ? 0 : (e.oy - e.y) * (1 - a));
  const boss = e.i === 7;
  const [px, py] = screenPoint(u, v);
  let x = px + (boss ? 0 : ((e.id % 3) - 1) * 4 * z),
    y = py + (boss ? 0 : ((e.id % 2) - 0.5) * 5 * z);
  if (x < -90 * z || x > W + 90 * z || y < 0 || y > H + 100 * z) return;

  if (boss) {
    const col = e.cast > 0 ? "#ff4124" : "#" + book.zones[region + 1][3];
    glow(x, y - 22 * z, 46 * z, col, 0.56);
    if (profile.particles)
      for (let i = 0; i < 18; i++) {
        let a = i * 2.396 + clock * (e.cast > 0 ? 4 : 1);
        let u = x + cos(a) * 38 * z,
          v = y + sin(a) * 10 * z;
        b(u, v, 3 * z, 1 * z, col);
        if (i % 3 === 0)
          b(u + z, v - ((z * (clock * 17 + i * 4)) % 29), 2 * z, 2 * z, cream);
      }
  }
  icon(x, y, (boss ? 0.79 : e.elite ? 0.95 : 0.74) * z, () => {
    paintUnit(e);
  });
  if (!boss && game.running) {
    let h = y - z * (e.i >= 14 || e.elite ? 34 : 24);
    bar(
      x - 9 * z,
      h,
      18 * z,
      e.hp / e.life,
      e.armor > 0 ? "#62e2ff" : "#94ef58",
    );
    if (e.elite) star(x, h - 7, 1);
  }
  if (e.fear > 0) label("!", x, y - 29 * z, 12, gold);
  if (e.target && e.target.hp > 0) {
    const [tx, ty] = screenPoint(e.target.x, e.target.y);
    c.strokeStyle = "#ff503f";
    c.setLineDash([3, 3]);
    c.beginPath();
    c.moveTo(x, y - 8 * z);
    c.lineTo(tx, ty - 14 * z);
    c.stroke();
    c.setLineDash([]);
    label("!", tx, ty - 44 * z, 14, "#ff9c42");
  }
}
function field() {
  const z = camera.z,
    dx = -camera.x * sx(),
    dy = -camera.y * sy(),
    w = W * z,
    h = H * z;
  let bg = map;
  if (!game.zombie && profile.quality >= 2 && profile.lights) {
    if (illuminate === undefined) illuminate = lighting();
    if (illuminate) bg = illuminate();
  }
  c.drawImage(bg, dx, dy, w, h);
  c.save();
  c.translate(dx, dy);
  c.scale(w / map.width, h / map.height);
  if (!game.zombie) landmarks(true);
  c.restore();
  if (!game.zombie && profile.lights && profile.quality === 3) {
    for (let j = 0; j < 5; j++) {
      const x = (j * 271 + sin(clock * 0.18) * 42) % W;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 37, 0);
      c.lineTo(x - 201, H);
      c.lineTo(x - 307, H);
      c.fillStyle = "#fffdda0e";
      c.fill();
    }
  }
  if (profile.particles) {
    let n = [12, 34, 70, 122][profile.quality];
    if (game.zombie) {
      for (let j = 0; j < n; j++) {
        const x = (j * 227 - ((clock * 33) % W) + W) % W,
          y = (j * 79 + clock * 156) % H;
        if (game.sector === 2) {
          b(x, (j * 97 + clock * 43) % H, 2, 2, "#dff6ffaf");
          continue;
        }
        if (game.sector === 3) {
          b(W - x, H - ((j * 73 + clock * 59) % H), 3, 1, "#ffd76fab");
          continue;
        }
        b(x, y, 1, 3, "#a3d8fc50");
        b(x - 1, y + 3, 1, 2, "#a3d8fc2d");
      }
      n = 0;
    }
    for (let i = 1; i <= n; i++) {
      const x = (i * 139 + clock * 4 + 10 * sin(clock + i * 5)) % W,
        y =
          (i * 71 + clock * (9 + (i % 6)) * (region >= 8 ? -1 : 1) + 100 * H) %
          H;
      b(
        x,
        y,
        (i % 3) + 1,
        region === 4 ? 2 : 1,
        region === 2
          ? "#fffaff"
          : region === 4
            ? "#ffbdd7"
            : region >= 8
              ? "#ff8b2c"
              : "#ffef9a9a",
      );
      if (i % 8 === 0) glow(x, y, 6, region >= 8 ? "#ff7c25" : "#ffff75", 0.52);
    }
  }
  const [tx, ty] = screenPoint(1750, 560);
  if (profile.particles && region === 5) {
    for (let i = 0; i < 7; i++) {
      c.globalAlpha = 0.18;
      c.drawImage(
        clouds[i],
        round((clock * 10 + i * 148) % (W + 200)) - 160,
        round(H * 0.29 + i * 28),
      );
    }
    c.globalAlpha = 1;
  }
  drawFallen(z);
  if (focus && !game.towers.includes(focus)) focus = null;
  if (focus) drawCircle(focus.x, focus.y, game.range(focus), true);
  if (
    selected &&
    !pinch &&
    mouse[1] > (portrait ? 90 : 51) &&
    mouse[1] < H - (portrait ? 126 : 61)
  ) {
    let [x, y] = spot(...mouse);
    const plan = game.zombie ? game.plot(selected, x, y) : null;
    if (plan) ({ x, y } = plan);
    drawCircle(
      x,
      y,
      game.range({ card: selected, rank: 1 }),
      (game.zombie ? !!plan : game.free(x, y)) &&
        game.coins >= fieldCards()[selected][3],
    );
    if (game.zombie)
      icon(...screenPoint(x, y), z * 0.87, () => nightGun(selected, 1, game.kits[selected - 1]));
    else icon(mouse[0], mouse[1], z * 1.3, () => weapon(selected - 1, 0, 0));
  }
  for (let t of game.towers) {
    const [x, y] = screenPoint(t.x, t.y);
    if (x < -50 * z || x > W + 50 * z || y < 0 || y > H + 45 * z) continue;
    icon(x, y, z * 0.75, () => {
      el(7, 3, 19, 6, "#27163750");
      if (game.zombie) return nightGun(t.card, t.rank, game.kits[t.card - 1]);
      tower({ ...t, x: 0, y: 0, type: t.card - 1, level: t.rank });
      rect(-15, 5, 31, 5, ink);
      const k = game.charge(t.card);
      for (let j = 0; j < k; j++)
        b(
          -13 + (j * 27) / k,
          6,
          floor(27 / k) - 1,
          3,
          j < t.shots ? defs[t.card - 1][5] : "#625675",
        );
      if (t.frozen > 0) box(-15, -35, 31, 39, "#89efffa5");
      if (t.flash > 0) box(-15, -35, 31, 39, "#ff543e86");
      if (t.hp < t.max) {
        line(-11, -11, -6, -8, "#362039", 2);
        line(-6, -8, -9, 0, "#362039", 2);
      }
    });
    if (t.hp < t.max || focus === t)
      bar(
        x - 13 * z,
        y + 9 * z,
        26 * z,
        t.hp / t.max,
        t.hp > t.max * 0.4 ? "#9cf764" : "#fb4725",
      );
    if (game.guard > 0) glow(x, y - 18 * z, 26 * z, "#4effff", 0.4);
  }
  building = true;
  icon(tx, ty, z * 0.8, () => {
    if (game.zombie) return icon(0, 0, 1.17, checkpoint);
    c.translate(-610, -238);
    baseArt();
  });
  building = false;
  if (game.zombie && sin(clock * 6) > 0) {
    const x = tx - 23 * z,
      y = ty - 56 * z;
    glow(x, y, 18 * z, "#ff3524", 0.7);
    b(x - 2 * z, y - 2 * z, 4 * z, 3 * z, "#fff9b8");
  }
  if (game.guard > 0) {
    glow(tx, ty - 23 * z, 66 * z, "#41deff", 0.56);
    c.strokeStyle = "#b2ffff";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(tx, ty - 23 * z, 60 * z, 0, 7);
    c.stroke();
    c.lineWidth = 1;
  }
  bar(
    tx - 36 * z,
    ty + 37 * z,
    72 * z,
    game.hp / game.maxHP,
    game.guard > 0 ? "#48fafa" : "#a7f764",
  );
  for (const e of game.units) if (e.i !== 7) enemyUnit(e, z);
  for (const e of game.units) if (e.i === 7) enemyUnit(e, z);
  effects();
}
function cardSelect(i) {
  focus = null;
  selected = selected === i ? 0 : i;
  if (selected && game.coins < fieldCards()[i][3])
    tell(tr("Не хватает монет боя"));
}
function ability(f) {
  if (f ? game.fart() : game.protect())
    tone(f ? 144 : 520, 0.45, 0.08, f ? 34 : 1180, f ? "sawtooth" : "sine");
  else
    tell(
      game.running
        ? tr("Способность восстанавливается")
        : tr("Сначала начни волну"),
    );
}
function advance() {
  if (mode === "pause") mode = "";
  else if (!mode && game.running) mode = "pause";
  else if (!mode) {
    game.launch();
    tone(276, 0.12, 0.04, 556);
  }
}
function turretMenu(t) {
  const x = W / 2 - 253,
    y = Y(t.y) > H - 145 ? 70 : H - 109;
  if (!portrait) {
    panel(x, y, 506, 43);
    btn(x, y, 506, 43, () => {});
    label(
      fieldCards()[t.card][1] + "  ·  " + t.rank + "/3",
      x + 12,
      y + 12,
      10,
      gold,
      "left",
    );
    label(Math.ceil(t.hp) + " / " + t.max + " HP", x + 12, y + 27, 10, cream, "left");
  }
  const command = (a) => () => {
    if (!game.improve(t, a)) {
      tell(
        a === "repair" && !game.fixCost(t)
          ? tr("Постройка цела")
          : a === "upgrade" && t.rank === 3
            ? tr("Максимальный уровень")
            : tr("Не хватает монет боя"),
      );
      return;
    }
    if (a === "sell") focus = null;
    tone(369, 0.14, 0.05, 774);
  };
  if (portrait) return phoneTurret(t, command);
  uiButton(
    x + 110,
    y + 5,
    122,
    32,
    t.rank === 3 ? tr("Максимум") : tr("Улучшить  ") + game.upCost(t),
    command("upgrade"),
    t.rank < 3 ? 2 : 4,
    10,
  );
  uiButton(
    x + 235,
    y + 5,
    110,
    32,
    tr("Ремонт  ") + game.fixCost(t),
    command("repair"),
    t.hp < t.max ? 5 : 4,
    10,
  );
  uiButton(
    x + 348,
    y + 5,
    116,
    32,
    tr("Продать  +") + floor((t.paid * 0.65 * t.hp) / t.max),
    command("sell"),
    3,
    10,
  );
  uiButton(x + 467, y + 5, 32, 32, "×", () => (focus = null), 1, 15);
}
function hud() {
  if (portrait) return phoneHud();
  const g = game,
    M = W / 2;
  panel(9, 8, 220, 35);
  crest("heart", 25, 24, 1.35);
  label(g.hp + "/" + g.maxHP, 42, 24, 11, cream, "left");
  icon(111, 24, 1.56, () => coin(0, 0));
  label(g.coins, 123, 24, 12, gold, "left");
  label(tr("Волна ") + g.wave + (g.zombie ? "/5" : "/3"), 192, 24, 9.5);
  const boss = g.units.find((e) => e.i === 7),
    alarm = g.units.find((e) => e.cast > 0);
  panel(M - 121, 8, 242, 35);
  if (boss) {
    label(
      (g.zombie ? tr("Титан") : book.boss[g.n / 5][1]) +
        "   " +
        Math.ceil(boss.hp) +
        " / " +
        boss.life,
      M,
      20,
      11,
      gold,
    );
    bar(M - 102, 29, 204, boss.hp / boss.life, "#ff434b");
  } else
    label(
      g.zombie
        ? g.levelId + "  •  " + book.missions[g.levelId]
        : tr("Уровень ") + g.n + "   ·   " + book.zones[region + 1][1],
      M,
      24,
      12,
      gold,
    );
  uiButton(
    W - 189,
    8,
    48,
    35,
    "×" + g.speed,
    () => (g.speed = 3 - g.speed),
    5,
    14,
  );
  uiButton(W - 138, 8, 39, 35, "?", () => openOverlay("help"), 0, 14);
  uiButton(W - 96, 8, 39, 35, "", () => openOverlay("settings"), 0, 12, "gear");
  uiButton(W - 54, 8, 44, 35, "II", () => (mode = "pause"), 3, 14);
  if (alarm) {
    panel(M - 117, 45, 234, 26, g.guard > 0 ? 5 : 1);
    label(
      g.guard > 0
        ? tr("Щит активен")
        : (alarm.i === 7
            ? g.zombie
              ? tr("Рёв")
              : book.boss[g.n / 5][2]
            : tr("Удар")) +
            " · " +
            alarm.cast.toFixed(1) +
            tr(" с  •  Щит [E]"),
      M,
      57,
      11,
    );
  } else if ((!g.running || (g.zombie && selected)) && !focus) {
    panel(M - 160, 47, 320, 24);
    label(
      g.zombie
        ? nightHint(selected)
        : g.n >= 9
          ? tr("Искрогрыз бьёт издалека. Щит [E] защитит постройки")
          : g.n >= 3
            ? tr("Крушила ломает постройки. Следи за красным пунктиром")
            : g.wave > 1
              ? tr("Постройки восстановили до 35% прочности")
              : tr("Выбери карту внизу и поставь оборону у тропы"),
      M,
      58,
      9.6,
    );
  }
  if (camera.z > 1.01) {
    let x = 12,
      y = 51,
      w = 105,
      h = 59;
    rect(x - 2, y - 2, w + 4, h + 4, ink);
    c.drawImage(map, x, y, w, h);
    for (const e of g.units)
      b(x + (e.x / 1920) * w, y + (e.y / 1080) * h, 3, 3, "#ff2938");
    c.strokeStyle = cream;
    c.strokeRect(
      x + (camera.x / 1920) * w,
      y + (camera.y / 1080) * h,
      w / camera.z,
      h / camera.z,
    );
    btn(x, y, w, h, () =>
      pan(
        ((mouse[0] - x) / w) * 1920 - 960 / camera.z,
        ((mouse[1] - y) / h) * 1080 - 540 / camera.z,
      ),
    );
    uiButton(x, y + h + 3, w, 24, tr("Вся карта [C]"), () => zoom(1), 0, 10);
  }
  if (
    !g.zombie &&
    g.chat > 0 &&
    !focus &&
    !selected &&
    camera.z === 1 &&
    !ttl
  ) {
    const a = quips[g.speech] || [tr("А я говорил, домик надо страховать!")];
    let x = W - 136,
      y = H - 94;
    panel(x - 126, y, 250, 26);
    puppy(x - 110, y + 12, 0.49);
    label(a[(g.n + g.id + g.towers.length) % a.length], x + 11, y + 12, 9.1);
  }
  const y = H - 59,
    d = min(128, floor((W - 336) / 4)),
    u = M - 2 * d - 65;
  panel(9, y, W - 18, 51);
  btn(9, y, W - 18, 51, () => {});
  for (let f of [true, false]) {
    let cd = f ? g.gas : g.shieldCD,
      x = f ? 15 : W - 230;
    uiButton(x, y + 6, 86, 38, "", () => ability(f), cd > 0 ? 4 : f ? 2 : 5);
    if (f && g.zombie) icon(x + 18, y + 37, 0.95, ranger);
    else if (f) gas(x + 19, y + 24, 1.55);
    else crest("shield", x + 19, y + 23, 1.62);
    label(
      f ? (g.zombie ? tr("Налёт [F]") : tr("Пук [F]")) : tr("Щит [E]"),
      x + (g.zombie && f ? 53 : 55),
      y + 17,
      g.zombie && f ? 8.7 : 10,
    );
    label(
      cd > 0 ? Math.ceil(cd) + tr(" сек") : tr("Готов"),
      x + 55,
      y + 30,
      9,
      gold,
    );
  }
  game.p.deck.forEach((i, j) => {
    let x = u + j * d,
      a = fieldCards()[i],
      on = selected === i;
    uiButton(
      x,
      y + 5,
      d - 4,
      40,
      "",
      () => cardSelect(i),
      on ? 3 : g.coins < a[3] ? 4 : 0,
    );
    buttons.at(-1).card = i;
    if (on) b(x + 4, y + 3, d - 12, 2, "#ffe560");
    gunIcon(i, x + 19, y + 24, 1.35);
    label(
      a[1],
      x + d / 2 + 12,
      y + 16,
      g.zombie ? 8.7 : 9.2,
      on ? cream : "#" + book.colors[a[2]],
    );
    coin(x + d / 2 - 3, y + 30);
    label(a[3], x + d / 2 + 6, y + 30, 10, gold, "left");
  });
  uiButton(
    W - 141,
    y + 6,
    126,
    38,
    g.running
      ? tr("Врагов  ") + (g.units.length + g.queue.length)
      : tr("Начать волну"),
    advance,
    g.running ? 0 : 2,
    12,
  );
  if (focus) turretMenu(focus);
}
function back() {
  if (mode === "settings" || mode === "help") mode = oldMode;
  else if (mode === "end") game?.zombie ? openHQ() : go("map");
  else if (mode) mode = "";
  else if (scene === "battle") {
    if (focus || selected) {
      focus = null;
      selected = 0;
    }
    else mode = "pause";
  } else go("map");
}
function overlay() {
  buttons = [];
  labels = [];
  b(0, 0, W, H, "#0c0a23ae");
  const x = W / 2,
    y = H / 2;
  if (mode === "settings") return options();
  if (mode === "help") {
    if (game?.zombie) return nightHelp(x, y);
    if (portrait) return phoneHelp();
    panel(x - 240, y - 167, 480, 334);
    label(tr("Как играть"), x, y - 139, 20, gold);
    const lines = touchUI
      ? [
          [tr("Строй"), tr("Нажми карту и место у тропы или перетащи карту.")],
          [tr("Ремонт"), tr("Нажми на постройку для ремонта и улучшений.")],
          [tr("Волны"), tr("Нажми «Начать волну». Выдержи три волны.")],
          [tr("Пук"), tr("Мопс пугает врагов и отбрасывает их.")],
          [tr("Щит"), tr("Защищает крепость и всю оборону.")],
          [tr("Пунктир"), tr("Враг целится в постройку. Включи щит!")],
          [tr("Камера"), tr("Разведи два пальца для приближения.")],
          [tr("Обзор"), tr("Перетаскивай поле одним пальцем.")],
          [tr("Золото"), tr("Выиграй три волны. Монеты боя не переносятся.")],
        ]
      : [
          ["1 – 4", tr("Выбери карту и нажми на место у дороги.")],
          [tr("Мышь"), tr("Нажми на постройку для ремонта или улучшения.")],
          [tr("Пробел"), tr("Начать волну или поставить бой на паузу.")],
          ["F", tr("Пук мопса пугает врагов и отбрасывает их.")],
          ["E", tr("Щит защищает крепость и всю оборону.")],
          [tr("Пунктир"), tr("Враг целится в постройку. Включи щит!")],
          [tr("Камера"), tr("Колесо — зум, перетаскивание или WASD — сдвиг.")],
          window.gamePortal
            ? ["C", tr("Показать всю карту.")]
            : ["C  /  F11", tr("Показать всю карту  /  на весь экран.")],
          [tr("Золото"), tr("Выиграй три волны. Монеты боя не переносятся.")],
        ];
    lines.forEach(([a, s], i) => {
      label(a, x - 213, y - 104 + i * 24, 11, "#8eeaff", "left");
      label(s, x - 122, y - 104 + i * 24, 11, cream, "left");
    });
    uiButton(x - 85, y + 116, 170, 34, tr("Понятно"), back, 2, 13);
    return;
  }
  const end = mode === "end",
    won = game.over === "won";
  panel(x - 161, y - 123, 322, 246);
  label(
    end && game.zombie
      ? won
        ? tr("Блокпост выстоял!")
        : tr("Заражённые прорвались")
      : end
        ? won
          ? tr("Победа!")
          : tr("Крепость пала")
        : tr("Пауза"),
    x,
    y - 94,
    21,
    gold,
  );
  if (end) {
    if (won) {
      for (let i = 0; i < 3; i++)
        star(x - 41 + i * 41, y - 57, 3, i < game.stars);
    } else if (game.zombie) icon(x, y - 38, 1.3, ranger);
    else puppy(x, y - 59, 1.1);
    label(
      game.zombie
        ? tr("Зомби  •  Волна ") + game.wave + "/5"
        : won
          ? tr("Уровень ") + game.n + "   ·   +" + game.reward + tr(" золота")
          : tr("Защити постройки щитом [E]"),
      x,
      y - 23,
      13,
    );
    uiButton(
      x - 120,
      y + 1,
      240,
      35,
      won && (game.zombie ? game.levelId < 18 : game.n < 100)
        ? tr("Следующий уровень")
        : tr("Ещё раз"),
      () => {
        if (!game.zombie) return start(game.n + (won && game.n < 100 ? 1 : 0));
        if (won && game.levelId < 18) selectMission(game.levelId + 1);
        start(1, true);
      },
      2,
      13,
    );
    uiButton(
      x - 120,
      y + 44,
      240,
      35,
      game.zombie ? tr("В штаб") : tr("На карту"),
      game.zombie ? openHQ : () => go("map"),
      5,
      13,
    );
    label(
      game.zombie
        ? tr("Жетоны за волны") + "   +" + game.earned
        : won && game.n === 100
          ? tr("Все сто уровней пройдены!")
          : tr("Лучший результат сохраняется"),
      x,
      y + 98,
      10,
    );
  } else {
    for (let [i, [t, fn]] of [
      [tr("Продолжить"), back],
      [tr("Настройки"), () => openOverlay("settings")],
      [tr("Начать заново"), () => start(game.n, game.zombie)],
      [
        game.zombie ? tr("В штаб зомби") : tr("Выйти на карту"),
        game.zombie ? openHQ : () => go("map"),
      ],
    ].entries())
      uiButton(x - 120, y - 64 + i * 43, 240, 37, t, fn, [2, 5, 0, 1][i], 13);
  }
}
function render() {
  c = world.getContext("2d");
  c.imageSmoothingEnabled = false;
  buttons = [];
  labels = [];
  if (logoTime > 0) splash(1 - logoTime / 1.35);
  else if (scene === "hq") hq();
  else if (scene === "battle") {
    field();
    hud();
  } else if (scene === "map") campaign();
  else {
    scenery();
    b(0, 0, W, H, "#171033ab");
    if (portrait) phoneMenu();
    else {
      topBar(
        {
          shop: tr("Магазин"),
          deck: tr("Колода"),
          pets: tr("Мопсы"),
          keep: tr("Крепость"),
        }[scene],
      );
      if (scene === "pets") pets();
      else if (scene === "keep") fortress();
      else shop();
    }
  }
  if (mode) overlay();
  if (ttl > 0) {
    const y = mode ? H - 32 : portrait ? H - 192 : H - 94;
    panel(W / 2 - 144, y, 288, 26);
    label(toast, W / 2, y + 12, 10.5, gold);
  }
  cv.style.cursor =
    hit()
        ? "pointer"
        : drag?.moved
          ? "grabbing"
          : selected
            ? "crosshair"
            : "default";
  out.imageSmoothingEnabled = false;
  out.drawImage(world, 0, 0, cv.width, cv.height);
  const s = cv.width / W;
  out.textBaseline = "middle";
  out.lineJoin = "round";
  for (let [str, x, y, size, k, align, border] of labels) {
    if (touchUI && typeof str === "string")
      str = str.replace(/ \[[EFC]\]/g, "");
    out.textAlign = align;
    out.font = round(size * s) + "px Russo, sans-serif";
    if (border) {
      out.lineWidth = 1.9 * border * s;
      out.strokeStyle = "#23162c";
      out.strokeText(str, round(x * s), round(y * s));
    }
    out.fillStyle = k;
    out.fillText(str, round(x * s), round(y * s));
  }
}
function hit() {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const a = buttons[i];
    if (inside(a.x, a.y, a.w, a.h)) return a;
  }
}
function point(e) {
  const rect = cv.getBoundingClientRect(),
    u = (e.clientX - rect.left) / rect.width,
    v = (e.clientY - rect.top) / rect.height;
  mouse = [u * W, v * H];
}
function place() {
  const [x, y] = spot(...mouse);
  if (mouse[1] < (portrait ? 89 : 45) || mouse[1] > H - (portrait ? 126 : 57))
    return;
  if (selected) {
    if (game.coins < fieldCards()[selected][3])
      return tell(tr("Не хватает монет боя"));
    if (!game.build(selected, x, y))
      return tell(
        game.zombie
          ? nightHint(selected)
          : tr("Здесь занято или слишком близко к краю"),
      );
    tone(180, 0.14, 0.06, 411);
    selected = 0;
  } else if (touchUI) {
    let best = Infinity;
    focus = null;
    for (const tower of game.towers) {
      const [a, b] = screenPoint(tower.x, tower.y);
      const distance = hypot(
        mouse[0] - a,
        (mouse[1] - b + 10 * camera.z) * 0.84,
      );
      if (distance < best && distance < max(23, 18 * camera.z)) {
        focus = tower;
        best = distance;
      }
    }
  } else
    focus =
      game.towers.findLast(
        (t) => abs(x - t.x) < 39 && y > t.y - 83 && y < t.y + 25,
      ) || null;
}
cv.oncontextmenu = (e) => e.preventDefault();
const fingers = new Map();
let pinch = null;
function clearTouches() {
  fingers.clear();
  pinch = null;
  drag = null;
  if (touchUI) mouse = [-1, -1];
}
function touchSpan() {
  const [[x, y], [u, v]] = fingers.values();
  return [(x + u) / 2, (y + v) / 2, max(8, hypot(x - u, y - v))];
}
cv.onpointerdown = (e) => {
  if (window.gamePortal?.blocked()) return;
  if (logoTime > 0) {
    logoTime = 0;
    render();
    return;
  }
  audio();
  point(e);
  if (e.button === 2) {
    clearTouches();
    focus = null;
    selected = 0;
    return;
  }
  cv.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, mouse);
  if (fingers.size > 1) {
    drag = null;
    if (game && !mode && fingers.size === 2) {
      const [x, y, d] = touchSpan();
      pinch = { d, z: camera.z, u: wx(x), v: wy(y) };
    }
    return;
  }
  drag = {
    x: mouse[0],
    y: mouse[1],
    id: e.pointerId,
    button: hit(),
    touch: e.pointerType !== "mouse",
  };
};
cv.onpointermove = (e) => {
  point(e);
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, mouse);
  if (pinch && fingers.size === 2 && game && !mode) {
    const [x, y, d] = touchSpan();
    camera.z = clamp((pinch.z * d) / pinch.d, 1, 3.35);
    pan(pinch.u - x / sx(), pinch.v - y / sy());
    return;
  }
  if (!drag || drag.id !== e.pointerId || !game || mode) return;
  const dx = mouse[0] - drag.x,
    dy = mouse[1] - drag.y;
  if (!drag.moved && hypot(dx, dy) < (drag.touch ? 10 : 4)) return;
  if (drag.button) {
    if (!drag.button.card || !drag.touch) return;
    if (!drag.moved) {
      focus = null;
      selected = drag.button.card;
      drag.moved = true;
    }
    mouse = [mouse[0], mouse[1] - 43];
    return;
  }
  drag.moved = true;
  if (camera.z === 1) zoom(1.48);
  pan(camera.x - dx / sx(), camera.y - dy / sy());
  drag.x = mouse[0];
  drag.y = mouse[1];
};
cv.onpointerup = (e) => {
  fingers.delete(e.pointerId);
  if (pinch || !drag || drag.id !== e.pointerId || e.button === 2) {
    if (!fingers.size) clearTouches();
    return;
  }
  point(e);
  const a = drag;
  drag = null;
  if (a.moved) {
    if (a.button?.card && game && !mode) {
      if (!hit() && mouse[1] < H - (portrait ? 126 : 58)) {
        mouse[1] -= 43;
        place();
      } else selected = 0;
    }
  } else {
    const q = hit();
    if (q && a.button && q.x === a.button.x && q.y === a.button.y) {
      tone(435, 0.05, 0.025, 598);
      q.fn();
    } else if (!q && !a.button && game && !mode) place();
  }
  if (a.touch) mouse = [-1, -1];
  render();
};
cv.onpointercancel = clearTouches;
cv.onlostpointercapture = (e) => {
  if (fingers.has(e.pointerId) || game?.finger === e.pointerId) clearTouches();
};
cv.onwheel = (e) => {
  e.preventDefault();
  if (game && !mode) {
    point(e);
    zoom(camera.z * (e.deltaY < 0 ? 1.17 : 1 / 1.17), ...mouse);
  }
};
window.onkeydown = (e) => {
  if (window.gamePortal?.blocked() || (window.gamePortal && e.code === "F11"))
    return;
  if (logoTime > 0) {
    logoTime = 0;
    render();
    if (e.code !== "F11") return;
  }
  const k = e.code;
  if (k === "F11" || k === "Space") e.preventDefault();
  if (e.repeat) return;
  keys.add(k);
  audio();
  if (k === "F11") changeFull();
  else if (k === "Escape") back();
  else if (
    (k === "Space" || k === "Enter") &&
    game &&
    (!mode || mode === "pause")
  )
    advance();
  else if (!mode && game) {
    if (/^Digit[1-4]$/.test(k))
      cardSelect(game.p.deck[Number(k.at(-1)) - 1]);
    if (k === "KeyF" || k === "KeyE") ability(k === "KeyF");
    if (k === "Home" || k === "KeyC") zoom(1);
    if (k === "Equal" || k === "Minus")
      zoom(camera.z * (k === "Equal" ? 1.25 : 0.8));
  } else if (!mode && scene === "map" && k === "Enter") start(level);
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  clearTouches();
  keys.clear();
  if (!mode && game?.running) mode = "pause";
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) window.onblur();
});
let pendingResize;
window.onresize = () => {
  clearTouches();
  clearTimeout(pendingResize);
  pendingResize = setTimeout(resized, 90);
};
function update(dt) {
  ttl -= dt;
  clock += dt;
  globalTime = clock;
  if (!game || mode) {
    return;
  }
  const dx = +keys.has("KeyD") - keys.has("KeyA"),
    dy = +keys.has("KeyS") - keys.has("KeyW");
  if (dx || dy) {
    if (camera.z === 1) zoom(1.6);
    pan(
      camera.x + (dt * dx * 690) / camera.z,
      camera.y + (dt * dy * 690) / camera.z,
    );
  }
  for (const body of game.fallen)
    body.t += dt * (game.running ? game.speed : 1);
  game.fallen = game.fallen.filter((body) => body.t < body.life);
  if (!game.running) {
    game.chat -= dt;
    for (let f of game.fx) f.t += dt;
    game.fx = game.fx.filter((f) => f.t < f.life);
    return;
  }
  stepAcc += dt * game.speed;
  while (stepAcc >= 0.05 && game.running) {
    const hp = game.hp;
    game.step();
    stepAcc -= 0.05;
    if (game.hp < hp) tone(116, 0.15, 0.044, 46);
  }
  if (game.over) {
    mode = "end";
    if (game.over === "won") {
      if (!game.zombie) level = profile.level;
      save();
      tone(392, 0.6, 0.055, 1556);
    } else tone(174, 0.65, 0.055, 42);
  }
}
function frame(ms) {
  requestAnimationFrame(frame);
  if (window.gamePortal?.blocked()) return;
  let interval = profile.limit ? 1000 / profile.limit : 0;
  if (ms + 1 < mark) return;
  mark = max(mark + interval, ms + interval * 0.5);
  let dt = min(0.2, (ms - last) / 1000);
  last = ms;
  if (logoTime > 0) logoTime = max(0, logoTime - dt);
  update(dt);
  window.gamePortal?.sync();
  render();
}
// Render the crest before preparing the map. A tap can skip the intro.
if (typeof document.fonts?.ready?.then === "function" && !window.gamePortal) {
  logoTime = 1.35;
  world.width = W;
  world.height = H;
  render();
}
if (window.gamePortal) window.gamePortal.boot();
else {
  resized();
  render();
}
requestAnimationFrame(frame);
