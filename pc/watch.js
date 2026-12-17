let defenseShop = false, previewKit = 1;
let previewArm = profile.arm,
  logoTime = 0;
function splash(p) {
  c = world.getContext("2d");
  labels = [];
  const x = W / 2,
    y = H / 2,
    s = min(W / 425, H / 345, 1.8);
  b(0, 0, W, H, "#101a32");
  for (let j = 0; j < 90; j++)
    b(
      (j * 173) % W,
      (j * 457 + 22 * p) % H,
      (j % 3) + 1,
      2,
      j % 5 ? "#20355a" : "#6488ab",
    );
  glow(x, y - 34, 186 * s, "#2865a2", 0.58);
  icon(x, y - 64 * s, s * 1.6, badgeFrame);
  puppy(x, y - 70 * s, s * 1.75, 1, 1);
  label(tr("МОПС"), x, y + 21 * s, s * 38, gold, "center", 3);
  label(tr("НА СТРАЖЕ"), x, y + 55 * s, s * 24, cream, "center", 2);
  b(x - 98 * s, y + 94 * s, 196 * s, 9 * s, coal);
  b(x - 96 * s, y + 96 * s, 192 * s * p, 5 * s, mint);
  label(tr("Загрузка…"), x, y + 121 * s, 11 * s, zinc);
}
function openHQ() {
  go("hq");
  previewArm = profile.arm;
  defenseShop = false;
}
function hopArea(d) {
  profile.sector = ((profile.sector - 1 + d + 3) % 3) + 1;
  save();
}
function armBuy() {
  if (!equipArm(profile, previewArm)) return tell(tr("Не хватает жетонов"));
  save();
  tone(442, 0.14, 0.05, 810);
}
function tagged(id, ...args) {
  uiButton(...args);
  buttons.at(-1).watch = id;
}
function selectMission(n) {
  profile.sector = Math.ceil(n / 6);
  profile.mission = (n - 1) % 6 + 1;
  save();
}
function buyDefense() {
  if (profile.loadout.includes(previewKit)) return;
  if (!buyKit(profile, previewKit)) return tell(tr("Не хватает жетонов"));
  tone(442, 0.14, 0.05, 810);
  save();
}
function defensePanel(x, t, w) {
  const item = book.kits[previewKit];
  const base = book.zCards[item.slot];
  label(item.name, x + 13, t + 57, 14, mint, "left");
  label(base[1] + " • " + base[3] + tr(" монет"), x + w - 13, t + 57, 10, gold, "right");
  label(item.desc, x + w / 2, t + 77, 11, cream);
  const step = (w - 17) / 5;
  for (let id = 1; id < book.kits.length; id++) {
    const kit = book.kits[id];
    const u = x + 10 + Math.floor((id - 1) / 4) * step;
    const y = t + 91 + (kit.slot - 1) * 35;
    const active = profile.loadout.includes(id);
    const owned = profile.kits.includes(id);
    const style = id === previewKit ? 5 : active ? 2 : owned ? 6 : 0;
    tagged("kit" + id, u, y, step - 3, 33, "", () => (previewKit = id), style);
    icon(u + 16, y + 24, 0.64, () => nightGun(kit.slot, 1, id));
    if (active) star(u + step - 17, y + 15, 1.4);
    else label(owned ? "✓" : kit.cost, u + step - 17, y + 15, 10, owned ? mint : gold);
  }
}
function hq() {
  const a = profile.sector,
    z = book.sectors[a],
    i = previewArm,
    d = book.arms[i],
    m = W / 2,
    v = portrait,
    gw = v ? min(W - 24, 382) : 326,
    hw = v ? gw : 330,
    l = v ? m - gw / 2 : m - 336,
    x = v ? l : m + 6,
    y = v ? H / 2 - 280 : H / 2 - 128,
    t = v ? y + 250 : y;
  c.drawImage(watchScape(a), 0, 0, W, H);
  b(0, 0, W, H, "#081120df");
  panel(10, 9, W - 20, 48, 0);
  tagged(
    "back",
    15,
    14,
    v ? 78 : 94,
    37,
    tr("НАЗАД"),
    () => go("map"),
    5,
    v ? 11 : 12,
  );
  label(
    tr("ШТАБ") + "  /  " + tr("ЗОМБИ"),
    m - (v ? 16 : 0),
    32,
    v ? 15 : 19,
    mint,
  );
  label(
    tr("ЖЕТОНЫ") + "  " + profile.tokens,
    W - 25,
    32,
    v ? 10 : 12,
    gold,
    "right",
  );
  panel(l, y, gw, 239);
  b(l + 7, y + 6, gw - 14, 4, mint);
  label(tr("ЛОКАЦИЯ") + "   " + a + " / 3", l + 15, y + 25, 11, cream, "left");
  label(z[3], l + gw - 15, y + 25, 11, ["", mint, gold, "#ff8760"][a], "right");
  const stage = profile.mission;
  const offset = (a - 1) * 6;
  c.drawImage(watchScape(a), l + 9, y + 40, gw - 18, 102);
  icon(l + gw - 52, y + 137, 2.2, () =>
    walker([0, 1, 2, 9, 14, 2, 7][stage], floor(clock * 3) % 2));
  for (const k of [-1, 1])
    tagged("sector" + k, l + (k < 0 ? 14 : gw - 49), y + 68, 35, 41,
      k === 1 ? "›" : "‹", () => hopArea(k), 0, 23);
  label(z[0], l + gw / 2, y + 58, 15, cream);
  label(book.missions[offset + stage], l + gw / 2, y + 124, 13, mint);
  label(book.nightModes[stage] + "  •  +" + (z[5] + stage - 1) + " " + tr("за волну"),
    l + gw / 2, y + 157, 11, gold);
  const slot = (gw - 18) / 6;
  for (let j = 1; j <= 6; j++) {
    const n = offset + j, u = l + 10 + slot * (j - 1);
    tagged("mission" + n, u, y + 171, slot - 3, 39, String(n), () => selectMission(n),
      j === stage ? 3 : profile.nightStars[n - 1] ? 2 : 0, 14);
    for (let k = 1; k <= 3; k++)
      star(u + slot / 2 - 2 + (k - 2) * 11, y + 220, 1, k <= profile.nightStars[n - 1]);
  }
  panel(x, t, hw, 239);
  const tab = (hw - 21) / 2;
  tagged("arms", x + 9, t + 8, tab, 34, tr("ОРУЖЕЙНАЯ"), () => (defenseShop = false), defenseShop ? 0 : 5, 11);
  tagged("defense", x + 12 + tab, t + 8, tab, 34, tr("Магазин обороны"), () => (defenseShop = true), defenseShop ? 5 : 0, 11);
  if (defenseShop) defensePanel(x, t, hw);
  else weaponPanel(x, t, hw, i, d);
  const owned = profile.arms.includes(i);
  const active = defenseShop ? profile.loadout.includes(previewKit) : i === profile.arm;
  const caption = defenseShop
    ? active ? tr("УСТАНОВЛЕНО")
      : profile.kits.includes(previewKit) ? tr("ВЫБРАТЬ")
      : tr("КУПИТЬ") + "  " + book.kits[previewKit].cost
    : active ? tr("В РУКАХ") : owned ? tr("ВЗЯТЬ") : tr("КУПИТЬ") + "  " + d[1];
  const py = t + 246;
  tagged(
    "buy",
    v ? l : x,
    py,
    v ? hw * 0.46 : hw,
    43,
    caption,
    defenseShop ? buyDefense : armBuy,
    active ? 4 : 3,
    defenseShop && v ? 11 : 14,
  );
  tagged(
    "deploy",
    v ? l + hw * 0.48 : l,
    py,
    v ? hw * 0.52 : gw,
    43,
    tr("ВЫЛАЗКА") + " " + (offset + stage) + " ›",
    () => start(1, true),
    2,
    16,
  );
}

function weaponPanel(x, t, hw, i, d) {
  b(x + 9, t + 42, hw - 18, 73, "#141d31");
  for (let k = 0; k < 8; k++) b(x + 25 + 34 * k, t + 46, 1, 64, "#1d2c44");
  icon(x + hw / 2, t + 79, 2.28, () => armSide(i));
  for (const k of [-1, 1])
    tagged(
      "arm" + k,
      x + (k < 0 ? 14 : hw - 49),
      t + 59,
      35,
      40,
      k === 1 ? "›" : "‹",
      () => (previewArm = ((i - 1 + k + 6) % 6) + 1),
      0,
      23,
    );
  label(d[0], x + hw / 2, t + 132, 16, "#" + d[7]);
  label(d[6], x + hw / 2, t + 150, 10, cream);
  for (const [j, key] of [
    tr("УРОН"),
    tr("ВЫСТР./С"),
    tr("МАГАЗИН"),
  ].entries()) {
    const u = x + ((j + 0.5) * hw) / 3;
    label(key, u, t + 171, 9, "#a4bfda");
    label([d[2], (1 / d[3]).toFixed(1), d[4]][j], u, t + 187, 13, cream);
  }
  const w = (hw - 20) / 6;
  for (let j = 1; j <= 6; j++) {
    const u = x + 10 + w * (j - 1);
    tagged(
      "armPick" + j,
      u,
      t + 201,
      w - 3,
      30,
      "",
      () => (previewArm = j),
      i === j ? 5 : profile.arms.includes(j) ? 2 : 0,
    );
    icon(u + w / 2, t + 215, 0.57, () => armSide(j));
  }
}
