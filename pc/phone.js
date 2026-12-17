// Portrait uses the same simulation and saves. Remap the path and all hit tests
// through the same coordinates, keeping the actors upright as the screen turns.
let portrait = false,
  touchUI = false;
function plane(x, y) {
  return portrait
    ? [1920 * (1 - y / 1080), (1080 * (94 + (x * (H - 232)) / 1920)) / H]
    : [x, y];
}
function unplane(x, y) {
  return portrait
    ? [
        round((((y * H) / 1080 - 94) * 1920) / (H - 232)),
        round((1 - x / 1920) * 1080),
      ]
    : [x, y];
}
function screenPoint(u, v) {
  const [x, y] = plane(u, v);
  return [X(x), Y(y)];
}
function spot(x, y) {
  return unplane(wx(x), wy(y));
}
function phoneHeader() {
  const mid = W / 2;
  if (scene === "map") {
    panel(7, 7, 153, 43);
    puppy(30, 28, 0.76);
    label(tr("Мопс на страже"), 99, 27, 12.5, gold);
    btn(7, 7, 153, 43, () => go("pets"));
  } else {
    uiButton(7, 7, 80, 43, tr("Карта"), () => go("map"), 5, 14);
    label(
      {
        shop: tr("Магазин"),
        deck: tr("Колода"),
        pets: tr("Мопсы"),
        keep: tr("Башня"),
      }[scene],
      127,
      27,
      14,
      gold,
    );
  }
  for (let i = 0; i < 2; i++) {
    const x = W - 256 + i * 80;
    panel(x, 7, 78, 43);
    icon(x + 15, 27, 1.58, () => (i ? coin(0, 0) : star(0, 0)));
    label(
      i ? profile.gold : profile.stars.reduce((sum, n) => sum + n, 0) + "/300",
      x + 47,
      27,
      i ? 13 : 11.5,
      i ? gold : cream,
    );
  }
  uiButton(W - 94, 7, 42, 43, "?", () => openOverlay("help"), 5, 18);
  uiButton(W - 50, 7, 43, 43, "", () => openOverlay("settings"), 0, 12, "gear");
  if (scene !== "map") return;
  languageButtons(mid - 205, 56, 43, 45, 324);
  panel(mid - 158, 56, 316, 45);
  label(
    chapter + 1 + " / 10   " + book.zones[chapter + 1][1],
    mid,
    77,
    15,
    gold,
  );
  for (const d of [-1, 1])
    uiButton(
      mid + 134 * d - 20,
      59,
      40,
      39,
      d < 0 ? "‹" : "›",
      () => chooseChapter(chapter + d),
      5,
      21,
    );
  const stride = min(51, (W - 10) / 10);
  for (let i = 0; i < 10; i++)
    uiButton(
      mid + (i - 5) * stride + 1,
      H - 163,
      stride - 2,
      39,
      String(i + 1),
      () => chooseChapter(i),
      chapter === i ? 3 : i <= zone(profile.level) ? 5 : 0,
      14,
    );
  const d = (W - 12) / 4;
  for (const [j, [name, title, color]] of [
    ["shop", tr("Магазин"), 3],
    ["deck", tr("Колода"), 5],
    ["pets", tr("Мопсы"), 6],
    ["keep", tr("Башня"), 1],
  ].entries()) {
    const x = 7 + j * d;
    uiButton(x, H - 119, d - 3, 49, title, () => go(name), color, 12, name);
  }
  panel(7, H - 66, W - 14, 60);
  label(tr("Уровень ") + level, 21, H - 47, 16, gold, "left");
  label(
    isBoss(level) ? book.boss[level / 5][1] : tr("3 волны"),
    21,
    H - 25,
    13,
    cream,
    "left",
  );
  nightButton(W - 279, H - 60, 106, 47);
  uiButton(
    W - 167,
    H - 60,
    154,
    47,
    level <= profile.level ? tr("В бой") : tr("Закрыто"),
    () =>
      level <= profile.level
        ? start(level)
        : tell(tr("Сначала пройди уровень ") + profile.level),
    level <= profile.level ? 2 : 4,
    19,
  );
}
function phoneHud() {
  const g = game,
    M = W / 2;
  panel(6, 5, W - 157, 46);
  crest("heart", 23, 27, 1.46);
  label(g.hp + "/" + g.maxHP, 39, 27, 13, cream, "left");
  icon(122, 27, 1.6, () => coin(0, 0));
  label(g.coins, 137, 27, 14, gold, "left");
  label(tr("Волна ") + g.wave + (g.zombie ? "/5" : "/3"), W - 201, 27, 12);
  uiButton(
    W - 147,
    5,
    45,
    46,
    "×" + g.speed,
    () => (g.speed = 3 - g.speed),
    5,
    15,
  );
  uiButton(W - 99, 5, 45, 46, "?", () => openOverlay("help"), 0, 16);
  uiButton(W - 51, 5, 45, 46, "II", () => (mode = "pause"), 3, 16);
  const boss = g.units.find((e) => e.i === 7),
    cast = g.units.find((e) => e.cast > 0);
  const title = cast
    ? g.guard > 0
      ? tr("Щит активен")
      : tr("Удар через ") + cast.cast.toFixed(1) + tr(" с   •   Включи щит")
    : boss
      ? (g.zombie ? tr("Титан") : book.boss[g.n / 5][1]) +
        "   " +
        Math.ceil(boss.hp) +
        " / " +
        boss.life
      : g.zombie
        ? selected || !g.running
          ? nightHint(selected)
          : g.levelId + "  •  " + book.missions[g.levelId]
        : selected
          ? tr("Коснись поля для постройки")
          : !g.running && !g.towers.length
            ? tr("Выбери карту внизу и коснись места у тропы")
            : g.running
              ? tr("Уровень ") + g.n + "   ·   " + book.zones[region + 1][1]
              : tr("Расставь оборону и начни волну");
  panel(6, 53, W - 12, 36, cast && g.guard <= 0 ? 1 : 0);
  label(title, M, boss ? 65 : 70, 13, cast ? cream : gold);
  if (boss) bar(M - 142, 76, 284, boss.hp / boss.life, "#ff4740");
  if (camera.z > 1.01)
    uiButton(W - 114, 94, 105, 42, tr("Общий вид"), () => zoom(1), 5, 13);
  const y = H - 126,
    d = (W - 12) / 4;
  btn(0, y, W, 126, () => {});
  g.p.deck.forEach((card, j) => {
    const a = fieldCards()[card],
      x = 7 + j * d;
    uiButton(
      x,
      y,
      d - 3,
      63,
      "",
      () => cardSelect(card),
      selected === card ? 3 : g.coins < a[3] ? 4 : 0,
    );
    buttons.at(-1).card = card;
    gunIcon(card, x + 25, y + 21, 1.69);
    coin(x + d - 49, y + 21);
    label(a[3], x + d - 28, y + 21, 13, gold);
    label(a[1], x + d / 2 - 2, y + 46, 13, cream);
  });
  for (const gasButton of [true, false]) {
    const cd = gasButton ? g.gas : g.shieldCD,
      x = gasButton ? 7 : W - 110;
    uiButton(
      x,
      H - 60,
      103,
      54,
      "",
      () => ability(gasButton),
      cd > 0 ? 4 : gasButton ? 2 : 5,
    );
    if (gasButton && g.zombie) icon(x + 20, H - 23, 0.91, ranger);
    else if (gasButton) gas(x + 23, H - 35, 1.95);
    else crest("shield", x + 23, H - 35, 1.95);
    label(
      gasButton ? (g.zombie ? tr("Налёт") : tr("Пук")) : tr("Щит"),
      x + 66,
      H - 44,
      14,
    );
    label(
      cd > 0 ? Math.ceil(cd) + tr(" с") : tr("Готов"),
      x + 66,
      H - 25,
      12,
      gold,
    );
  }
  uiButton(
    114,
    H - 60,
    W - 228,
    54,
    g.running
      ? tr("Врагов  ") + (g.units.length + g.queue.length)
      : tr("Начать волну"),
    advance,
    g.running ? 0 : 2,
    17,
  );
  if (focus) turretMenu(focus);
  else if (!g.zombie && g.chat > 0 && !selected && !ttl && camera.z === 1) {
    const lines = quips[g.speech] || [tr("Мою будку задели!")];
    panel(M - 174, H - 185, 348, 38);
    puppy(M - 153, H - 167, 0.65);
    label(
      lines[(g.n + g.id + g.towers.length) % lines.length],
      M + 16,
      H - 167,
      12,
    );
  }
}
function phoneTurret(t, command) {
  const y = screenPoint(t.x, t.y)[1] > H / 2 ? 94 : H - 228;
  panel(7, y, W - 14, 96);
  btn(7, y, W - 14, 96, () => {});
  label(
    fieldCards()[t.card][1] + "  ·  " + t.rank + "/3",
    24,
    y + 22,
    15,
    gold,
    "left",
  );
  label(Math.ceil(t.hp) + " / " + t.max + " HP", W - 177, y + 22, 13, cream, "left");
  uiButton(W - 54, y + 4, 42, 39, "×", () => (focus = null), 1, 18);
  const d = (W - 26) / 3;
  for (const [j, [action, title, color]] of [
    [
      "upgrade",
      t.rank === 3 ? tr("Максимум") : tr("Улучшить ") + game.upCost(t),
      t.rank === 3 ? 4 : 2,
    ],
    ["repair", tr("Ремонт ") + game.fixCost(t), t.hp === t.max ? 4 : 5],
    ["sell", tr("Продать +") + floor((t.paid * 0.65 * t.hp) / t.max), 3],
  ].entries())
    uiButton(14 + j * d, y + 44, d - 3, 44, title, command(action), color, 12);
}
function phoneHelp() {
  const x = W / 2,
    y = H / 2 - 252;
  panel(x - 194, y, 388, 504);
  label(tr("Как играть"), x, y + 33, 23, gold);
  const lines = [
    [tr("Строй"), tr("Выбери карту и коснись места у тропы.")],
    [tr("Меняй оборону"), tr("Нажми на постройку для ремонта и улучшений.")],
    [tr("Начинай волну"), tr("Для победы отбей три волны врагов.")],
    [tr("Приближай"), tr("Разведи два пальца и двигай поле одним.")],
    [tr("Отпугивай"), tr("Кнопка «Пук» отгонит врагов от крепости.")],
    [tr("Защищайся"), tr("Красный пунктир предупреждает об атаке.")],
    [tr("Включай щит"), tr("Он защитит крепость и все постройки.")],
  ];
  lines.forEach(([a, b], i) => {
    label(a, x - 172, y + 76 + i * 52, 15, "#88eaff", "left");
    label(b, x - 172, y + 97 + i * 52, 13, cream, "left");
  });
  uiButton(x - 106, y + 430, 212, 51, tr("Понятно"), back, 2, 17);
}
function phoneShop() {
  const deck = scene === "deck",
    m = W / 2,
    u = m - 200,
    v = H / 2 - 307;
  if (deck) {
    label(
      swap ? tr("Кого заменить?") : tr("Боевая колода"),
      m,
      v + 9,
      16,
      gold,
    );
    profile.deck.forEach((card, j) => {
      const x = u + j * 100;
      panel(x, v + 25, 97, 64, swap ? 3 : 0);
      cardArt(card, x + 48, v + 47, 0.85);
      label(book.cards[card][1], x + 48, v + 73, 13);
      btn(x, v + 25, 97, 64, () => swapSlot(card, j));
    });
  } else {
    uiButton(
      u,
      v + 15,
      197,
      58,
      tr("Карты обороны"),
      () => {
        fort = false;
        choice = 1;
        page = 0;
      },
      fort ? 0 : 5,
      15,
      "deck",
    );
    uiButton(
      m + 3,
      v + 15,
      197,
      58,
      tr("Защита ворот"),
      () => {
        fort = true;
        choice = 1;
      },
      fort ? 5 : 0,
      15,
      "keep",
    );
  }
  const top = v + 97;
  for (let j = 0; j < (fort ? 8 : 10); j++) {
    const i = j + 1 + (fort ? 0 : page * 10),
      x = u + (j % 2) * 201,
      y = top + floor(j / 2) * (fort ? 79 : 64);
    const { a, have, req, cost, eq } = stock(i),
      k = fort ? gold : "#" + book.colors[a[2]];
    const h = fort ? 73 : 60;
    panel(x, y, 197, h, i === choice ? 3 : 0);
    if (fort) modIcon(i - 1, x + 29, y + 34, 1.9);
    else cardArt(i, x + 29, y + 28, 1.06);
    label(a[1], x + 56, y + h / 2 - 11, 13, cream, "left");
    label(
      profile.level < req
        ? tr("С уровня ") + req
        : eq
          ? tr("В колоде")
          : have
            ? fort
              ? tr("Установлено")
              : tr("Куплено")
            : cost + tr(" зол."),
      x + 56,
      y + h / 2 + 9,
      12,
      k,
      "left",
    );
    btn(x, y, 197, h, () => {
      choice = i;
      swap = 0;
    });
  }
  if (!fort)
    for (let k = 0; k < 3; k++)
      uiButton(
        u + k * 134,
        v + 420,
        130,
        41,
        k * 10 + 1 + " – " + (10 * k + 10),
        () => {
          page = k;
          choice = k * 10 + 1;
          swap = 0;
        },
        k === page ? 5 : 0,
        14,
      );
  const { a } = stock(choice),
    y = v + 470;
  panel(u, y, 399, 147);
  label(
    fort ? a[1] : a[1] + "  ·  " + book.ranks[a[2]] + "  ·  " + a[9],
    m,
    y + 20,
    14,
    gold,
  );
  label(fort ? a[4] : book.effects[choice], m, y + 42, 13);
  label(
    fort
      ? tr("Действует во всех боях")
      : tr("Урон ") +
          a[5] +
          tr("   Радиус ") +
          round(a[4] * (profile.dog === 7 ? 1.1 : 1)) +
          tr("   Цена в бою ") +
          a[3],
    m,
    y + 62,
    12,
    "#96edff",
  );
  if (!fort)
    label(
      tr("Особый приём каждый ") +
        (a[7] - (profile.dog === 8 ? 1 : 0)) +
        tr("-й удар"),
      m,
      y + 79,
      12,
    );
  buyCardButton(m - 142, y + 91, 284, 46, 15);
}
function phonePets() {
  const x = W / 2 - 200,
    y = H / 2 - 306,
    i = choice,
    d = book.pugs[i];
  const owned = profile.dogs.includes(i);
  panel(x, y, 400, 210);
  glow(x + 92, y + 97, 84, "#ffcf52", 0.35);
  puppy(x + 92, y + 110, 2.7, i);
  label(d[1], x + 276, y + 60, 22, gold);
  uiButton(
    x + 166,
    y + 94,
    214,
    51,
    i === profile.dog
      ? tr("На страже")
      : owned
        ? tr("Выбрать")
        : tr("Купить за ") + d[2],
    () => chooseDog(i),
    i === profile.dog ? 5 : 2,
    16,
  );
  label(d[6], W / 2, y + 179, 14);
  book.pugs.slice(1).forEach((a, j) => {
    const u = x + (j % 4) * 101,
      v = y + 218 + floor(j / 4) * 91;
    panel(u, v, 96, 86, i === j + 1 ? 3 : 0);
    puppy(u + 48, v + 32, 1.2, j + 1, 1);
    label(a[1], u + 48, v + 66, 13);
    btn(u, v, 96, 86, () => (choice = j + 1));
  });
  for (let k = 0; k < 2; k++) {
    const v = y + 414 + k * 101,
      key = k ? "scarf" : "hat";
    label(k ? tr("Цвет шарфа") : tr("Головной убор"), W / 2, v, 16, gold);
    for (let j = 1; j <= 7; j++) {
      const u = x + (j - 1) * 57;
      panel(u, v + 19, 54, 60, profile[key] === j ? 3 : 0);
      if (k) box(u + 7, v + 26, 40, 43, "#" + book.scarves[j]);
      else puppy(u + 27, v + 51, 0.82, i, j);
      btn(u, v + 19, 54, 60, () => {
        profile[key] = j;
        save();
      });
    }
  }
}
function phoneKeep() {
  const u = W / 2 - 200,
    v = H / 2 - 310,
    id = profile.skin,
    k = profile.rank;
  panel(u, v, 400, 202);
  label(book.skins[choice][1], u + 284, v + 46, 19, gold);
  label(tr("Здоровье  ") + (100 + k * 14), u + 284, v + 80, 14, cream);
  building = true;
  profile.skin = keep = choice;
  icon(u + 101, v + 145, 0.88, () => {
    c.translate(-610, -238);
    baseArt();
  });
  keep = k + 1;
  profile.skin = id;
  building = false;
  uiButton(
    u + 179,
    v + 110,
    205,
    51,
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
    15,
  );
  for (let i = 1; i <= 11; i++) {
    const x = u + ((i - 1) % 4) * 101,
      y = v + 211 + floor((i - 1) / 4) * 85;
    panel(x, y, 96, 80, choice === i ? 3 : 0);
    building = true;
    profile.skin = i;
    icon(x + 48, y + 48, 0.41, () => {
      c.translate(-455, -185);
      castle();
    });
    profile.skin = id;
    building = false;
    label(book.skins[i][1], x + 48, y + 63, 12, i <= keep ? cream : "#c4acc2");
    btn(x, y, 96, 80, () => (choice = i));
  }
  panel(u, v + 474, 400, 143);
  label(tr("Улучшения  ") + k + " / 10", W / 2, v + 500, 17, gold);
  label(
    k === 10
      ? tr("Крепость полностью улучшена")
      : tr("+14 здоровья   +10 урона   +9 дальности"),
    W / 2,
    v + 529,
    13,
  );
  upgradeButton(u + 53, v + 546, 294, 53, 16);
}
function phoneMenu() {
  phoneHeader();
  if (scene === "pets") phonePets();
  else if (scene === "keep") phoneKeep();
  else phoneShop();
}
