const touchDevice =
  !window.setDisplay &&
  (navigator.maxTouchPoints > 0 || matchMedia("(pointer:coarse)").matches);
let savedProfile;
try {
  savedProfile = JSON.parse(
    window.initialSave ||
      (window.writeCheckpoint ? "null" : null) ||
      localStorage.getItem("mops-v4") ||
      localStorage.getItem("pug-save-v2") ||
      localStorage.getItem("pug-save") ||
      "null",
  );
} catch {}
const profile = loadProfile(savedProfile);
selectLanguage();
if (touchDevice && savedProfile?.quality == null) {
  profile.quality = 1;
  profile.lights = false;
}
let scene = "map",
  mode = "",
  game,
  stage = 1,
  region = 0,
  path = [],
  building = false,
  W = 720,
  H = 405,
  clock = 0,
  globalTime = 0,
  toast = "",
  ttl = 0,
  ac,
  sound = profile.sound,
  labels = [],
  buttons = [],
  mouse = [-1, -1],
  level = profile.level,
  chapter = zone(profile.level),
  keep = profile.rank + 1,
  choice = 1,
  page = 0,
  swap = 0,
  fort = false,
  selected = 0,
  focus = null,
  full = Boolean(window.setDisplay && profile.full),
  oldMode = "",
  last = 0,
  stepAcc = 0;
const own = (i) => profile.mods.includes(i + 1),
  defs = book.cards
    .slice(1)
    .map((a, i) => [
      a[1],
      a[3],
      a[4],
      a[5],
      a[6],
      ["#ffa536", "#ff6941", "#6befff", "#ce85ff"][i] ||
        "#" + book.colors[a[2]],
    ]);
function save() {
  const data = JSON.stringify(profile);
  const err = () => tell(tr("Не удалось сохранить прогресс"));
  try {
    if (window.writeCheckpoint)
      window
        .writeCheckpoint(data)
        .then((ok) => {
          if (!ok) err();
        })
        .catch(err);
    else localStorage.setItem("mops-v4", data);
  } catch {
    err();
  }
}
function go(name) {
  scene = name;
  mode = "";
  ttl = 0;
  choice = name === "pets" ? profile.dog : name === "keep" ? profile.skin : 1;
  page = 0;
  fort = false;
  swap = 0;
  focus = null;
  selected = 0;
  if (name !== "battle") game = null;
  if (name === "map") {
    chapter = zone(level);
    makeAtlas();
  }
}
function buy(cost, fn) {
  if (cost > profile.gold) {
    tell(tr("Не хватает золота"));
    tone(150, 0.15, 0.05, 62);
    return;
  }
  profile.gold -= cost;
  fn();
  save();
  tone(740, 0.19, 0.045, 1420);
}
function shadeColor(hex, k) {
  return (
    "#" +
    [1, 3, 5]
      .map((i) =>
        clamp(round(parseInt(hex.slice(i, i + 2), 16) * k), 0, 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
let previewDog = 0;
function fur(i) {
  return "#" + book.pugs[previewDog || profile.dog][i];
}
function costume(x, y, z, id) {
  icon(x, y, z, () => {
    const hats = [
      "",
      "",
      "#....#....#/gg..ggg..gg/#ggggggggg#/golggrgglog/#ooooooooo#",
      ".....gv...../.....uv...../....vuvv..../...vutuvv.../..vvguuuvv../.vvuvuvuvvv./uuuuuuuuuuuu/kkkkkkkkkkkk",
      "...........rr/rrrrrrrrrrro./rrrrrwrrrrr.r/kkkkkkkkkkk..",
      "..sssssss../.sllllllls./slgggsgggls/lllltblllll",
      ".k.......k./.kk.....kk./.krk...krk./.krk...krk./.kkk...kkk.",
      "..kkkkkkk../..kskkkkk../..kdkkkkk../..rrrrrrr../..rrrgrrr../kkkkkkkkkkk",
    ];
    if (id > 1)
      sprite(
        hats[id],
        -5,
        id === 3 ? -5 : id === 4 ? 0 : id === 5 ? -2 : -3,
        paints,
      );
  });
}
function puppy(x, y, z = 1, id = profile.dog, hat = profile.hat) {
  const old = profile.hat;
  previewDog = id;
  profile.hat = hat;
  icon(x, y, z, () => {
    c.beginPath();
    c.rect(-23, -38, 47, 56);
    c.clip();
    c.translate(-455, -109 - round(sin(clock * 3)));
    castle();
  });
  previewDog = 0;
  profile.hat = old;
}
function crest(type, x, y, z = 1) {
  icon(x, y, z, () => {
    const p = {
      ...paints,
      k: ink,
      b: "#3aa5ff",
      t: "#91f6ff",
      e: "#73cb39",
      n: "#3c5e93",
    };
    if (type === "pets") {
      puppy(0, 1, 0.45, profile.dog, 1);
      return;
    }
    if (type === "keep") {
      citadel(0, 10, 0.31, 1);
      return;
    }
    if (type === "gear") {
      for (let i = 0; i < 8; i++)
        box(
          round(cos(i * 0.785) * 8) - 2,
          round(sin(i * 0.785) * 8) - 2,
          5,
          5,
          "#95aaca",
        );
      for (let [r, k] of [
        [8, ink],
        [7, "#ebf8ff"],
        [6, "#97b3d4"],
        [4, "#3a3660"],
        [2, "#202039"],
      ])
        el(0, 0, r, r, k);
      return;
    }
    if (type === "shop") {
      rect(-9, -6, 19, 15, "#ad532a");
      b(-7, 0, 15, 7, "#ffb749");
      b(-2, 0, 6, 8, ink);
      b(0, 3, 1, 1, gold);
      for (let i = 0; i < 5; i++) {
        let u = -10 + 4 * i;
        box(u, -8, 5, 9, ink);
        b(u, -7, 4, 6, i % 2 ? cream : "#ff5041");
        b(u, -7, 4, 2, i % 2 ? "#fff" : "#ffb852");
        b(u, -2, 4, 2, i % 2 ? "#fcbe52" : "#bf3038");
      }
      return;
    }
    if (type === "deck") {
      rect(-9, -9, 13, 16, "#ff8033");
      rect(-6, -6, 14, 16, "#4a87d3");
      b(-4, -4, 10, 10, "#7eecff");
      star(1, 1, 1);
      return;
    }
    if (type === "shield") {
      sprite(
        "......g....../...gggwggg.../gggtttttttggg/gtbbbbbbbbbtg/gtbbbbbbbbbtg/gtbbbwwwbbbtg/gtbbwwwwwbbtg/gtbbbwwwbbbtg/.gtbbbbbbbtg./.gtbbbbbbbtg./..gtbbbbbtg../...gtbbbtg.../....ggtgg..../......g......",
        -6,
        -7,
        p,
      );
      return;
    }
    if (type === "heart")
      sprite(
        "..###...###../.#rrr#.#rrr#./#rwwrr#rrrrr#/#rwrrrrrrrrr#/#rrrrrrrrrrh#/.#rrrrrrrrh#./..#rrrrrrh#../...#rrrrh#.../....#rrh#..../.....#h#...../......#......",
        -6,
        -5,
        p,
      );
  });
}
function uiButton(x, y, w, h, title, fn, style = 0, size = 11, symbol) {
  const hot = btn(x, y, w, h, fn);
  panel(x, y, w, h, style);
  if (hot) box(x + 3, y + 3, w - 6, h - 8, "#fff7ca27");
  if (symbol)
    crest(
      symbol,
      x + (title ? 17 : w / 2),
      y + h / 2 - 1,
      min(1, (h - 8) / 21),
    );
  if (title)
    label(
      title,
      x + w / 2 + (symbol ? 10 : 0),
      y + h / 2 - 1,
      size,
      style === 4 ? "#d7c5d0" : cream,
    );
}
function currency(x, y, stars = false) {
  panel(x, y, 89, 33);
  icon(x + 16, y + 15, 1.75, () => (stars ? star(0, 0) : coin(0, 0)));
  label(
    stars ? profile.stars.reduce((s, n) => s + n, 0) + "/300" : profile.gold,
    x + 54,
    y + 15,
    12,
    stars ? cream : gold,
  );
}
function openOverlay(k) {
  oldMode = mode;
  mode = k;
}
function topBar(title) {
  if (scene === "map") {
    panel(10, 10, 153, 35);
    puppy(31, 28, 0.68);
    label(tr("Мопс на страже"), 102, 26, 12.5, cream);
    btn(10, 10, 153, 35, () => go("pets"));
  } else {
    uiButton(10, 10, 75, 35, tr("‹ Карта"), () => go("map"), 5, 12);
    panel(90, 10, 157, 35);
    label(title, 168, 26, 14, gold);
  }
  currency(W - 277, 11, true);
  currency(W - 184, 11);
  uiButton(W - 91, 11, 35, 33, "?", () => openOverlay("help"), 5, 16);
  uiButton(
    W - 52,
    11,
    40,
    33,
    "",
    () => openOverlay("settings"),
    0,
    12,
    "gear",
  );
}
const gradeNames = ["Низкое", "Среднее", "Высокое", "Ультра"];
function resized() {
  const w = max(cv.clientWidth || innerWidth, 1),
    h = max(1, cv.clientHeight || innerHeight);
  touchUI = touchDevice || (!window.setDisplay && w <= 550);
  const before = portrait;
  portrait = touchUI && w < h;
  if (before !== portrait && game) zoom(1);
  const ratio = clamp(w / h, 0.285, 6);
  W = portrait ? max(420, round(744 * ratio)) : max(720, round(405 * ratio));
  H = portrait ? max(744, round(420 / ratio)) : max(405, round(720 / ratio));
  const height = min(
    profile.res || round(h * min(touchUI ? 2 : 4, devicePixelRatio || 1)),
    floor(8192 / ratio),
    4320,
    floor(Math.sqrt(22900000 / ratio)),
  );
  cv.width = round(height * ratio);
  cv.height = height;
  world.width = W;
  world.height = H;
  world.getContext("2d").imageSmoothingEnabled = false;
  stampSky = "";
  if (!game || !clouds.length) makeAtlas();
  if (
    game &&
    (map.width !== round((W * 5) / 3) || map.height !== round((H * 5) / 3))
  )
    terrain();
}
function display() {
  if (window.setDisplay)
    window
      .setDisplay(full)
      .catch(() => tell(tr("Не удалось изменить режим окна")));
  else if (
    full &&
    !document.fullscreenElement &&
    !document.documentElement.requestFullscreen
  ) {
    full = false;
    tell(tr("Открой игру с экрана «Домой»"));
  } else if (full && !document.fullscreenElement)
    document.documentElement.requestFullscreen().catch(() => {
      full = false;
      tell(
        touchUI
          ? tr("Открой игру с экрана «Домой»")
          : tr("В браузере используй F11"),
      );
    });
  else if (!full && document.fullscreenElement) document.exitFullscreen();
  profile.full = full;
  save();
  resized();
}
function changeFull() {
  full = !full;
  display();
}
document.addEventListener("fullscreenchange", () => {
  if (!window.setDisplay) full = !!document.fullscreenElement;
  resized();
});
function options() {
  let u = W / 2 - 178,
    v = H / 2 - 177;
  if (!portrait) panel(u, v, 356, 354);
  if (!portrait) {
    label(tr("Настройки"), u + 24, v + 21, 17, gold, "left");
    languageButtons(u + 252, v + 7, 42, 29);
  }
  const rows = [
    [tr("Режим экрана"), full ? tr("Весь экран") : tr("Оконный"), changeFull],
    [
      tr("Разрешение"),
      profile.res
        ? cv.width + " × " + cv.height
        : tr("Авто · ") + cv.width + " × " + cv.height,
      (d) => {
        const opts = [0, 720, 900, 1080, 1440, 2160];
        profile.res =
          opts[(opts.indexOf(profile.res) + d + opts.length) % opts.length];
        display();
      },
    ],
    [
      tr("Графика"),
      tr(gradeNames[profile.quality]),
      (d) => {
        profile.quality = (profile.quality + d + 4) % 4;
        profile.lights = profile.quality >= 2;
        profile.particles = profile.quality >= 1;
        stampSky = "";
        makeAtlas();
      },
    ],
    [
      tr("Частота кадров"),
      profile.limit ? profile.limit + " FPS" : tr("Без лимита"),
      (d) => {
        let a = [30, 60, 90, 120, 144, 0];
        profile.limit = a[(a.indexOf(profile.limit) + d + a.length) % a.length];
      },
    ],
    [
      tr("Освещение"),
      profile.lights ? tr("Вкл.") : tr("Выкл."),
      () => {
        profile.lights = !profile.lights;
        stampSky = "";
        makeAtlas();
      },
    ],
    [
      tr("Частицы и погода"),
      profile.particles ? tr("Вкл.") : tr("Выкл."),
      () => (profile.particles = !profile.particles),
    ],
    [
      tr("Звук"),
      sound ? tr("Вкл.") : tr("Выкл."),
      () => (profile.sound = sound = !sound),
    ],
  ];
  if (window.gamePortal) rows.shift();
  if (portrait) {
    v = H / 2 - 254;
    panel(u - 15, v, 386, 508);
    label(tr("Настройки"), u + 5, v + 28, 20, gold, "left");
    languageButtons(u + 244, v + 8, 55, 40);
    rows.forEach(([name, val, fn], i) => {
      const y = v + 55 + 52 * i;
      box(u - 4, y, 364, 48, i % 2 ? "#251c30" : "#392a40");
      label(name, u + 5, y + 24, 13, cream, "left");
      label(val, u + 252, y + 24, 12, "#8fe6ff");
      for (let d of [-1, 1])
        uiButton(
          u + 230 + d * 83,
          y + 2,
          43,
          44,
          d < 0 ? "‹" : "›",
          () => {
            fn(d);
            save();
          },
          5,
          21,
        );
    });
    uiButton(
      W / 2 - 110,
      v + 438,
      220,
      51,
      tr("Готово"),
      () => (mode = oldMode),
      2,
      17,
    );
    return;
  }
  rows.forEach(([name, val, fn], i) => {
    const y = v + 43 + 35 * i;
    box(u + 13, y, 330, 31, i % 2 ? "#251c30" : "#392a40");
    label(name, u + 22, y + 14, 11, cream, "left");
    label(val, u + 246, y + 14, 10.5, "#8fe6ff");
    for (let d of [-1, 1])
      uiButton(
        u + 232 + d * 79,
        y + 2,
        27,
        26,
        d < 0 ? "‹" : "›",
        () => {
          fn(d);
          save();
        },
        5,
        16,
      );
  });
  label(
    window.gamePortal
      ? tr("Размер игры подстраивается под экран.")
      : touchUI
        ? tr("На телефоне можно играть в обеих ориентациях.")
        : tr("Пропорции подстраиваются под окно. F11 — весь экран."),
    W / 2,
    v + 296,
    9,
    "#dccde4",
  );
  uiButton(
    W / 2 - 78,
    v + 310,
    156,
    32,
    tr("Готово"),
    () => (mode = oldMode),
    2,
    13,
  );
}
function cardArt(i, x, y, z) {
  const col = "#" + book.colors[book.cards[i][2]];
  el(x, y, 17 * z, 15 * z, "#171020");
  glow(x, y, 20 * z, col, 0.32);
  icon(x, y, z * 1.64, () => weapon(i - 1, 0, 0));
}
function swapSlot(i, k) {
  if (swap) {
    profile.deck[k] = swap;
    save();
    tell(tr("Колода обновлена"));
    swap = 0;
  } else {
    choice = i;
    page = floor((i - 1) / 10);
  }
}
function stock(i) {
  const a = fort ? book.talents[i] : book.cards[i];
  return {
    a,
    have: (fort ? profile.mods : profile.cards).includes(i),
    cost: fort ? a[3] : price(i),
    req: fort ? a[2] : required(i),
    eq: !fort && profile.deck.includes(i),
  };
}
function shop() {
  const deck = scene === "deck",
    u = round(W / 2) - 336,
    v = round(H / 2) - 139;
  if (deck) {
    label(
      swap ? tr("Выбери карту для замены") : tr("Боевая колода"),
      W / 2,
      v - 6,
      12,
      swap ? gold : cream,
    );
    profile.deck.forEach((i, k) => {
      let x = u + 44 + k * 147,
        y = v + 5;
      panel(x, y, 141, 45, swap ? 3 : 0);
      cardArt(i, x + 22, y + 22, 0.96);
      label(book.cards[i][1], x + 89, y + 14, 11);
      label(k + 1 + "   •   " + book.cards[i][3], x + 88, y + 30, 10, gold);
      btn(x, y, 141, 45, () => swapSlot(i, k));
    });
  } else {
    uiButton(
      u + 117,
      v + 1,
      211,
      35,
      tr("Карты обороны"),
      () => {
        fort = false;
        choice = 1;
        page = 0;
      },
      fort ? 0 : 5,
      12,
      "deck",
    );
    uiButton(
      u + 338,
      v + 1,
      211,
      35,
      tr("Защита ворот"),
      () => {
        fort = true;
        choice = 1;
      },
      fort ? 5 : 0,
      12,
      "keep",
    );
  }
  const cols = fort ? 4 : 5,
    w = floor(670 / cols),
    top = v + (deck ? 54 : 42);
  for (let j = 0; j < cols * 2; j++) {
    let x = u + (j % cols) * w,
      y = top + floor(j / cols) * 81,
      i = fort ? j + 1 : j + 1 + page * 10;
    const a = fort ? book.talents[i] : book.cards[i],
      have = (fort ? profile.mods : profile.cards).includes(i),
      req = fort ? a[2] : required(i),
      cost = fort ? a[3] : price(i);
    panel(x, y, w - 5, 77, i === choice ? 3 : 0);
    box(x + 5, y + 5, w - 15, 64, i === choice ? "#653d2f" : "#30253f");
    const col = fort ? "#ffd371" : "#" + book.colors[a[2]];
    b(x + 6, y + 5, w - 17, 2, col);
    label(a[1], x + w / 2 - 3, y + 15, 11);
    if (fort) modIcon(i - 1, x + w / 2, y + 37, 1.52);
    else cardArt(i, x + w / 2 - 3, y + 36, 0.91);
    label(
      profile.level < req
        ? tr("Ур. ") + req
        : !fort && profile.deck.includes(i)
          ? tr("В колоде")
          : have
            ? fort
              ? tr("Установлено")
              : tr("Куплено")
            : cost + tr(" зол."),
      x + w / 2 - 3,
      y + 60,
      9.8,
      col,
    );
    btn(x, y, w - 5, 77, () => {
      choice = i;
      swap = 0;
    });
  }
  if (!fort)
    for (let j = 0; j < 3; j++)
      uiButton(
        W / 2 - 115 + 78 * j,
        top + 162,
        73,
        23,
        j * 10 + 1 + " – " + (j * 10 + 10),
        () => {
          page = j;
          choice = 1 + j * 10;
          swap = 0;
        },
        j === page ? 5 : 0,
        10,
      );
  const i = choice,
    a = fort ? book.talents[i] : book.cards[i];
  const y = v + 244;
  panel(u, y, 668, 80);
  label(
    fort ? a[1] : a[1] + "  ·  " + book.ranks[a[2]] + "  ·  " + a[9],
    u + 16,
    y + 15,
    12,
    gold,
    "left",
  );
  label(
    fort
      ? a[4]
      : book.effects[i] +
          tr(" • Каждый ") +
          (a[7] - (profile.dog === 8 ? 1 : 0)) +
          tr("-й удар"),
    u + 16,
    y + 35,
    10,
    cream,
    "left",
  );
  label(
    fort
      ? tr("Остаётся у ворот во всех боях")
      : tr("Урон ") +
          a[5] +
          tr("    Дальность ") +
          round(a[4] * (profile.dog === 7 ? 1.1 : 1)) +
          tr("    Цена в бою ") +
          a[3],
    u + 16,
    y + 55,
    10,
    "#a0daff",
    "left",
  );
  buyCardButton(u + 463, y + 19, 189, 40, 12);
}
function buyCardButton(x, y, w, h, size) {
  const i = choice,
    { eq, have: owned, cost, req: need } = stock(i);
  const inactive = eq || (fort && owned) || profile.level < need || swap;
  uiButton(
    x,
    y,
    w,
    h,
    swap
      ? tr("Выбери слот")
      : eq
        ? tr("В колоде")
        : fort && owned
          ? tr("Установлено")
          : profile.level < need
            ? tr("С уровня ") + need
            : owned
              ? tr("В колоду")
              : tr("Купить за ") + cost,
    () => {
      if (inactive) return;
      const after = () => {
        if (fort) {
          tell(tr("Защита установлена"));
          return;
        }
        scene = "deck";
        swap = i;
      };
      if (owned) after();
      else
        buy(cost, () => {
          (fort ? profile.mods : profile.cards).push(i);
          after();
        });
    },
    inactive ? 4 : 2,
    size,
  );
}
function chooseDog(i) {
  const owned = profile.dogs.includes(i);
  buy(owned ? 0 : book.pugs[i][2], () => {
    if (!owned) profile.dogs.push(i);
    profile.dog = i;
  });
}
function pets() {
  const u = W / 2 - 334,
    v = H / 2 - 135,
    i = choice,
    d = book.pugs[i];
  panel(u, v, 222, 318);
  label(d[1], u + 111, v + 26, 19, gold);
  glow(u + 111, v + 122, 91, "#ffb23d", 0.36);
  puppy(u + 111, v + 139 + sin(clock * 2) * 3, 2.8, i);
  label(d[6], u + 111, v + 211, 9.3);
  let owned = profile.dogs.includes(i);
  uiButton(
    u + 17,
    v + 254,
    188,
    39,
    i === profile.dog
      ? tr("На страже")
      : owned
        ? tr("Выбрать")
        : tr("Купить за ") + d[2],
    () => chooseDog(i),
    i === profile.dog ? 5 : 2,
    13,
  );
  book.pugs.slice(1).forEach((a, j) => {
    let x = u + 237 + (j % 4) * 109,
      y = v + floor(j / 4) * 87;
    panel(x, y, 103, 82, i === j + 1 ? 3 : 0);
    puppy(x + 51, y + 31, 1.09, j + 1, 1);
    label(a[1], x + 51, y + 64, 11);
    btn(x, y, 103, 82, () => (choice = j + 1));
  });
  for (let k = 0; k < 2; k++) {
    let y = v + 183 + 71 * k;
    label(k ? tr("Цвет шарфа") : tr("Головной убор"), u + 451, y, 12, gold);
    for (let j = 1; j <= 7; j++) {
      let x = u + 237 + (j - 1) * 62,
        key = k ? "scarf" : "hat";
      panel(x, y + 14, 57, 48, profile[key] === j ? 3 : 0);
      if (k) box(x + 7, y + 20, 43, 31, "#" + book.scarves[j]);
      else puppy(x + 28, y + 38, 0.66, i, j);
      btn(x, y + 14, 57, 48, () => {
        profile[key] = j;
        save();
      });
    }
  }
}
function fortress() {
  const u = W / 2 - 335,
    v = H / 2 - 136;
  panel(u, v, 237, 321);
  label(book.skins[choice][1], u + 118, v + 24, 17, gold);
  glow(u + 118, v + 134, 102, "#559eff", 0.39);
  const id = profile.skin;
  profile.skin = choice;
  keep = choice;
  building = true;
  icon(u + 118, v + 204, 1.38, () => {
    c.translate(-610, -238);
    baseArt();
  });
  profile.skin = id;
  keep = profile.rank + 1;
  building = false;
  label(tr("Облик не меняет силу крепости"), u + 118, v + 237, 10);
  uiButton(
    u + 19,
    v + 262,
    199,
    39,
    choice === id
      ? tr("Выбрано")
      : choice > keep
        ? tr("Ещё закрыто")
        : tr("Применить облик"),
    () => {
      if (choice <= keep) {
        profile.skin = choice;
        save();
      }
    },
    choice > keep ? 4 : 5,
    12,
  );
  for (let i = 1; i <= 11; i++) {
    let x = u + 249 + ((i - 1) % 4) * 106,
      y = v + floor((i - 1) / 4) * 69;
    panel(x, y, 100, 64, choice === i ? 3 : 0);
    building = true;
    profile.skin = i;
    icon(x + 50, y + 41, 0.36, () => {
      c.translate(-455, -185);
      castle();
    });
    building = false;
    profile.skin = id;
    label(
      i - 1 + " · " + book.skins[i][1],
      x + 50,
      y + 51,
      9,
      i <= keep ? cream : "#c4acc2",
    );
    btn(x, y, 100, 64, () => (choice = i));
  }
  let x = u + 249,
    y = v + 210,
    k = profile.rank;
  panel(x, y, 418, 111);
  label(
    tr("Улучшения  ") + k + tr(" / 10     •     Здоровье  ") + (100 + k * 14),
    x + 209,
    y + 18,
    13,
    gold,
  );
  label(
    k === 10
      ? tr("Крепость полностью улучшена")
      : tr("+14 здоровья    +10 урона    +9 дальности    Новый облик"),
    x + 209,
    y + 41,
    10,
  );
  upgradeButton(x + 83, y + 58, 252, 38, 13);
}
function upgradeButton(x, y, w, h, size) {
  const k = profile.rank;
  let locked = profile.level < k * 5 + 1;
  uiButton(
    x,
    y,
    w,
    h,
    k === 10
      ? tr("Максимум")
      : locked
        ? tr("С уровня ") + (k * 5 + 1)
        : tr("Улучшить за ") + rankCost(k),
    () => {
      if (!locked && k < 10)
        buy(rankCost(k), () => {
          profile.rank++;
          profile.skin = keep = choice = profile.rank + 1;
        });
    },
    locked || k === 10 ? 4 : 2,
    size,
  );
}
