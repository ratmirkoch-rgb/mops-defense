const assert = require("node:assert/strict"),
  fs = require("fs");
const { chromium } = require("playwright");
const { NightWatch, equipArm, loadProfile, B } = Function(
  ["book", "engine", "zombies"]
    .map((f) => fs.readFileSync("pc/" + f + ".js", "utf8"))
    .join("\n") + ";return {NightWatch,equipArm,loadProfile,B}",
)();
const p = loadProfile({ v: 4, gold: 245 });
assert.equal(p.tokens, 30);
assert(!equipArm(p, 6));
assert(equipArm(p, 2));
assert(equipArm(p, 2));
assert.equal(p.tokens, 0);
assert.equal(p.gold, 245);
assert.deepEqual(loadProfile(JSON.parse(JSON.stringify(p))), p);
for (let s = 1; s <= 3; s++)
  for (let i = 1; i <= 6; i++) {
    const g = new NightWatch(s, i).prepare(),
      d = B.arms[i];
    g.launch();
    const e = g.units[0];
    e.s = g.len - 200;
    g.step();
    assert(e.hp < e.life);
    assert.equal(g.ammo, d[4] - 1);
    g.ammo = 1;
    g.attack = 0;
    g.units[1].s = g.len - 160;
    g.step();
    assert.equal(g.ammo, 0);
    assert(g.reload > 0);
  }
console.log("PASS: profile, ammo, automatic fire for 18 weapon/sector pairs");
(async () => {
  const br = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    for (const touch of [false, true]) {
      const page = await br.newPage({
        viewport: touch
          ? { width: 390, height: 844 }
          : { width: 1280, height: 720 },
        hasTouch: touch,
        locale: touch ? "en-US" : "ru-RU",
      });
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      const html = fs
        .readFileSync("index.html", "utf8")
        .replaceAll("requestAnimationFrame(frame);", "");
      await page.route("http://localhost:3018/**", (r) =>
        r.fulfill({ contentType: "text/html", body: html }),
      );
      const run = (q) => page.evaluate(q),
        press = async ([x, y]) =>
          touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
      const btn = async (id) =>
        press(
          await run(
            "(()=>{const q=buttons.find(b=>" +
              (id === "hq" ? "b.zombie" : 'b.watch==="' + id + '"') +
              ");return [(q.x+q.w/2)*innerWidth/W,(q.y+q.h/2)*innerHeight/H]})()",
          ),
        );
      await page.goto("http://localhost:3018/");
      assert(await run("logoTime>0"));
      await press([55, 95]);
      await btn("hq");
      assert(await run('scene==="hq"'));
      await btn("arm1");
      await btn("buy");
      await btn("sector1");
      assert(
        await run("profile.arm===2&&profile.sector===2&&profile.tokens===0"),
      );
      await page.reload();
      await press([40, 85]);
      await btn("hq");
      await btn("deploy");
      assert(await run("game.sector===2&&game.arm===2"));
      await page.keyboard.press("v");
      assert(await run('!buttons.some(b=>b.watch==="view") && !game.fps'));
      await run("game.launch(); game.units[0].s=game.len-200; game.step(); render()");
      assert(await run("game.running && game.ammo===23"));
      assert.deepEqual(errors, []);
      await page.close();
      console.log(
        "PASS:",
        touch ? "phone" : "desktop",
        "intro, HQ, purchase, reload save, automatic fire",
      );
    }
  } finally {
    await br.close();
  }
})();
