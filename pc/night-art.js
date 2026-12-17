// Draw in local pixels. The same poses are exported as indexed sprites for Roblox.
const coal = "#101427",
  steel = "#405067",
  zinc = "#8496a1",
  edge = "#c3d5ce",
  amber = "#ffac46",
  mint = "#8bf6ac";
function slab(x, y, w, h, body, hi = zinc) {
  b(x, y, w, h, coal);
  b(x + 1, y + 1, w - 2, h - 2, body);
  b(x + 1, y + 1, w - 2, 1, hi);
}
function walker(i, f = 0) {
  const armored = i === 9,
    giant = i === 7,
    brute = i === 14 || giant;
  const skin = giant ? "#aa68cf" : i === 2 ? "#b4ce50" : "#68be84",
    lit = giant ? "#e29bec" : i === 2 ? "#e4f48e" : mint;
  const jacket = armored
    ? steel
    : i === 2
      ? "#ad3c43"
      : brute
        ? "#934132"
        : "#396285";
  el(1, 0, 9, 2, "#11132880");
  for (let j of [-1, 1]) {
    let k = j * (f ? 5 : 3);
    slab(k - 2, -8, 5, 8, "#324057");
    b(k - 2, -3, 6, 3, coal);
    b(k, -3, 3, 1, zinc);
  }
  c.save();
  c.translate(0, f);
  slab(-6, -15, 12, 10, jacket, armored ? edge : brute ? amber : "#6d8cab");
  b(-5, -6, 9, 2, coal);
  b(-1, -6, 2, 1, amber);
  if (brute) for (let k of [-8, 4]) slab(k, -16, 6, 9, jacket, amber);
  if (armored || giant) {
    slab(-5, -14, 10, 7, steel);
    b(-3, -11, 6, 1, amber);
    b(-3, -9, 4, 1, zinc);
  }
  slab(-5, -24, 13, 12, "#32685d", lit);
  b(-4, -22, 11, 7, skin);
  b(-4, -23, 4, 2, lit);
  b(1, -23, 3, 2, lit);
  b(6, -16, 2, 3, skin);
  for (let k of [-2, 4]) {
    b(k, -20, 4, 4, coal);
    b(k + 1, -19, 2, 2, giant ? "#ff465b" : "#ffe449");
  }
  b(0, -15, 6, 3, coal);
  b(1, -15, 2, 1, cream);
  b(4, -14, 1, 2, cream);
  if (armored || giant) {
    slab(-6, -26, 14, 6, steel, zinc);
    b(-3, -27, 9, 2, zinc);
    b(-4, -22, 13, 2, coal);
    b(1, -25, 3, 3, giant ? "#ff5355" : amber);
  } else {
    b(-5, -24, 7, 2, coal);
    b(-4, -25, 3, 2, coal);
    b(-2, -22, 2, 1, "#396650");
  }
  slab(-7, -13 + f, 10, 5, jacket, brute ? amber : zinc);
  slab(1, -13 + f, 9, 5, skin, lit);
  b(8, -13 + f, 3, 2, lit);
  if (giant) {
    slab(-10, -15, 7, 9, steel, amber);
    b(-8, -12, 3, 2, "#ff5246");
  }
  c.restore();
}
function ranger() {
  slab(-8, -12, 16, 12, "#41594c", "#acb878");
  slab(-8, -24, 16, 14, "#d28255", "#fddb92");
  b(-6, -20, 10, 6, "#ffcf92");
  b(-7, -14, 12, 3, "#67383b");
  b(-6, -15, 7, 2, "#f6975e");
  b(-8, -20, 13, 5, coal);
  b(-7, -19, 4, 2, "#63ffff");
  b(-2, -19, 5, 2, "#4ad2f3");
  b(-6, -19, 2, 1, "#ebffff");
  b(0, -19, 2, 1, "#ebffff");
  slab(-9, -25, 18, 6, "#71845a", "#c7d797");
  slab(-6, -28, 12, 5, "#708453", "#bbc987");
  b(-10, -21, 18, 2, coal);
  slab(5, -20, 5, 8, "#33483e");
  b(8, -27, 1, 8, coal);
  b(-2, -25, 4, 4, coal);
  b(-1, -24, 2, 2, amber);
  b(-5, -11, 11, 2, "#b84d38");
  b(-4, -11, 6, 1, "#ff9761");
  slab(-15, -9, 19, 6, steel);
  b(-20, -8, 8, 3, coal);
  b(-19, -8, 6, 1, zinc);
  b(-8, -11, 6, 2, coal);
  slab(1, -8, 7, 6, "#657349", "#acb878");
  b(-9, -6, 4, 3, "#ffb469");
}
function checkpoint() {
  el(2, 0, 38, 10, "#070e1f86");
  slab(-29, -38, 58, 43, steel, zinc);
  for (let j = 0; j < 7; j++) {
    for (let k = -27; k < 25; k += 8)
      b(
        k + (j % 2) * 3,
        -35 + j * 5,
        6,
        4,
        ["#394356", "#4d5a69", "#525d68"][(j + k + 27) % 3],
      );
  }
  slab(-13, -28, 26, 32, "#252939", "#94a8a6");
  for (let k = -11; k < 12; k += 12) {
    slab(k, -24, 11, 27, steel, zinc);
    for (let j = -19; j < 0; j += 4) b(k + 1, j, 9, 1, coal);
  }
  b(-8, -29, 16, 2, "#ff7134");
  b(-6, -29, 12, 1, cream);
  for (const x of [-25, 15]) {
    slab(x, -29, 11, 12, "#ff8738");
    b(x + 2, -25, 7, 6, "#ffdf83");
    b(x + 5, -28, 1, 10, coal);
    b(x + 1, -24, 9, 1, coal);
    slab(x, -14, 11, 17, "#526076");
    for (let j = 0; j < 3; j++) b(x + 2, -12 + 4 * j, 7, 2, coal);
  }
  slab(-33, -39, 66, 8, "#757870", edge);
  for (let j = -30; j < 29; j += 8)
    for (let h = 0; h < 4; h++) b(j + h, -37 + h, 4, 1, amber);
  slab(-26, -62, 3, 24, steel);
  slab(-29, -63, 9, 6, "#e33c39", "#ffb962");
  slab(20, -58, 3, 21, steel);
  slab(14, -58, 15, 7, "#ffbc5a", cream);
  b(16, -55, 11, 2, "#ffffd3");
  b(21, -57, 1, 5, coal);
  icon(0, -37, 1.14, ranger);
  for (let x of [-32, 14]) {
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 2; k++)
        slab(x + j * 3 + k * 10, j * 5 - 6, 11, 6, "#816447", "#ddaf6b");
  }
}
function defenseDetail(id) {
  const ice = "#81edff", fire = "#ff7352", lime = "#9fee56", violet = "#cf88ff";
  switch (id) {
    case 5:
      slab(-22, -21, 22, 4, coal, edge);
      slab(-10, -26, 13, 6, steel, fire);
      b(-9, -24, 4, 3, fire);
      break;
    case 6:
      slab(-14, -31, 14, 9, "#2484b0", ice);
      slab(4, -23, 8, 15, "#139eaa", ice);
      b(6, -19, 3, 8, cream);
      break;
    case 7:
    case 11:
      el(0, -4, 18, 6, coal);
      el(0, -5, 16, 5, id === 7 ? "#639830" : "#403455");
      for (const x of [-10, -2, 6])
        slab(x, -10 - x % 3, 5, 4, id === 7 ? lime : violet, cream);
      break;
    case 8:
      for (let x = -17; x < 17; x += 7) {
        line(x, -11, x - 4, -22, coal, 5);
        line(x, -13, x - 4, -22, edge, 3);
      }
      break;
    case 9:
      for (const y of [-23,-19,-15]) slab(-22, y, 18, 4, coal, amber);
      slab(-16,-23,4,13,steel,edge);
      el(5,-16,7,7,coal);
      el(5,-17,5,5,amber);
      break;
    case 10:
      for (const x of [-14,-6,2]) {
        slab(x,-27,8,16,"#7f482f",amber);
        b(x+2,-25,4,5,coal);
      }
      break;
    case 12:
      slab(-11,-22,22,18,"#266156",mint);
      b(-2,-20,5,13,cream);
      b(-6,-16,13,5,cream);
      break;
    case 13:
      for (const y of [-25,-16]) slab(-22,y,23,5,"#5c408d",violet);
      b(-20,-20,19,3,"#fbd9ff");
      slab(-2,-26,11,17,steel,violet);
      break;
    case 14:
    case 17: {
      const col = id === 14 ? violet : ice;
      slab(-5,-28,11,20,steel,col);
      for (const y of [-24,-19,-14]) slab(-9,y,19,4,coal,col);
      el(0,-26,6,5,col);
      b(-3,-29,5,3,cream);
      if (id === 17) line(-5,-27,-17,-18,ice,2);
      break;
    }
    case 15:
      for (const x of [-11,0,11]) {
        el(x,-9,7,7,steel);
        for (let k=0;k<8;k++)
          b(x+round(6*cos(k*.785))-1,-10+round(6*sin(k*.785)),3,3,edge);
        el(x,-9,3,3,fire);
      }
      break;
    case 16:
      for (const x of [-18,-6,6]) {
        slab(x,-24,12,23,"#476887","#adc6ee");
        slab(x+3,-21,6,16,steel,edge);
      }
      break;
    case 18:
      line(4,-13,-10,-26,coal,14);
      line(4,-13,-10,-26,"#834543",10);
      slab(-19,-31,17,10,steel,fire);
      b(-16,-28,11,4,coal);
      break;
    case 19:
      for (const x of [-12,0,12]) {
        el(x,-5,7,6,coal);
        el(x,-7,6,4,steel);
        b(x-2,-11,5,4,fire);
      }
      break;
    case 20:
      slab(-18,-22,36,19,"#a34038",fire);
      for (const x of [-15,-9,6,12]) slab(x,-19,4,13,coal,amber);
      slab(-5,-17,11,9,coal,edge);
      b(-2,-14,5,3,fire);
      break;
  }
}
function nightGun(i, rank = 1, kit = 0) {
  el(1, 1, 16, 4, "#12152a92");
  if (i < 3) {
    slab(-10, -10, 21, 12, steel);
    for (let j = 0; j < 2; j++)
      for (let k = -1; k < 2; k++)
        slab(k * 9 - 5 + j * 2, -8 + j * 4, 11, 6, "#896644", "#dbb57c");
    slab(-4, -17, 9, 9, "#556852", "#94a57e");
    if (i === 1) {
      slab(-14, -21, 24, 9, "#465958", "#92afa1");
      slab(-20, -20, 9, 5, steel);
      b(-22, -20, 3, 6, coal);
      slab(-7, -23, 10, 4, steel);
      slab(1, -17, 7, 9, "#8a6937", amber);
      for (let j = 0; j < 3; j++) b(3, -14 + 2 * j, 4, 1, "#ffe799");
    } else {
      line(1, -15, -9, -28, coal, 8);
      line(2, -15, -8, -28, steel, 6);
      line(4, -14, -6, -27, zinc, 2);
      slab(-11, -29, 10, 6, steel, edge);
      b(-9, -27, 6, 2, coal);
      line(9, -10, 2, -20, coal, 3);
      line(10, -10, 3, -20, zinc);
    }
  } else if (i === 3) {
    for (let x of [-15, 10]) slab(x, -15, 5, 17, steel, edge);
    for (let x = -13; x < 15; x += 7) {
      for (let k = 0; k < 2; k++) {
        line(x, -11 + k * 5, x + 6, -5 + k * 5, coal, 2);
        line(x, -5 + k * 5, x + 6, -11 + k * 5, coal, 2);
        line(x, -11 + k * 5, x + 6, -5 + k * 5, edge);
        line(x, -5 + k * 5, x + 6, -11 + k * 5, zinc);
      }
      b(x, -10, 3, 2, "#fff4cd");
    }
  } else {
    slab(-17, -16, 34, 17, "#696d76", edge);
    slab(-18, -5, 36, 7, steel, zinc);
    b(-16, -13, 32, 8, coal);
    for (let j = -16; j < 13; j += 8)
      for (let k = 0; k < 6; k++) b(j + 5 - k, -12 + k, 4, 1, amber);
    for (let x of [-14, 10]) slab(x, -20, 5, 6, "#ff5233", "#ffefac");
  }
  if (kit > 4) defenseDetail(kit);
  else if (kit) {
    if (i === 1) {
      slab(-21, -14, 16, 5, steel, mint);
      b(-22, -15, 3, 6, coal);
      slab(-6, -24, 12, 6, "#176c75", mint);
    } else if (i === 2) {
      slab(-16, -29, 13, 9, "#903c26", amber);
      b(-14, -27, 8, 3, "#ffdf63");
      slab(-12, -16, 18, 7, "#b34e28", "#ffae44");
    } else if (i === 3) {
      for (const x of [-15, 10]) slab(x, -19, 6, 8, "#138fa3", "#befbff");
      for (let x = -12; x < 10; x += 8) {
        line(x, -13, x + 4, -7, "#50ecff", 2);
        line(x + 4, -7, x + 8, -13, "#c8ffff", 2);
      }
    } else {
      slab(-18, -22, 36, 14, "#778796", "#c5d4db");
      slab(-20, -25, 40, 6, steel, edge);
      b(-12, -17, 24, 5, coal);
      b(-10, -16, 7, 2, mint);
      b(3, -16, 7, 2, mint);
    }
  }
  for (let j = 0; j < rank; j++) {
    b(-5 + j * 4, -3, 5, 5, coal);
    b(-4 + j * 4, -2, 3, 3, rank === 3 ? mint : amber);
  }
}
function nightTerrain() {
  const prev = c,
    buf = layer();
  buf.width = 960;
  buf.height = 540;
  c = buf.getContext("2d");
  const area = game.sector,
    cold = area === 2,
    hot = area === 3;
  const checkpointBoxes = B.sites[area];
  seed = 5762 + 863 * (area - 1);
  b(0, 0, 960, 540, "#253744");
  for (let j = 0; j < 1900; j++) {
    const x = R(960),
      y = R(540);
    el(
      x,
      y,
      6 + R(40),
      3 + R(18),
      pick(["#283844", "#34474d", "#263640", "#2b4047", "#263b41"]),
    );
  }
  for (let j = 0; j < 4600; j++) {
    const x = R(960),
      y = R(540);
    b(x, y, 1 + R(5), 1, pick(["#192736", "#516559", "#4c6360", "#152531"]));
    if (j % 8 === 0) {
      b(x, y - 3, 1, 3, "#789368");
      b(x + 2, y - 2, 1, 2, "#587660");
    }
  }
  function upright(x, y, draw) {
    icon(x, y, 1, () => {
      if (portrait) c.rotate(-Math.PI / 2);
      draw();
    });
  }
  for (let j = 0; j < 260; j++) {
    const x = R(965),
      y = R(100) + (j % 2 ? 438 : 0);
    if (hot) {
      if (j % 4 === 0)
        upright(x, y, () => {
          el(0, 0, 14, 6, "#603340");
          slab(-8, -21, 17, 20, "#a95542", "#ffb469");
          slab(-6, -27, 10, 14, "#d7804c", "#ffce7b");
        });
      continue;
    }
    if ((x < 185 || (x > 340 && x < 475)) && y > 62 && y < 143) continue;
    upright(x, y, () => {
      el(3, 0, 13, 4, "#142031");
      b(-2, -16, 5, 18, coal);
      for (let k = 0; k < 3; k++) {
        const w = 13 - 3 * k;
        for (let l = 0; l < w; l++) {
          const u = -8 - k * 9 - l;
          b(l - w, u, 2 * (w - l), 2, "#102433");
          if (cold && l > 4) b(l - w, u, 2 * (w - l), 1, "#bde6fa");
          else if (l > 1)
            b(
              l - w + 1,
              u,
              Math.max(1, w - l),
              1,
              l % 3 ? "#1d4546" : "#337066",
            );
        }
      }
    });
  }

  if (cold || hot) {
    const img = c.getImageData(0, 0, 960, 540),
      d = img.data;
    for (let j = 0; j < d.length; j += 4) {
      const v = d[j];
      if (v > 110) continue;
      if (cold) {
        d[j] = v * 2 + 8;
        d[j + 1] = d[j + 1] * 1.9;
        d[j + 2] = d[j + 2] * 2.05;
      } else {
        d[j] = v * 2.9 + 31;
        d[j + 1] = d[j + 1] * 1.4;
        d[j + 2] = d[j + 2] * 0.94;
      }
    }
    c.putImageData(img, 0, 0);
  }
  for (const [w, col] of [
    [34, "#14232e"],
    [32, "#4b565d"],
    [30, "#172337"],
    [28, "#626778"],
    [27, "#494e61"],
    [24, "#646879"],
    [23, "#53596b"],
  ]) {
    for (let j = 0; j < game.len; j += 2) {
      const p = game.pos(j);
      el(round(p.x / 2), round(p.y / 2), w, w, col);
    }
  }
  for (let j = 0; j < 3600; j++) {
    let p = game.pos(R(game.len)),
      x = p.x / 2 + R(41) - 20,
      y = p.y / 2 + R(41) - 20;
    b(x, y, 1 + R(5), 1, pick(["#676a79", "#424859", "#45495b"]));
    if (j % 162 === 0)
      for (let k = 0; k < 5; k++) {
        const u = x + R(7) - 3,
          v = y + R(5);
        line(x, y, u, v, "#303548");
        x = u;
        y = v;
      }
  }
  for (let j = 12; j < game.len - 125; j += 49) {
    const p = game.pos(j),
      q = game.pos(j + 24);
    line(p.x / 2, p.y / 2, q.x / 2, q.y / 2, "#dfb265", 2);
  }
  for (const [j, [x, y]] of checkpointBoxes.entries()) {
    upright(x / 2, y / 2, () => {
      el(4, 4, j < 3 ? 48 : 32, 10, "#10142682");
      if (j < 3) {
        slab(-41, -60, 82, 63, "#3d495b", "#556678");
        for (let k = -35; k <= 30; k += 14) {
          slab(k, -32, 11, 26, "#151d30");
          for (let l = 0; l < 3; l++)
            b(
              k + 2,
              -29 + l * 8,
              7,
              5,
              (k + l + j) % 3 ? "#254251" : "#f59750",
            );
          if (k % 3) line(k, -9, k + 9, -25, "#644747", 3);
        }
        slab(-44, -62, 88, 31, "#485568", "#819096");
        for (let u = -39; u < 38; u += 10) b(u, -57, 1, 24, "#353c51");
        for (let k = 0; k < 2; k++) {
          slab(-34 + 17 * k, -59, 16, 16, steel, zinc);
          el(-26 + 17 * k, -51, 5, 5, coal);
          b(-27 + 17 * k, -56, 2, 10, zinc);
          b(-31 + 17 * k, -52, 10, 2, zinc);
        }
        if (cold) {
          b(-43, -63, 86, 5, "#daf7ff");
          for (let j = 0; j < 10; j++) b(-42 + 8 * j, -60, 5, R(6), "#daf7ff");
        }
        if (hot) {
          slab(-42, -63, 84, 7, "#984535", "#ffb961");
          slab(-19, -76, 4, 19, steel);
          b(-15, -75, 18, 8, "#f46b31");
        }
        slab(21, -74, 4, 22, steel);
        slab(19, -76, 8, 6, "#ff452e", "#ffe78e");
        slab(15, -13, 25, 17, "#75593d", "#bb8250");
        line(17, -10, 37, 1, "#ad8255", 2);
      } else if (j === 6 || j === 8) {
        for (let l = 0; l < 3; l++) {
          const x = l * 11 - 18,
            y = (l % 2) * 4;
          slab(x, y - 15, 11, 16, "#9c4738", "#ed9860");
          b(x + 1, y - 9, 9, 3, "#efb753");
          b(x + 1, y - 4, 9, 2, coal);
        }
      } else {
        const col = j % 2 ? "#945044" : "#637789";
        slab(-28, -20, 57, 20, col, zinc);
        slab(-17, -29, 32, 17, col, edge);
        slab(-15, -26, 14, 11, "#263546", "#73a2bd");
        slab(0, -26, 13, 11, "#172739", "#688899");
        for (let k of [-18, 16]) {
          el(k, 0, 7, 7, coal);
          el(k, 0, 3, 3, zinc);
        }
        b(-27, -15, 5, 4, "#ffe4a8");
        b(24, -14, 4, 4, "#ff4845");
        b(-24, -10, 47, 2, steel);
        if (j === 4 || j === 7) {
          b(-9, -32, 9, 4, "#ff5846");
          b(1, -32, 8, 4, "#66cfff");
        }
      }
    });
  }
  for (const [lx, ly] of B.lamps[area]) {
    const x = lx / 2,
      y = ly / 2;
    upright(x, y, () => {
      const x = 0,
        y = 0;
      b(x, y - 34, 4, 36, coal);
      b(x + 1, y - 32, 1, 30, zinc);
      slab(x - 11, y - 36, 15, 6, "#ffe89b", cream);
      glow(x - 4, y - 30, 35, "#ffc45c", 0.48);
      glow(x - 5, y, 50, "#ffb95d", 0.21);
    });
  }
  for (const [j, [x, y]] of checkpointBoxes.entries()) {
    const light = j < 3 ? [21, -73] : j === 4 || j === 7 ? [0, -29] : null;
    if (light)
      upright(x / 2, y / 2, () =>
        glow(light[0], light[1], 40, j === 7 ? "#58aaff" : "#ff5036", 0.39),
      );
  }
  glow(867, 271, 104, "#ffab43", 0.27);
  map.width = round((W * 5) / 3);
  map.height = round((H * 5) / 3);
  c = map.getContext("2d");
  c.imageSmoothingEnabled = false;
  b(0, 0, map.width, map.height, "#162334");
  if (portrait) {
    c.save();
    c.translate(map.width, (map.height * 94) / H);
    c.rotate(Math.PI / 2);
    c.drawImage(buf, 0, 0, (map.height * (H - 232)) / H, map.width);
    c.restore();
  } else c.drawImage(buf, 0, 0, map.width, map.height);
  c = prev;
}
function nightButton(x, y, w, h) {
  uiButton(x, y, w, h, "", openHQ, 7);
  icon(x + 18, y + h - 5, (h - 7) / 26, () => walker(1, 0));
  label(
    tr("ЗОМБИ"),
    x + w / 2 + 11,
    y + h / 2 - 1,
    h > 40 ? 14 : 12,
    "#c0ff7b",
  );
  buttons.at(-1).zombie = true;
}
function fieldCards() {
  if (!game?.zombie) return book.cards;
  if (game.cardBook !== book) {
    game.cardBook = book;
    game.labels = book.zCards.map((card, i) => {
      const kit = book.kits[game.kits[i - 1]];
      if (!kit) return card;
      const copy = card.slice();
      copy[1] = kit.name;
      copy[9] = kit.desc;
      return copy;
    });
  }
  return game.labels;
}
function gunIcon(i, x, y, s) {
  if (game.zombie) icon(x + 2, y + 8 * s, 0.6 * s, () => nightGun(i, 1, game.kits[i - 1]));
  else icon(x, y, s, () => weapon(i - 1, 0, 0));
}
function nightHint(i) {
  return i > 2
    ? tr("Ставь на дорогу")
    : i
      ? tr("Ставь рядом с дорогой")
      : tr("Оружие у дороги, преграды на дороге");
}
function nightHelp(x, y) {
  const w = min(474, W - 14);
  panel(x - w / 2, y - 177, w, 354);
  label(book.sectors[game.sector][0], x, y - 144, 18, mint);
  book.zHelp.forEach((s, j) => label(s, x, y - 105 + 29 * j, 12, cream));
  uiButton(x - 84, y + 119, 168, 41, tr("Понятно"), back, 2, 13);
}
