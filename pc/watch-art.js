// Headquarters preview. Sky, landmarks and the projected path are one cached pixel layer.
// Actors and their hit boxes stay live in the foreground.
const horizons = {};
function skyline(area) {
  const oldSeed = seed;
  seed = 4721 * area;
  const snow = area === 2,
    desert = area === 3;
  const ramp = [
    [
      "#101330",
      "#1d2253",
      "#303163",
      "#4d447b",
      "#735482",
      "#a76881",
      "#f9a080",
    ],
    [
      "#101831",
      "#152f4c",
      "#1e4968",
      "#2b677e",
      "#459790",
      "#71cab9",
      "#c5f3d9",
    ],
    [
      "#492551",
      "#713658",
      "#a14450",
      "#ce5c47",
      "#eb7a46",
      "#ffa850",
      "#ffe789",
    ],
  ][area - 1];
  const earth = snow
    ? ["#54829a", "#72a1b5", "#94bcc6", "#c0e0e1"]
    : desert
      ? ["#6d3340", "#a45241", "#d07745", "#ffaa59"]
      : ["#172235", "#21344a", "#2f4757", "#405764"];
  const far = snow ? "#5588a1" : desert ? "#ad4d44" : "#493f65",
    mid = snow ? "#27516c" : desert ? "#743447" : "#232747";
  for (let j = 0; j < 7; j++) b(0, j * 7, 320, 8, ramp[j]);
  for (let j = 0; j < 95; j++) {
    const x = R(320),
      y = R(43);
    if (!desert) b(x, y, 1, 1, j % 3 ? edge : "#ffdd9e");
    if (j % 4 === 0) b(x, y + 3, R(31) + 6, 1, ramp[min(6, 1 + floor(y / 7))]);
  }
  if (snow)
    for (let k = 0; k < 2; k++)
      for (let x = 0; x < 320; x++) {
        const h = 7 + sin(x * 0.06 + k) * 6;
        b(x, 6 + k * 7 + h, 1, 7 + h, k ? "#4ba896" : "#387887");
        b(x, 12 + k * 7 + 2 * h, 1, 2, k ? "#a0f4ca" : "#80cfbd");
      }
  const sun = area === 2 ? 65 : 249;
  for (let j = 0; j < 3; j++)
    el(
      sun,
      28,
      21 - j * 5,
      21 - j * 5,
      j === 2 ? (desert ? "#ffed93" : "#fff7ce") : ramp[j + 4],
    );
  if (!desert) {
    el(sun + 4, 30, 3, 2, "#f1dab9");
    el(sun - 3, 23, 2, 1, "#f1dab9");
  }
  for (let j = 0; j < 27; j++)
    b(R(300), 26 + R(19), 10 + R(31), R(2) + 1, ramp[4 + R(3)]);
  b(0, 45, 320, 136, earth[1]);
  for (let x = 0; x < 320; x++) {
    const m = round(37 + 4 * sin(x * 0.05) - 9 * abs(sin(x * 0.07)) + R(3));
    b(x, m, 1, 49 - m, far);
    if (snow && m < 31) b(x, m, 1, 32 - m, edge);
  }
  if (area === 1) {
    for (let x = 0; x < 320; x += 5 + R(9)) {
      const h = 8 + R(20),
        w = 6 + R(10);
      b(x, 50 - h, w, h, mid);
      b(x, 50 - h, 2, h, "#363758");
      if (h > 21) {
        b(x + 3, 42 - h, 1, 9, coal);
        b(x + 3, 41 - h, 1, 1, "#ff4a42");
      }
      for (let i = 2; i < w - 1; i += 3)
        for (let j = 3; j < h; j += 4)
          if (R(4) === 0)
            b(x + i, 50 - h + j, 2, 1, j % 3 ? "#ffbd68" : "#85b9da");
    }
  } else if (desert) {
    for (let j = 0; j < 12; j++) {
      let x = R(320),
        h = 10 + R(23),
        w = 6 + R(23);
      for (let k = 0; k < h; k++) {
        let a = floor((k * k) / (h * 4));
        b(x - a, 50 - h + k, w + 2 * a, 1, mid);
        b(x - a, 50 - h + k, 3 + R(3), 1, far);
      }
      b(x, 50 - h, w, 2, "#eb7a46");
    }
  }
  for (let j = 0; j < 1500; j++) {
    let x = R(320),
      y = 49 + R(132);
    b(x, y, 1 + R(1 + floor((y - 48) / 9)), 1, earth[R(4)]);
  }
  for (let j = 0; j < 155; j++) {
    let x = R(320),
      y = 48 + R(14),
      h = 3 + R(12);
    if (j % 4 === 0) b(x, y - 2, 10, 3, earth[0]);
    if (desert) continue;
    for (let k = 0; k < h; k++) {
      const a = floor(k * 0.27);
      b(x - a, y - h + k, 2 * a + 1, 1, k % 4 === 1 ? mid : earth[0]);
      if (snow && k % 4 === 0) b(x - a, y - h + k, a + 1, 1, edge);
    }
  }
  const path = route(B.sectors[area][1]),
    len = path.at(-1).d,
    point = (s) => Battle.prototype.pos.call({ path }, s);
  const road = desert ? "#734b48" : snow ? "#445f73" : "#40415a";
  for (const [w, col] of [
    [92, coal],
    [84, earth[3]],
    [75, road],
  ])
    for (let j = 0; j < len + 220; j += 4) {
      const pos = point(j),
        [x, y] = projectWatch(pos.x + max(0, j - len), pos.y);
      const a = (((y - 101) / 209) * 4) / 9;
      el(
        round((x * 4) / 9),
        round((y * 4) / 9),
        max(1, round(a * w)),
        max(1, round((a * w * (y - 101)) / 510)),
        col,
      );
    }
  for (let j = 0; j < len + 220; j += 6) {
    const pos = point(j),
      [x, y] = projectWatch(pos.x + max(0, j - len), pos.y);
    const a = (((y - 101) / 209) * 4) / 9;
    if (j % 98 < 52)
      b((x * 4) / 9, (y * 4) / 9, max(1, 6 * a), max(1, a * 4), "#ecad57");
    b(
      (x * 4) / 9 + (R(120) - 60) * a,
      (y * 4) / 9,
      1 + R(3),
      1,
      desert ? "#654443" : "#343a51",
    );
  }
  // Roadside pylons and suspended lines frame the view.
  for (let side of [-1, 1]) {
    const X = (u) => 160 + u * side;
    for (let j = 0; j < 3; j++) {
      const x = X(87 + 28 * j),
        y = 66 + 21 * j,
        h = 29 + 20 * j;
      if (j > 0)
        for (let k = 0; k < 29; k++)
          for (let l = 0; l < 2; l++)
            b(
              x - k * side + l * 3,
              y - h + 5 + sin(k * 0.11) * 6 + l * 3,
              2,
              1,
              coal,
            );
      b(x, y - h, 2 + j, h, coal);
      b(x - 5 - j * 2, y - h + 4, 12 + j * 5, 2 + j, coal);
      b(x - 4, y - h + 10, 10, 1, steel);
      b(x, y - h, 1, h, zinc);
      b(x - 1, y - h - 1, 4, 2, "#ff583e");
    }
    for (let k = 0; k < 12; k++) {
      const x = X(117 + k * 4),
        y = 76 + k * 6;
      el(x, y, 9 + k, 4 + k, earth[0]);
      el(x - 1, y - 4, 9 + k, 4 + k, earth[2]);
      if (snow) el(x - 1, y - 9, 6 + k, 2 + k, edge);
    }
    for (let j = 0; j < 7; j++) {
      const x = X(61 + j * 12),
        y = 82 + 12 * j;
      b(x, y - 9 - j, 3 + j, j + 9, coal);
      b(x + 1, y - 8 - j, j + 1, 4 + j, amber);
      if (j) line(x, y - 4, x - side * 12, y - 16, steel, 2 + j / 3);
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = [275, 37, 295][j],
      y = 91 + j * 12;
    el(x, y + 3, 23, 4, "#15182d");
    for (let k of [-15, 8]) slab(x + k, y - 4, 8, 10, "#192134");
    slab(x - 18, y - 16, 36, 16, steel);
    slab(x - 15, y - 13, 30, 6, "#182431");
    b(x - 1, y - 14, 2, 8, coal);
    b(x - 7, y - 5, 14, 3, coal);
    b(x - 6, y - 4, 12, 1, zinc);
    slab(x - 9, y - 20, 18, 5, coal);
    b(x - 8, y - 19, 7, 2, "#ff4a42");
    b(x + 1, y - 19, 7, 2, "#78d2e8");
    b(x - 14, y - 6, 5, 3, amber);
    b(x + 9, y - 6, 5, 3, amber);
    for (let k of [-12, 7]) b(x + k, y, 6, 3, coal);
  }
  for (let j = 0; j < 20; j++) {
    const x = j * 17;
    b(x, 159 + R(6), 18, 25, "#151a2a");
    b(x, 161 + R(3), 17, 2, steel);
  }
  seed = oldSeed;
}
function watchScape(area) {
  if (!horizons[area]) {
    const prev = c,
      buf = layer();
    buf.width = 320;
    buf.height = 180;
    c = buf.getContext("2d");
    skyline(area);
    c = prev;
    horizons[area] = buf;
  }
  return horizons[area];
}
function armSide(i) {
  const a = "#" + B.arms[i][6];
  const size = [0, 24, 17, 28, 34, 27, 17][i];
  slab(-size, -3, size + 11, 6, steel, zinc);
  slab(-size - 1, -4, 5, 8, steel, edge);
  slab(-11, -6, 25, 12, "#344356", edge);
  b(-9, -5, 9, 2, a);
  slab(11, -4, 9, 5, steel);
  slab(18, -5, 10, 10, steel);
  b(25, -3, 2, 6, a);
  slab(6, 4, 6, 9, steel);
  slab(-4, 3, 7, 10, i === 2 ? a : steel);
  for (let j = 0; j < 4; j++) b(-8 + j * 3, -1, 2, 3, coal);
  if (i === 4) {
    slab(-7, -12, 18, 6, steel);
    slab(-9, -13, 5, 8, "#3d7591", a);
    slab(8, -13, 5, 8, steel);
  } else if (i === 3) {
    slab(-23, 1, 15, 5, "#af5334", amber);
    b(-4, 5, 8, 9, "#171f30");
  } else if (i === 6) {
    slab(-24, -6, 16, 12, "#596653", a);
    slab(-14, -7, 15, 17, steel);
    b(-10, -5, 2, 13, zinc);
    b(-6, -5, 2, 13, zinc);
  } else {
    slab(-1, -10, 8, 5, steel, a);
    if (i === 5) slab(-8, 4, 12, 10, "#738353", amber);
  }
}
function badgeFrame() {
  for (let j = 0; j < 5; j++) {
    const k = [coal, "#ac5725", "#ffc84a", "#fff3b7", "#9c3d31"][j];
    for (let y = -26 + j; y < 36 - j; y++) {
      const w = round(32 - j - max(0, y - 6) * 0.96);
      b(-w, y, 2 * w, 1, k);
    }
  }
  for (let j = 0; j < 3; j++)
    star((j - 1) * 15, -32 - 4 * (j % 2), j === 1 ? 1.6 : 1.15, true);
}
