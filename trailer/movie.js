const en = process.env.TRAILER_LANGUAGE === "en";
// Render on the same pixel-art canvas as the game, using the embedded font and sprites.
const { createCanvas, GlobalFonts } = require("@napi-rs/canvas");
const fs = require("node:fs"),
  vm = require("node:vm");
const page = fs.readFileSync("index.html", "utf8");
const js = page.split("<script>")[1].split("</script>")[0];
GlobalFonts.register(
  Buffer.from(page.match(/base64,([A-Za-z0-9+/=]+)/)[1], "base64"),
  "Russo",
);
const canvas = createCanvas(1, 1);
const storage = new Map();
const context = vm.createContext({
  document: {
    createElement: () => createCanvas(1, 1),
    querySelector: () => canvas,
    addEventListener() {},
    documentElement: {},
  },
  window: {},
  localStorage: {
    getItem: (key) => storage.get(key),
    setItem: (key, v) => storage.set(key, v),
  },
  navigator: { maxTouchPoints: 5 },
  matchMedia: () => ({ matches: false }),
  requestAnimationFrame() {},
  console,
  innerWidth: 390,
  innerHeight: 844,
  devicePixelRatio: 1,
});
canvas.style = {};
canvas.getBoundingClientRect = () => ({
  left: 0,
  top: 0,
  width: context.innerWidth,
  height: context.innerHeight,
});
canvas.setPointerCapture = () => {};
function run(code) {
  return vm.runInContext(code, context);
}
run(js);
const art = run(`({
init(ctx,s){c=ctx;clock=s;seed=691;profile.hat=2;profile.dog=1;keep=3},
castle,weapon,star,oak,pine,b,el,icon,R,pick,hero(ctx,x,y,z,s){
 c=ctx;clock=s;profile.hat=2;profile.dog=1;icon(x,y,z,()=>{c.translate(-455,-109);castle()})}
})`);
const { loadImage } = require("@napi-rs/canvas"),
  { once } = require("events");
const W = 1280,
  H = 720,
  dir = (process.env.RENDER_DIR || "build/trailer") + "/",
  stage = createCanvas(W, H),
  g = stage.getContext("2d");
const { PI, sin, cos, min, max, round, abs, pow, exp } = Math,
  tau = PI * 2;
const cl = (x) => min(1, max(0, x)),
  ease = (x) => cl(x) ** 2 * (3 - 2 * cl(x)),
  pop = (x) => 1 + 2.7 * (cl(x) - 1) ** 3 + 1.7 * (cl(x) - 1) ** 2,
  out = (x) => 1 - (1 - cl(x)) ** 4,
  frac = (x) => x - Math.floor(x);
const rand = (x) => frac(sin(x * 218.19 + 8) * 9157.32);
const night = "#120e32",
  gold = "#ffd03d",
  white = "#fffee6",
  pink = "#ff497e";
function box(x, y, w, h, k) {
  g.fillStyle = k;
  g.fillRect(x, y, w, h);
}
function poly(points, k) {
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.closePath();
  g.fillStyle = k;
  g.fill();
}
function layerAt(x, y, z, r, fn) {
  g.save();
  g.translate(x, y);
  g.rotate(r);
  g.scale(z, z);
  fn();
  g.restore();
}
function gradient(x, y, u, v, colors) {
  let gr = g.createLinearGradient(x, y, u, v);
  colors.forEach((c, i) => gr.addColorStop(i / (colors.length - 1), c));
  return gr;
}
function light(x, y, r, k) {
  let q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, k);
  q.addColorStop(1, k.slice(0, 7) + "00");
  box(x - r, y - r, 2 * r, 2 * r, q);
}
function shine(x, y, r, t = 0) {
  if (r < 1) return;
  light(x, y, r * 1.6, "#fff5859a");
  layerAt(x, y, r * 0.05, t, () =>
    poly([0, -23, 4, -4, 18, 0, 4, 4, 0, 23, -4, 4, -18, 0, -4, -4], white),
  );
}
function rays(x, y, s, r, a, col) {
  layerAt(x, y, r, 0, () => {
    for (let j = 0; j < 20; j++) {
      let v = j * PI * 0.1 + s;
      poly([0, 0, cos(v), sin(v), cos(v + a), sin(v + a)], col);
    }
  });
}
function stream(x, y, t, k = "#ffda55", n = 48, speed = 1) {
  for (let i = 0; i < n; i++) {
    let a = i * 2.4,
      r = rand(i) * speed,
      life = cl(t * (1.15 + rand(i + 8) * 0.7) - rand(i + 19) * 0.19);
    if (life <= 0 || life >= 1) continue;
    let dist = (54 + 480 * r) * (1 - (1 - life) ** 2);
    layerAt(
      x + cos(a) * dist,
      y + sin(a) * dist + 190 * life * life,
      (1 - life) * (0.7 + rand(2 * i)),
      a + life * 3,
      () => box(-6, -4, 8 + 14 * rand(i), 10, i % 3 ? k : white),
    );
  }
}
function motes(t, kind = 0) {
  for (let i = 0; i < 46; i++) {
    let u = frac(rand(i) + t * (0.03 + 0.09 * rand(157 + i))),
      x = rand(i + 23) * 1450 - 80 + 65 * sin(4 * u + rand(i) * 5),
      y = 820 * u - 50;
    let sz = 3 + rand(i + 88) * 9;
    if (kind === 1) {
      layerAt(x, y, sz, t * 2 + i, () => {
        g.scale(0.3 + 0.7 * abs(sin(t * 4 + i)), 1);
        poly(
          [-1, 0, -0.7, -0.55, 0, -0.65, 1, 0, 0.7, 0.5, 0, 0.66],
          i % 2 ? "#ffdeebbb" : "#ffb6e4cc",
        );
      });
    } else if (kind === 2) {
      layerAt(x, y, sz, t + i, () =>
        poly([-1, 0, 0, -0.32, 0.8, 0, 0, 0.35], "#d2ffffa0"),
      );
    } else {
      if (i % 6 === 0)
        shine(x, 720 - y, sz * 1.6 * (0.6 + 0.4 * sin(5 * t + i)));
      else box(x, 720 - y, sz * 0.59, sz * 0.59, "#ffec8788");
    }
  }
}
const cache = new Map();
function lettering(text, size, scheme = "yellow") {
  const k = text + "/" + size + "/" + scheme;
  if (cache.has(k)) return cache.get(k);
  const font = size + "px Russo";
  g.font = font;
  const w = Math.ceil(g.measureText(text).width + size * 0.46),
    h = round(size * 1.47);
  const tile = createCanvas(w, h),
    c = tile.getContext("2d");
  c.font = font;
  c.translate(w / 2, h / 2 + size * 0.34);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  let cols = {
    yellow: ["#ffffea", "#ffed74", "#ffd33f", "#ff8a0a"],
    ice: ["#ffffff", "#d8ffff", "#73efff", "#4988fa"],
    coral: ["#fff4d2", "#ffb3cf", "#ff75a0", "#ec2871"],
    snow: ["#ffffff", "#ffffff", "#fffbe9", "#ffc989"],
  }[scheme];
  let grad = c.createLinearGradient(0, -size * 0.76, 0, 0);
  [0, 0.49, 0.5, 1].forEach((v, i) => grad.addColorStop(v, cols[i]));
  for (let [y, l, color] of [
    [0.094, 0.202, "#10102a"],
    [0, 0.194, "#161533"],
    [0.043, 0.114, scheme === "ice" ? "#174097" : "#833625"],
    [0, 0.038, cols[0]],
  ]) {
    c.lineWidth = Math.max(2, l * size);
    c.strokeStyle = color;
    c.strokeText(text, 0, y * size);
  }
  c.fillStyle = grad;
  c.fillText(text, 0, 0);
  cache.set(k, tile);
  return tile;
}
function words(text, size, x, y, sc, angle, kind, glint = -1) {
  if (sc < 0.015) return;
  const tile = lettering(text, size, kind),
    w = tile.width,
    h = tile.height;
  layerAt(x, y, sc, angle, () => {
    g.imageSmoothingEnabled = true;
    g.drawImage(tile, -w / 2, -h / 2);
    if (glint > 0 && glint < 1) {
      let xx = (w + size) * (glint - 0.5);
      g.save();
      g.beginPath();
      g.moveTo(xx - size * 0.25, -h / 2);
      g.lineTo(xx + size * 0.02, -h / 2);
      g.lineTo(xx - size * 0.32, h / 2);
      g.lineTo(xx - size * 0.59, h / 2);
      g.closePath();
      g.clip();
      g.globalCompositeOperation = "screen";
      g.globalAlpha *= 0.45;
      g.drawImage(tile, -w / 2, -h / 2);
      g.restore();
    }
  });
}
function sash(x, y, w, col) {
  poly(
    [
      x - w / 2 - 36,
      y - 14,
      x - 40,
      y - 14,
      x - 40,
      y + 47,
      x - w / 2 - 44,
      y + 47,
      x - w / 2 - 23,
      y + 14,
    ],
    night,
  );
  poly(
    [
      x + w / 2 + 36,
      y - 14,
      x + 40,
      y - 14,
      x + 40,
      y + 47,
      x + w / 2 + 44,
      y + 47,
      x + w / 2 + 23,
      y + 14,
    ],
    night,
  );
  box(x - w / 2 - 5, y - 37, w + 10, 79, night);
  box(x - w / 2, y - 31, w, 65, col);
  box(x - w / 2 + 4, y - 27, w - 8, 56, night);
}
function medal(x, y, z) {
  layerAt(x, y, z, 0, () => {
    for (let [r, c] of [
      [1, night],
      [0.966, "#fff391"],
      [0.921, "#e28520"],
      [0.889, "#33204c"],
      [0.842, "#1461cc"],
    ]) {
      layerAt(0, 0, r, 0, () =>
        poly(
          [
            -262, -160, -182, -161, 0, -235, 182, -161, 262, -160, 242, 99, 178,
            180, 0, 269, -178, 180, -242, 99,
          ],
          c,
        ),
      );
    }
    rays(0, 0, 0, 218, 0.12, "#a4f5ff30");
  });
}
function intro(t) {
  let x = 640,
    y = 316;
  box(0, 0, W, H, gradient(0, 0, 0, H, ["#120d38", "#153987", "#160e41"]));
  light(x, y, 610, "#389bffce");
  rays(x, y, t * 0.11, 900, 0.105, "#51e1ff20");
  motes(t);
  stream(x, y, t - 0.03, gold, 87, 1.66);
  let k = pop((t + 0.1) / 0.54);
  medal(x, y, 0.95 * k);
  let s =
    0.88 +
    0.12 * pop(t / 0.32) -
    0.22 * (1 - ease(t / 0.18)) +
    0.014 * sin(t * 4);
  g.save();
  g.beginPath();
  g.rect(0, 0, 1280, 538);
  g.clip();
  art.hero(g, x, 310 + (1 - pop((t + 0.06) / 0.52)) * 332, 7.3 * s, 4.19 + t);
  g.restore();
  let z = pop((t - 0.22) / 0.44);
  layerAt(640, 525, z, -0.038, () => {
    sash(0, 0, 823, gold);
    words(
      en ? "PUG ON GUARD" : "МОПС НА СТРАЖЕ",
      89,
      0,
      -4,
      1,
      0,
      "yellow",
      (t - 0.85) * 1.8,
    );
  });
  for (let j = -1; j < 2; j++) {
    let sc = pop((t - 0.62 - 0.12 * (j + 1)) / 0.29);
    if (sc > 0.03)
      layerAt(
        x + j * 89,
        638 - abs(j) * 11,
        sc * (j === 0 ? 8 : 6),
        j * 0.22,
        () => art.star(-0.5, -0.5),
      );
  }
  shine(729, 133, 33 * cl(1 - abs(t - 1.08) * 4), t);
  shine(282, 482, 29 * cl(1 - abs(t - 0.8) * 4), t);
}
function card(x, y, r, s, i) {
  if (s < 0.01) return;
  let [a, b, col] = [
    ["#22c7ff", "#1c4185", "#acefff"],
    ["#ffb338", "#a62b24", "#fff5a2"],
    ["#cb68ff", "#391787", "#ffd4ff"],
  ][i];
  layerAt(x, y, s, r, () => {
    for (let [w, h, fill] of [
      [80, 104, night],
      [74, 98, col],
      [68, 92, "#371539"],
      [64, 88, gradient(0, -88, 0, 88, [a, b])],
    ]) {
      let m = 12;
      poly(
        [
          -w,
          -h + m,
          -w + m,
          -h,
          w - m,
          -h,
          w,
          -h + m,
          w,
          h - m,
          w - m,
          h,
          -w + m,
          h,
          -w,
          h - m,
        ],
        fill,
      );
    }
    rays(0, -5, 0, 63, 0.12, "#fffacd30");
    light(0, -5, 66, "#fff5b344");
    art.icon(0, -7, 6, () => art.weapon([2, 1, 3][i], 0, 0));
    art.star(-10, 54, 2);
    shine(61, -83, 9);
  });
}
function promo(t, kind) {
  const cyan = kind === 2;
  let x = 955,
    y = 346,
    a = cl(t / 0.22) * (1 - ease((t - 2.27) / 0.3));
  if (a === 0) return;
  g.save();
  g.globalAlpha = a;
  box(
    385,
    0,
    900,
    H,
    gradient(400, 0, 1130, 0, ["#090f2700", "#120e348a", "#0d0a2ce6"]),
  );
  light(x, y, 410, cyan ? "#047fe683" : "#ff804040");
  rays(x, y, t * 0.18, 357, 0.11, "#ffffff0d");
  g.translate(240 * (1 - out(t / 0.48) + ease((t - 2.3) / 0.32)), 0);
  if (cyan) {
    stream(x, y, t - 0.04, "#86f9ff", 67, 1.16);
    for (let i = 0; i < 10; i++) {
      let u = i * 2.4 + 0.12 * t,
        r = 226 + 36 * sin(i + t * 2);
      layerAt(x + r * cos(u), y + r * sin(u), 1, u, () => {
        poly([-47, 0, 3, -11, 53, 0, 0, 8], "#4ebafe");
        poly([-45, 0, 3, -11, 53, 0], "#e1ffff");
      });
    }
    words("20", 250, x, y - 70, pop(t / 0.31), -0.07, "ice", (t - 0.72) * 1.2);
    words(
      en ? "BOSSES" : "БОССОВ",
      96,
      x,
      y + 92,
      pop((t - 0.115) / 0.32),
      -0.07,
      "snow",
      (t - 0.82) * 1.3,
    );
    shine(x + 120, y - 162, 29 * cl(1 - abs(t - 1.4) * 3), t);
  } else {
    for (let i of [0, 2, 1]) {
      let j = i - 1,
        z = pop((t - 0.12 - i * 0.18) / 0.41);
      card(
        x + j * 143 * z,
        y - 92 + abs(j) * 28 + sin(t * 3 + i) * 8,
        j * 0.235 * z,
        z * (j === 0 ? 1.09 : 0.94),
        i,
      );
    }
    words(
      en ? "30 DEFENSE" : "30 КАРТ",
      en ? 76 : 108,
      x,
      y + 86,
      pop((t - 0.13) / 0.38),
      -0.055,
      "yellow",
      (t - 0.84) * 1.34,
    );
    words(
      en ? "CARDS" : "ОБОРОНЫ",
      en ? 90 : 68,
      x,
      y + 175,
      pop((t - 0.26) / 0.34),
      -0.055,
      "snow",
      (t - 0.96) * 1.35,
    );
    stream(x, y - 130, t - 0.48, gold, 32, 0.78);
  }
  g.restore();
}
function field(t, f) {
  let seg = Math.floor((t - 2) / 6),
    u = t - 2 - 6 * seg,
    z = 1,
    X = 640,
    Y = 360;
  if (seg === 0) {
    let q = ease((u - 1.6) / 0.72) * (1 - ease((u - 4.18) / 0.77));
    z += 0.26 * (1 - out(u / 0.65)) + 0.85 * q;
    X -= q * 255;
    Y += q * (18 + u * 7);
  } else if (seg === 1) {
    let q = ease((u - 1.62) / 0.7) * (1 - ease((u - 3.57) / 0.68));
    z += 1.36 * q;
    X += q * 349;
    Y -= q * 72;
  } else {
    let q = 1 - ease((u - 3.65) / 0.92);
    z += q * (0.9 + 0.3 * (1 - out(u / 0.65)));
    X -= q * 290;
    Y += q * (58 - u * 30);
  }
  X = max(640 / z, min(1280 - 640 / z, X));
  Y = max(360 / z, min(720 - 360 / z, Y));
  g.imageSmoothingEnabled = false;
  g.drawImage(
    f,
    round(640 - X * z),
    round(360 - Y * z),
    round(1280 * z),
    round(720 * z),
  );
  let vign = g.createRadialGradient(640, 350, 240, 640, 350, 765);
  vign.addColorStop(0, "#00000000");
  vign.addColorStop(1, "#13082441");
  box(0, 0, W, H, vign);
  if (!seg) promo(u - 1.92, 0);
  if (seg === 1) {
    motes(t, 1);
    let a = u - 2.48;
    if (a > 0 && a < 1.32) {
      let x = 381,
        y = 266;
      let k = pop(a / 0.255) * (1 - ease((a - 0.79) / 0.45));
      stream(x, y, a, "#e1fd38", 50, 0.88);
      layerAt(x, y, k, -0.183, () => {
        let arr = [];
        for (let j = 0; j < 28; j++) {
          let v = (j * PI) / 14,
            r = j % 2 ? 0.58 : 1 + rand(j) * 0.23;
          arr.push(219 * r * cos(v), 135 * r * sin(v));
        }
        poly(arr, night);
        layerAt(0, 0, 0.91, 0, () => poly(arr, "#dcff47"));
        words(en ? "TOOT!" : "ПУК!", en ? 111 : 127, 0, 0, 1, 0, "snow");
      });
    }
  } else if (seg === 2) {
    motes(t, 2);
    promo(u - 0.9, 2);
  }
}
function finale(s) {
  const { oak, pine, b, el, icon, R, pick } = art;
  art.init(g, s + 0.42);
  box(0, 0, W, H, gradient(0, 0, 0, H, ["#0962c9", "#36c6ff", "#fff8ba"]));
  light(922, 288, 520, "#fffacbc9");
  rays(922, 288, s * 0.093, 1175, 0.125, "#ffffff27");
  layerAt(-25, -14, 3.3, 0, () => {
    for (let [x, y, z] of [
      [15, 68, 1],
      [144, 34, 0.5],
      [203, 99, 0.9],
      [386, 66, 0.95],
      [100, 143, 1.3],
    ]) {
      icon(x + sin(s * 0.42 + y) * 12, y, z, () => {
        for (let [h, col] of [
          [6, "#82e1fa"],
          [3, "#d4f7ff"],
          [0, "#ffffed"],
        ]) {
          for (let [x, y, r] of [
            [-30, 4, 11],
            [-16, 1, 15],
            [0, -4, 22],
            [22, 1, 15],
            [41, 7, 9],
          ])
            el(x, y + h, r, round(r * 0.77), col);
          b(-44, h + 8, 99, 5, col);
        }
      });
    }
    for (let j = 0; j < 3; j++)
      for (let x = 0; x < 415; x += 2) {
        let y =
          135 +
          j * 19 +
          13 * Math.sin(0.033 * x + j * 2 + s * 0.06) +
          7 * Math.cos(0.07 * x + j * 8) -
          R(4);
        b(x, y, 2, 130, ["#5597bb", "#4178a3", "#305b7d"][j]);
      }
    for (let i = 0; i < 38; i++)
      pine(i * 12, 183 + R(10), 0.65 + rand(i) * 0.6);
    for (let i = 0; i < 24; i++)
      oak(i * 18, 206 + R(9), 1 + rand(i + 16) * 0.6);
    el(85, 241, 207, 54, "#479843");
    el(91, 242, 198, 52, "#8ac632");
    el(93, 243, 188, 47, "#bbdc43");
    for (let j = 0; j < 240; j++) {
      let x = R(280),
        y = 202 + R(40);
      b(x, y, 2 + R(5), 1 + R(2), pick(["#86bb35", "#fff997", "#b8ea43"]));
    }
    for (let j = 0; j < 50; j++) {
      let x = 128 - j * 2 + round(28 * sin(j * 0.09)),
        r = 9 + round(j * 0.7);
      b(x - r - 3, 189 + j, 2 * r + 5, 1, "#a17a3e");
      b(x - r, 189 + j, 2 * r, 1, "#ffcf6a");
    }
    for (let [x, y, z] of [
      [3, 212, 1.8],
      [36, 240, 1.7],
      [193, 241, 1.5],
      [395, 209, 2.4],
    ])
      oak(x, y, z);
  });
  art.hero(
    g,
    936,
    336 + (1 - pop((s + 0.05) / 0.55)) * 520,
    9.3 + 0.23 * sin(s * 2.7),
    s + 1.6,
  );
  for (let [x, y, z] of [
    [782, 785, 5],
    [1253, 772, 5.8],
    [1325, 790, 7],
  ])
    oak(x + sin(s) * 15, y, z);
  motes(s);
  stream(927, 340, s - 0.17, gold, 65, 1.3);
  let q = pop(s / 0.45);
  layerAt(350, 308, 1 + 0.023 * sin(s * 2), -0.077, () => {
    for (let j = -1; j < 2; j++) {
      let z = pop((s - 0.6 - (j + 1) * 0.31) / 0.36);
      if (z > 0.01)
        layerAt(j * 106, -185 + abs(j) * 12, z * (j ? 6.6 : 10), j * 0.16, () =>
          art.star(-0.5, -0.5),
        );
    }
    words(en ? "PUG" : "МОПС", 186, 0, -43, q, 0, "yellow", (s - 1.77) / 0.68);
    words(
      en ? "ON GUARD" : "НА СТРАЖЕ",
      92,
      0,
      101,
      pop((s - 0.19) / 0.39),
      0,
      "snow",
      (s - 1.95) / 0.71,
    );
  });
  let k = pop((s - 0.5) / 0.43);
  if (k > 0.01)
    layerAt(358, 558, k, 0, () => {
      sash(0, 0, 496, gold);
      g.font = "32px Russo";
      g.fillStyle = white;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(
        en ? "100 LEVELS  •  10 WORLDS" : "100 УРОВНЕЙ  •  10 ЛОКАЦИЙ",
        0,
        1,
      );
    });
  shine(1025, 116, 48 * cl(1 - abs(s - 1.72) * 3), 0.12);
  shine(562, 248, 32 * cl(1 - abs(s - 2.36) * 3), 0.1);
}
function swipe(t, at, k, col) {
  const d = t - at;
  if (abs(d) > 0.34) return;
  g.save();
  if (k === -1) {
    g.translate(1280, 0);
    g.scale(-1, 1);
  }
  let v = d * 4780;
  for (let j = 0; j < 36; j++) {
    let y = j * 20,
      dx = round((0.5 - j / 36) * 275 + 70 * rand(j + at));
    let start = round(v - 282 + dx),
      end = round(v + 1552 + dx);
    box(start - 151, y, end - start + 244, 21, col);
    box(start - 84, y, end - start + 125, 21, white);
    box(start - 61, y, end - start + 94, 21, night);
    box(start, y, end - start, 21, "#233ba2");
    box(start + 22, y, end - start - 44, 21, "#11205b");
    for (let i = 0; i < 5; i++) {
      let x =
        i % 2
          ? start - 200 - rand(i + j * 33) * 246
          : end + 148 + rand(i + j * 32) * 236;
      box(x, y, 12 + rand(i + j * 22) * 71, 18, i % 3 ? col : white);
    }
  }
  let sc = 1.1 - ease(abs(d) / 0.225);
  if (sc > 0.02)
    layerAt(640 + d * 1890, 360, sc * 20, d * 2, () => art.star(-0.5, -0.5));
  g.restore();
}
let old = -1,
  im;
async function render(t) {
  g.resetTransform();
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = false;
  art.init(g, t);
  if (t < 2) intro(t);
  else if (t < 20) {
    let i = Math.floor((t - 2) * 24);
    if (old !== i) {
      im = await loadImage(
        dir + "frames/" + String(i).padStart(3, "0") + ".png",
      );
      old = i;
    }
    field(t, im);
  } else finale(t - 20);
  for (let [a, k, col] of [
    [2, 1, gold],
    [8, -1, "#ff89c6"],
    [14, 1, "#62edff"],
    [20, -1, gold],
  ])
    swipe(t, a, k, col);
}
(async () => {
  if (process.argv[2] === "movie") {
    for (let j = 0; j < 1152; j++) {
      await render(j / 48);
      if (!process.stdout.write(stage.data()))
        await once(process.stdout, "drain");
      if (j % 144 === 0) console.error(j);
    }
  } else {
    const times = process.argv.slice(2).map(Number);
    for (let [j, t] of times.entries()) {
      await render(t);
      fs.writeFileSync(
        dir + "frame" + String(j).padStart(2, "0") + ".jpg",
        stage.toBuffer("image/jpeg", 96),
      );
    }
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
