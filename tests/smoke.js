// Run from the repository root with Playwright and Chromium.
const { chromium } = require("playwright"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 810 },
    });
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      if (errors.length === 1) console.error(e);
    });
    const html = fs.readFileSync("index.html", "utf8");
    await page.route("http://localhost:3015/**", (r) =>
      r.fulfill({ contentType: "text/html", body: html }),
    );
    await page.goto("http://localhost:3015/");
    const run = (js) => page.evaluate(js);
    const check = async (expr) => assert.ok(await run(expr), expr);
    const click = (x, y) => page.mouse.click(x * 2, y * 2);
    const key = (k) => page.keyboard.press(k);
    await page.evaluate("document.fonts.ready");
    await page.waitForFunction("logoTime===0");
    await click(690, 26);
    await check('mode==="settings"');
    await click(504, 118);
    await check("cv.height===720&&profile.res===720");
    await click(504, 153);
    await check("profile.quality===0");
    await click(504, 188);
    await check("profile.limit===90");
    await click(360, 350);
    await check("!mode");
    await page.reload();
    await page.waitForFunction("logoTime===0");
    await check("profile.res===720&&profile.quality===0&&profile.limit===90");
    await click(636, 371);
    await check('scene==="battle"&&game.n===1');
    await key("1");
    await click(174, 160);
    await check("game.towers.length===1&&game.coins===101");
    await click(174, 154);
    await check("focus===game.towers[0]");
    await click(270, 313);
    await check("game.towers[0].rank===2");
    await key("Escape");
    await key("Space");
    await key("f");
    await key("e");
    await check("game.running&&game.gas>0&&game.guard>0");
    await key("Space");
    await check('mode==="pause"');
    await key("Escape");
    await page.mouse.wheel(0, -100);
    await page.waitForFunction("camera.z>1");
    await key("c");
    await check("camera.z===1");
    await run("game.wave=3;game.units=[];game.queue=[];update(.06);render()");
    await check('mode==="end"&&game.over==="won"&&profile.level===2');
    await page.reload();
    await page.waitForFunction("logoTime===0");
    await check("profile.stars[0]>0&&profile.gold===41");
    await run('profile.level=100;profile.gold=15000;go("shop");render()');
    await click(614, 143);
    await click(569, 347);
    await check("swap===5&&profile.cards.includes(5)");
    await click(128, 90);
    await check("profile.deck[0]===5");
    await run("go('pets');render()");
    await click(420, 98);
    await click(124, 343);
    await check("profile.dog===2");
    await run("go('keep');render()");
    await click(468, 356);
    await check("profile.rank===1&&profile.skin===2");
    await run(
      'profile.res=0;profile.quality=3;profile.lights=true;profile.particles=true;go("map");resized()',
    );
    for (const [width, height] of [
      [1280, 720],
      [1024, 768],
      [1920, 1080],
      [2560, 1080],
      [3840, 1080],
      [1080, 1920],
      [3840, 2160],
    ]) {
      await page.setViewportSize({ width, height });
      await run("resized();render()");
      await check(
        "cv.width===innerWidth&&cv.height===innerHeight&&cv.getBoundingClientRect().height===innerHeight&&cv.getBoundingClientRect().width===innerWidth",
      );
      await check("buttons.every(q=>q.x>=0&&q.y>=0&&q.x+q.w<=W&&q.y+q.h<=H)");
      await run("start(9);render();zoom(1.7,W*.36,H*.57)");
      await check("Math.abs(wx(X(550))-550)<2&&Math.abs(wy(Y(400))-400)<2");
      await check("buttons.every(q=>q.x>=0&&q.y>=0&&q.x+q.w<=W&&q.y+q.h<=H)");
      await run('go("map")');
      console.log("PASS", width, height);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await run(
      "resized();for(let i=0;i<10;i++){chapter=i;level=i*10+5;makeAtlas();campaign();start(level);game.spawn(7,game.len*.38);game.spawn(14,game.len*.5);game.spawn(15,game.len*.54);game.launch();render()}",
    );
    await run(
      'go("shop");for(let i=0;i<3;i++){page=i;render()}fort=true;render();go("pets");for(let i=1;i<=7;i++){profile.hat=i;render()}go("keep");profile.mods=[1,2,3,4,5,6,7,8];render()',
    );
    await page.goto("about:blank");
    await page.setContent(
      html.replace(
        "<script>",
        "<script>window.initialSave=JSON.stringify({v:2,keep:2,gold:128,stars:[2,3]});window.writeCheckpoint=async json=>{window.saved=JSON.parse(json);return true};window.setDisplay=async flag=>{window.screenFlag=flag};",
      ),
    );
    await check(
      "full&&profile.level===3&&profile.gold===128&&profile.rank===1",
    );
    await key("F11");
    await check("!full&&window.screenFlag===false&&saved.v===4&&!saved.full");
    await key("F11");
    await check("full&&screenFlag===true&&saved.full");
    assert.deepEqual(errors, []);
    console.log("PASS: game input, menus, saves and rendering");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.log(e);
  process.exit(1);
});
