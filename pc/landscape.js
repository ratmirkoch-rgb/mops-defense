let stampSky = "",
  islands = [],
  nodes = [],
  clouds = [],
  skyLayer = layer(),
  mist = layer(),
  land = layer(),
  flies = [];
function glow(x, y, r, k, alpha) {
  if (!profile.lights) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, k);
  g.addColorStop(1, k + "00");
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
function blend(a, b, t) {
  return (
    "#" +
    [1, 3, 5]
      .map((i) =>
        round(
          parseInt(a.slice(i, i + 2), 16) * (1 - t) +
            parseInt(b.slice(i, i + 2), 16) * t,
        )
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function cloud(size, bright) {
  const tile = layer();
  tile.width = round(125 * size);
  tile.height = round(62 * size);
  let last = c;
  c = tile.getContext("2d");
  let blobs = [];
  for (let j = 0; j < 11; j++) {
    const f = j / 10;
    let w = round(size * (6 + R(5) + sin(f * 3.14) * 12));
    blobs.push([
      round((12 + 100 * f) * size),
      round(size * (42 - 11 * sin(f * 3.14) - R(6))),
      w,
    ]);
  }
  for (let i = 0; i < 4; i++)
    for (let [x, y, w] of blobs)
      el(
        x - i * size,
        y + size * (6 - i * 2),
        w + size * (2 - i),
        round(w * (0.62 + 0.09 * i)),
        (bright
          ? ["#c2c8ec", "#f5d6cc", "#fff0d1", "#fffdeb"]
          : ["#86c8ee", "#b1def7", "#daf2ff", "#fffce6"])[i],
      );
  for (let j = 0; j < 9; j++)
    b(
      size * (7 + R(70)),
      size * (45 + R(6)),
      size * (9 + R(19)),
      1,
      bright ? "#fff0cc" : "#fffdf3",
    );
  c = last;
  return tile;
}
function makeSky() {
  c = skyLayer.getContext("2d");
  skyLayer.width = W;
  skyLayer.height = H;
  const night = [5, 6, 9].includes(chapter);
  const palette = night
    ? ["#122052", "#3c4d9c", "#bc80bb", "#ffa988"]
    : chapter === 8
      ? ["#622c6d", "#e16468", "#ffaf72", "#fff7a9"]
      : ["#1653ac", "#4cbcf5", "#bdf2fa", "#ffd7a2"];
  for (let i = 0; i < H; i++) {
    let y = i / H,
      t =
        y < 0.38 ? y / 0.38 : y < 0.69 ? (y - 0.38) / 0.31 : (y - 0.69) / 0.31,
      j = y < 0.38 ? 0 : y < 0.69 ? 1 : 2;
    b(0, i, W, 1, blend(palette[j], palette[j + 1], t));
  }
  const sx = W * 0.34,
    sy = H * 0.223;
  glow(sx, sy, 108, "#ffe9a2", 0.84);
  for (let i = 0; i < 9; i++) {
    const t = i * 0.698 + 0.32;
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(sx + cos(t) * H, sy + sin(t) * H);
    c.lineTo(sx + cos(t + 0.105) * H, sy + sin(t + 0.105) * H);
    c.fillStyle = "#fffad710";
    c.fill();
  }
  for (let i = 0; i < 85; i++) {
    let x = R(W),
      y = R(floor(H * 0.42));
    b(x, y, 1, 1, night ? "#ffffff" : "#ffffff80");
    if (!R(8)) {
      b(x - 1, y, 3, 1, "#ffffffaa");
      b(x, y - 1, 1, 3, "#ffffffaa");
    }
  }
  for (let [r, k] of [
    [33, "#fff2bf37"],
    [27, "#fffeb663"],
    [22, "#fff6b1"],
    [20, "#fffdda"],
  ])
    el(sx, sy, r, r, k);
  if (night) el(sx + 6, sy - 6, 17, 17, "#5464ac");
  // Wind-carved ridges recede behind the clouds.
  for (let l = 0; l < 3; l++) {
    const k = [
      [night ? "#7363af" : "#7fc6eb", night ? "#a877b2" : "#bce1ed"],
      ["#72a6d9", "#92c5ea"],
      ["#557fb6", "#78b9dc"],
    ][l];
    c.globalAlpha = 0.38;
    for (let x = 0; x < W; x++) {
      let f = abs(((x + 37 * l) % 144) - 72) / 72,
        top = floor(
          H * (0.41 + 0.115 * l) +
            f * 44 +
            sin(x * 0.12) * 5 +
            sin(x * 0.046 + l) * 11 +
            R(3),
        );
      b(x, top, 1, H - top, k[(x + 37 * l) % 144 > 72 ? 0 : 1]);
      if (f < 0.31) b(x, top, 1, (0.31 - f) * 28 + R(4), "#fffcee");
    }
  }
  c.globalAlpha = 1;
  clouds = Array.from({ length: 9 }, (_, i) => cloud(0.66 + i * 0.155, i >= 5));
  for (let j = 0; j < 3; j++) {
    for (let x = -45; x < W; x += 50 + R(74)) {
      let y = H * (0.54 + j * 0.124) + R(41);
      c.globalAlpha = 0.55 + 0.2 * j;
      c.drawImage(clouds[5 + R(4)], x, y);
    }
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 6; i++) {
    let x = R(W),
      y = H * (0.31 + 0.07 * i) + R(33);
    c.globalAlpha = 0.7;
    isle(x, y, 11 + R(11), 5 + R(4), i % 3, 15 + R(14));
    pine(x, y - 4, 0.43, i % 3);
  }
  c.globalAlpha = 1;
  stampSky = W + "-" + H + "-" + chapter;
}
const mapScale = () =>
  H > W ? min(1.73, H / 770) : min(W / 720, (H - 92) / 310);
function makeAtlas() {
  let prev = c;
  seed = 12450 + chapter * 577;
  if (stampSky !== W + "-" + H + "-" + chapter) makeSky();
  land.width = W;
  land.height = H;
  c = land.getContext("2d");
  c.imageSmoothingEnabled = false;
  const f = mapScale(),
    y = H * 0.49;
  const sizes = [
    [108, 79, 72],
    [103, 81, 78],
    [111, 81, 68],
  ];
  islands = [0.171, 0.5, 0.832].map((u, j) => ({
    x: round(u * W),
    y: round(y + [6, -11, 0][j] * f),
    w: round(sizes[j][0] * f),
    h: round(sizes[j][1] * f),
    id: (j + [0, 0, 1, 0, 2, 0, 2, 1, 2, 2][chapter]) % 3,
    depth: round(sizes[j][2] * f),
  }));
  if (H > W)
    islands.forEach((a, j) => {
      a.x = round([0.31, 0.68, 0.31][j] * W);
      a.y = round([0.775, 0.48, 0.192][j] * H);
    });
  const coords = [
    [
      [-54, 39],
      [16, 18],
      [-34, -29],
      [66, -50],
    ],
    [
      [-60, -34],
      [30, -12],
      [-19, 37],
    ],
    [
      [-65, 29],
      [11, 5],
      [-35, -36],
    ],
  ];
  if (H > W) {
    coords[1] = [
      [-34, 34],
      [39, 2],
      [-59, -32],
    ];
    coords[2] = [
      [62, 37],
      [-42, 7],
      [-4, -41],
    ];
  }
  nodes = [];
  for (let [j, a] of islands.entries()) {
    const { x, y, w, h, id, depth } = a;
    isle(x, y, w, h, id, depth);
    for (let [u, v] of coords[j])
      nodes.push([round(x + u * f), round(y + v * f)]);
  }
  for (let i = 1; i < 10; i++) {
    const [x, y] = nodes[i - 1],
      [u, v] = nodes[i];
    if (i === 4 || i === 7) {
      if (H > W) {
        const end = i === 7 ? nodes[7] : nodes[4];
        let prev = [x, y];
        for (let j = 1; j <= 100; j++) {
          const t = j / 100,
            a = x + (end[0] - x) * t + 23 * sin(t * Math.PI),
            d = y + (end[1] - y) * t;
          for (let s of [-1, 1])
            line(prev[0] + s * 6, prev[1], a + s * 6, d, "#40273c", 2);
          b(a - 5, d, 12, 6, "#603140");
          b(a - 5, d, 12, 4, j % 2 ? "#dc8441" : "#ffb469");
          if (j % 6 === 0) for (let s of [-1, 1]) b(a + s * 6, d, 3, 5, ink);
          prev = [a, d];
        }
      } else bridge(x, y, u, v);
      continue;
    }
    for (let [r, k] of [
      [9, "#84453b"],
      [8, "#c78145"],
      [7, "#efaf5a"],
      [5, "#ffdf8e"],
    ]) {
      for (let n = 0; n <= 100; n++) {
        const t = n / 100,
          a = x + (u - x) * t + sin(t * 3.14) * (-10 + 20 * (i % 2)),
          d = y + (v - y) * (0.5 - 0.5 * cos(t * 3.14));
        el(a, d, round(r * f), max(1, round((r - 2) * f)), k);
        if (r === 5 && n % 8 === 0) b(a - 2, d + 1, 3, 1, "#f6b34d");
      }
    }
  }
  const plants = [
    [
      [-85, -6, 1.12],
      [-66, -18, 0.83],
      [-10, 57, 0.8],
      [45, 52, 1.3],
      [75, 11, 0.8],
      [87, 15, 1.04],
      [-33, -69, 0.82],
    ],
    [
      [0, -46, 1.1],
      [-76, 4, 1.18],
      [-59, 13, 0.83],
      [62, -33, 1.25],
      [79, -12, 0.82],
      [28, 52, 1.2],
      [42, 43, 0.79],
    ],
    [
      [-82, -16, 0.83],
      [-65, -33, 1.21],
      [-7, 56, 1.17],
      [44, 43, 0.83],
      [78, 22, 1.21],
      [93, 12, 0.81],
      [23, -58, 0.78],
    ],
  ];
  for (let [j, a] of islands.entries()) {
    for (let [dx, dy, s] of plants[j]) {
      const x = a.x + dx * f,
        y = a.y + dy * f;
      el(x + 3, y + 1, round(13 * s * f), round(4 * s * f), "#36245347");
      (a.id === 1 ? pine : oak)(x, y, s * f, a.id);
    }
    if (j === 0) mill(a.x + 31 * f, a.y - 19 * f, 0.92 * f, false);
    else
      citadel(
        a.x + (j === 1 ? -7 : 59) * f,
        a.y - (j === 1 ? 56 : 17) * f,
        (j === 1 ? 0.78 : 1.14) * f,
        a.id,
      );
  }
  flies = Array.from({ length: 112 }, () => [R(W), R(H), R(8)]);
  c = prev;
}
function scenery() {
  c.drawImage(skyLayer, 0, 0);
  const f = mapScale();
  if (profile.quality > 0) {
    for (let j = 0; j < 13; j++) {
      let k = clouds[j % 5],
        x = ((j * 157 + globalTime * (3 + (j % 4))) % (W + 220)) - 148,
        y = H * (0.083 + 0.031 * (j % 7)) + sin(j * 7) * 15;
      c.globalAlpha = 0.65 + (j % 3) * 0.16;
      c.drawImage(k, round(x), round(y));
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) {
      let x = (i * 217 + globalTime * 12) % W,
        y = H * 0.155 + sin(i * 13) * 14 + sin(globalTime + i) * 4;
      for (let j of [-1, 1])
        line(x, y, x + j * 4, y - 2 + sin(globalTime * 5 + i) * 2, "#334c77");
    }
  }
  c.drawImage(land, 0, 0);
  let a = islands[0];
  mill(a.x + 31 * f, a.y - 19 * f, 0.92 * f, true);
  for (let [j, z] of islands.entries()) {
    icon(z.x + [-15, 26, -44][j] * f, z.y + z.h - 6 * f, f, () =>
      waterfall(0, 0, 51 + j * 6),
    );
  }
  if (profile.quality >= 2)
    for (let j = 0; j < 10; j++) {
      let x = ((j * 149 + globalTime * 6) % (W + 210)) - 167;
      c.globalAlpha = 0.73;
      c.drawImage(
        clouds[6 + (j % 3)],
        round(x),
        round(H * (H > W ? 0.908 : 0.759) + sin(j * 3) * 15),
      );
    }
  c.globalAlpha = 1;
  if (profile.particles)
    for (let [x, y, k] of flies) {
      const a = globalTime * (0.45 + k * 0.1) + x;
      let u = x + sin(a) * 8,
        v = y + cos(a) * 6;
      if (k > 3 && sin(a) > 0.1) {
        b(u, v, 2, 1, cream);
        if (sin(a) > 0.96) {
          b(u - 1, v, 4, 1, cream);
          b(u, v - 2, 1, 5, cream);
        }
      }
    }
}
function medal(i) {
  const [x, y] = nodes[i],
    n = chapter * 10 + i + 1,
    on = level === n,
    free = n <= profile.level,
    boss = isBoss(n),
    stars = profile.stars[n - 1];
  const hot = btn(x - 22, y - 20, 44, 42, () => {
    level = n;
    tone(335, 0.085, 0.04, 554);
  });
  const k = on || hot ? 1.09 : 1;
  icon(x, y, k, () => {
    if (on) {
      glow(0, 0, 40, "#fff76d", 0.8);
      el(0, 1, 23, 19, "#ffec6599");
      el(0, 1, 21, 17, cream);
    }
    el(2, 6, 20, 14, "#2919386a");
    let colors = free
      ? ["#3a182d", "#af4828", "#fff58d", "#932033", "#f84635"]
      : boss
        ? ["#291934", "#4b2542", "#ffcc53", "#5a1b43", "#9d335a"]
        : ["#221b39", "#394864", "#b8daea", "#354266", "#506789"];
    colors.forEach((v, j) => el(0, 5 - j * 2, 18 - j, 14 - j, v));
    b(-7, -10, 14, 2, free ? "#ff9845" : "#ffffff37");
    if (!free) icon(14, 6, 0.84, () => lock(0, 0));
    if (boss && !on) costume(0, -15, 1, 2);
    if (stars || on)
      for (let j = 0; j < 3; j++)
        star((j - 1) * 10, 16 - abs(j - 1) * 2, 1, stars > j);
  });
  label(n, x, y - 2, n === 100 ? 11 : 13, hot ? gold : cream);
  if (on) {
    const h = y - 43 + sin(clock * 3) * 2;
    for (let j = 0; j < 7; j++) b(x - 6 + j, h + 16 + j, 13 - 2 * j, 1, gold);
    puppy(x, h, 0.95);
  }
}
function campaign() {
  scenery();
  for (let i = 0; i < 10; i++) if (level !== chapter * 10 + i + 1) medal(i);
  medal((level - 1) % 10);
  topBar();
  const mx = (W - 115) / 2,
    w = min(300, W - 470);
  panel(mx - w / 2, 10, w, 35);
  label(chapter + 1 + " / 10   " + B.zones[chapter + 1][1], mx, 26, 12, gold);
  for (let d of [-1, 1])
    uiButton(
      mx + (w / 2 - 19) * d - 14,
      14,
      28,
      26,
      d === 1 ? "›" : "‹",
      () => {
        chapter = (chapter + d + 10) % 10;
        level = clamp(profile.level, chapter * 10 + 1, chapter * 10 + 10);
        makeAtlas();
      },
      5,
      17,
    );
  const y = H - 61;
  panel(10, y, W - 20, 51);
  const gap = min(112, floor((W - 342) / 4));
  for (let [j, [title, dest, color]] of [
    ["Магазин", "shop", 3],
    ["Колода", "deck", 5],
    ["Мопсы", "pets", 6],
    ["Башня", "keep", 1],
  ].entries())
    uiButton(
      16 + j * gap,
      y + 6,
      gap - 4,
      37,
      title,
      () => go(dest),
      color,
      10.6,
      dest,
    );
  const a = 17 + gap * 4;
  b(a, y + 7, 2, 35, "#bd7548");
  label("Уровень " + level, a + 12, y + 15, 12, cream, "left");
  label(
    isBoss(level) ? B.boss[level / 5][1] : "3 волны",
    a + 12,
    y + 32,
    9.5,
    isBoss(level) ? "#ffac99" : "#bce5ff",
    "left",
  );
  coin(W - 215, y + 23);
  label(
    "+" + floor(reward(level) * (profile.stars[level - 1] ? 0.22 : 1)),
    W - 205,
    y + 23,
    11,
    gold,
    "left",
  );
  uiButton(
    W - 157,
    y + 6,
    140,
    37,
    level > profile.level ? "Закрыто" : "В бой",
    () =>
      level <= profile.level
        ? start(level)
        : tell("Сначала пройди уровень " + profile.level),
    level <= profile.level ? 2 : 4,
    15,
  );
}
// Small environmental landmarks for each chapter. Draw once on the terrain layer.
function habitat(x, y, scale, id) {
  const palettes = [
    ["#503233", "#a94331", "#e6933a", "#ffe184"],
    ["#511f31", "#bb3827", "#ff952b", "#fff485"],
    ["#1d468b", "#369bd7", "#75edff", "#f5ffff"],
    ["#31442e", "#2d8847", "#7ecf57", "#ffec9c"],
    ["#69214e", "#d4436b", "#ff8fb5", "#fff1f3"],
    ["#212448", "#007c73", "#39e9bf", "#dbff9b"],
    ["#29154e", "#7144bc", "#c485ff", "#fceeff"],
    ["#57245a", "#d44561", "#ff926f", "#fff296"],
    ["#36112c", "#9a2632", "#ff6b24", "#fff265"],
    ["#221538", "#7243bb", "#e56fff", "#ffe7fe"],
  ];
  const [edge, dark, lit, hi] = palettes[id];
  icon(x, y, scale, () => {
    el(4, 1, 15, 4, "#12152d5c");
    if (id === 0 || id === 1) {
      // A hive or a stack of split firewood.
      if (id === 0) {
        for (let j = 0; j < 5; j++) {
          let w = 10 - floor(j * j * 0.33);
          el(0, -4 - j * 4, w + 1, 4, edge);
          el(0, -5 - j * 4, w, 3, dark);
          el(-1, -6 - j * 4, w - 1, 2, lit);
          b(-w + 2, -7 - j * 4, 4, 1, hi);
        }
        el(0, -6, 3, 3, edge);
        b(-1, -5, 2, 2, ink);
        for (let k = 0; k < 3; k++) {
          b(-12 + k * 12, -19 - (k % 2) * 7, 4, 3, ink);
          b(-11 + k * 12, -19 - (k % 2) * 7, 2, 2, hi);
          b(-10 + k * 12, -21 - (k % 2) * 7, 3, 2, cream);
        }
      } else
        for (let [u, v] of [
          [-9, -4],
          [1, -4],
          [-4, -11],
        ]) {
          line(u - 2, v - 4, u + 11, v - 13, edge, 8);
          line(u - 2, v - 4, u + 11, v - 13, dark, 6);
          el(u, v, 5, 5, edge);
          el(u, v, 4, 4, lit);
          el(u, v, 2, 2, hi);
          b(u, v, 2, 1, dark);
        }
    } else if ([3, 7].includes(id)) {
      for (let [u, v, h] of [
        [0, 0, 23],
        [-8, -8, 10],
        [8, -4, 9],
      ]) {
        if (u) line(0, v, u, v, edge, 4);
        box(u - 3, v - h, 7, h + 2, edge);
        box(u - 2, v - h + 1, 5, h, dark);
        b(u - 1, v - h + 2, 2, h - 3, lit);
        el(u, v - h, 3, 2, id === 3 ? "#fd4270" : lit);
        b(u - 1, v - h - 2, 3, 2, hi);
      }
    } else if (id === 4 || id === 5) {
      for (let j = 0; j < 3; j++) {
        let u = [-9, 6, 0][j],
          v = [-12, -14, -23][j];
        b(u - 1, v, 3, -v, edge);
        b(u, v, 1, -v, lit);
        el(u, v, 7, 6, edge);
        el(u, v - 1, 6, 5, dark);
        el(u, v - 2, 4, 4, lit);
        el(u - 1, v - 2, 2, 3, hi);
        b(u - 3, v - 7, 7, 2, edge);
      }
    } else {
      for (let [u, h, w] of [
        [-7, 16, 5],
        [7, 20, 5],
        [0, 29, 6],
      ]) {
        for (let k = 0; k < h; k++) {
          let span = round(w * min(1, k / (h * 0.32)));
          b(u - span - 1, k - h, span * 2 + 3, 2, edge);
          if (k > 0) {
            b(u - span, k - h, span + 1, 1, lit);
            b(u + 1, k - h, span, 1, dark);
          }
          if (k > 2 && k < 0.62 * h) b(u - span + 1, k - h, 1, 1, hi);
        }
        b(u - 1, -h, 2, 3, hi);
      }
    }
  });
}
