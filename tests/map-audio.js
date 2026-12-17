// Exercise the embedded sprite sheet and render Web Audio to a real stereo buffer.
const { chromium } = require("playwright"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 810 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setContent(
      fs
        .readFileSync("index.html", "utf8")
        .replaceAll("requestAnimationFrame(frame)", ""),
    );
    await page.evaluate("document.fonts.ready");
    const run = (js) => page.evaluate(js);
    await run("logoTime=0;profile.level=100;render()");
    for (let j = 0; j < 10; j++) {
      await page.mouse.click(448 + 60 * j, 646);
      await run("render()");
      assert.equal(await run("chapter"), j);
      assert.equal(await run("islands.length"), 2);
      assert.equal(await run("nodes.length"), 10);
      assert.ok(
        await run(
          "nodes.every(([x,y],i)=>y>69&&y<H-120&&nodes.every(([u,v],k)=>i===k||Math.abs(u-x)>44||Math.abs(v-y)>40))",
        ),
        "level marker overlap in region " + (j + 1),
      );
      for (let i = 0; i < 10; i++) {
        const selected = await run("mouse=nodes[" + i + "];hit().fn();level");
        assert.equal(selected, j * 10 + i + 1);
      }
    }
    console.log("PASS: ten selectors and 100 distinct level buttons");
    await run(
      "profile.quality=1;profile.lights=false;start(5);game.units=[];game.launch();game.queue=[]",
    );
    const results = await run(`(async()=>{
  ac=new OfflineAudioContext(2,48000,48000)
  const t=game.build(1,345,game.path[0].y+31)
  const e=game.spawn(1,364)
  e.hp=1
  const far=game.spawn(14,game.len*.5)
  game.step()
  const names=[...soundCache.keys()]
  const buf=await ac.startRendering()
  const volume=(a,b)=>Math.max(...buf.getChannelData(0).slice(a,b).map(Math.abs))
  return [names,volume(0,5500),volume(7250,13000),game.fallen.length,game.units.length]
 })()`);
    assert.deepEqual(results[0], ["twang", "impact"]);
    assert.ok(results[1] > 0.01 && results[2] > 0.01);
    assert.deepEqual(results.slice(3), [1, 1]);
    console.log("PASS: stereo shot and contact", results);
    const quiet = await run(`(async()=>{
  ac=new OfflineAudioContext(2,24000,48000)
  sound=false;nextSound.clear();battleSound('shot',2,320);battleSound('impact',1,350,.15)
  const buf=await ac.startRendering()
  return buf.getChannelData(0).every(v=>v===0)
 })()`);
    assert.ok(quiet);
    await run(
      "ac=null;sound=true;game.running=false;for(let i=2;i<=15;i++){const e=game.spawn(i,game.len*(.14+i*.05));game.hurt(e,99999,true)};game.units=game.units.filter(e=>e.hp>0);update(.7);render()",
    );
    assert.equal(await run("game.fallen.length"), 15);
    if (process.env.PREVIEW)
      fs.writeFileSync(
        process.env.PREVIEW,
        Buffer.from((await run("cv.toDataURL()")).split(",")[1], "base64"),
      );
    await run("update(3.9);render()");
    assert.equal(await run("game.fallen.length"), 1);
    await run("update(2);render()");
    assert.equal(await run("game.fallen.length"), 0);
    assert.deepEqual(errors, []);
    console.log("PASS: mute, 15 enemy sprites, defeat animation and cleanup");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
