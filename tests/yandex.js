// Test the actual archive against a local stand-in for the SDK. No live credentials.
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const file = "build/Mops-Yandex.zip";
const unzip = (...args) => execFileSync("unzip", args, { encoding: "utf8" });
assert.equal(unzip("-Z1", file).trim(), "index.html");
const html = unzip("-p", file, "index.html");
assert.match(
  html,
  /<html[^>]*>\s*<head>[^]*<\/head>\s*<body>[^]*<\/body>\s*<\/html>/i,
);
assert.match(html, /<script src="\/sdk.js"><\/script>/);
assert.ok(Buffer.byteLength(html) < 100e6);
const mock = `
  window.calls=[];window.events={};
  window.YaGames={init:async()=>{
    calls.push("init");
    return {environment:{i18n:{get lang(){calls.push('lang');return window.mockLocale}}},
      on(name,callback){events[name]=callback},
      features:{LoadingAPI:{ready(){calls.push(buttons.length && document.fonts.check("16px Russo") ? "ready":"early")}},
      GameplayAPI:{start(){calls.push("start")},stop(){calls.push("stop")}}}};
  }}`;
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    for (const mobile of [false, true]) {
      const p = await browser.newPage({
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1280, height: 720 },
        isMobile: mobile,
        hasTouch: mobile,
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      let offline = false;
      const detected = mobile ? "en" : "ru",
        chosen = mobile ? "ru" : "en";
      await p.addInitScript((locale) => (window.mockLocale = locale), detected);
      await p.route("https://mops.test/**", (r) =>
        r.request().url().endsWith("/sdk.js")
          ? r.fulfill({
              contentType: "text/javascript",
              body: offline ? "" : mock,
            })
          : r.fulfill({ contentType: "text/html", body: html }),
      );
      const run = (code) => p.evaluate(code);
      const until = (code) =>
        p.waitForFunction(code, undefined, { timeout: 8000 });
      await p.goto("https://mops.test/");
      await until("!portal.blocked()");
      assert.deepEqual(await run("calls"), ["init", "lang", "ready"]);
      assert.equal(await run("document.documentElement.lang"), detected);
      const pick = async (lang) => {
        const pt = await p.evaluate((lang) => {
          const a = labels.find((v) => v[0] === lang.toUpperCase());
          const r = cv.getBoundingClientRect();
          return [r.left + (a[1] / W) * r.width, r.top + (a[2] / H) * r.height];
        }, lang);
        if (mobile) await p.touchscreen.tap(...pt);
        else await p.mouse.click(...pt);
        assert.equal(await run("document.documentElement.lang"), lang);
        assert.equal(
          await run("document.title"),
          lang === "ru" ? "Мопс на страже" : "Pug on Guard",
        );
      };
      await pick(chosen);
      await pick(detected);
      await run('setLanguage("en");render()');
      assert.ok(
        await run("!/[А-Яа-яЁё]/.test(JSON.stringify([book,quips,labels]))"),
      );
      const left =
        await run(`(()=>{const leftovers=[];for(const name of ["shop","deck","keep","pets","map"]){go(name);render();leftovers.push(...labels.filter(v=>/[А-Яа-яЁё]/.test(v[0])))}
       return leftovers})()`);
      assert.deepEqual(left, []);
      await pick(detected);
      await run("profile.lights=false;profile.quality=1");
      if (mobile) await p.touchscreen.tap(315, 810);
      else await p.mouse.click(1130, 660);
      await until('calls.at(-1)==="start"');
      await p.keyboard.press("Space");
      await until("game.running && game.elapsed>0");
      await run("events.game_api_pause()");
      await until('ac.state==="suspended"');
      const elapsed = await run("game.elapsed");
      await p.keyboard.press("Space");
      await p.waitForTimeout(210);
      assert.ok(await run("game.elapsed===" + elapsed + "&&!mode"));
      await run("events.game_api_resume()");
      await until("game.elapsed>" + elapsed + '&&ac.state==="running"');
      await p.keyboard.press("Space");
      await until('mode==="pause"&&calls.at(-1)==="stop"');
      await run("events.game_api_pause();events.game_api_resume()");
      assert.ok(await run('mode==="pause"'));
      assert.deepEqual(await run("calls"), [
        "init",
        "lang",
        "ready",
        "start",
        "stop",
        "start",
        "stop",
      ]);
      await p.keyboard.press("Space");
      await until('!mode&&calls.at(-1)==="start"');
      await run("window.dispatchEvent(new Event('blur'))");
      await until(
        'ac.state==="suspended"&&mode==="pause"&&calls.at(-1)==="stop"',
      );
      await run("window.dispatchEvent(new Event('focus'))");
      await until("!portal.blocked()");
      if (mobile) {
        await p.setViewportSize({ width: 844, height: 390 });
        await until('!portrait && game.n===1 && mode==="pause"');
      }
      await run('window.sameGame=game;openOverlay("settings");render()');
      await pick(chosen);
      assert.ok(
        await run('game===window.sameGame && game.n===1 && mode==="settings"'),
      );
      await run("profile.gold=123;save()");
      await p.reload();
      await until("!portal.blocked()");
      assert.equal(await run("profile.gold"), 123);
      assert.equal(await run("language"), chosen);
      offline = true;
      await p.reload();
      await until("!portal.blocked()&&buttons.length>0");
      assert.deepEqual(errors, []);
      console.log(
        "PASS",
        mobile ? "mobile" : "desktop",
        "zip, SDK, language, gameplay, audio, pause, persistence, offline",
      );
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
