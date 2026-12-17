const fs = require("node:fs"),
  path = require("node:path");
const read = (file) => fs.readFileSync(path.join(__dirname, file), "utf8");

// Reuse the project's original indexed artwork, without any runtime dependencies.
function mapSprites() {
  const sprites = {};
  const sheet = read("../roblox/src/client/Landmarks.luau");
  for (const row of sheet.split("\n")) {
    const m =
      /^(\w+)=\{(\d+),(\d+),(\d+),(\d+),"([0-9A-F]+)",\[=\[(.*)\]=\]\},/.exec(
        row,
      );
    if (!m) continue;
    const [, key, w, h, u, v, palette, pixels] = m;
    if (pixels.length !== w * h) throw Error("Invalid map sprite: " + key);
    sprites[key] = [+w, +h, +u, +v, palette.match(/.{8}/g), pixels];
  }
  for (const key of [
    "isle",
    "oak1",
    "oak2",
    "oak3",
    "pine",
    "mill",
    "keep",
    ...Array.from({ length: 12 }, (_, i) => "rotor" + i),
  ])
    if (!sprites[key]) throw Error("Missing map sprite: " + key);
  return (
    "const mapSprites=" +
    JSON.stringify(sprites).replaceAll("<", "\\u003c") +
    ";\n"
  );
}
const dictionary = JSON.parse(read("en.json"));
const parts = [
  "book",
  "engine",
  "zombies",
  "art",
  "night-art",
  "language",
  "interface",
  "landscape",
  "sound",
  "phone",
  "watch-art",
  "watch",
  "play",
].map((name) => read(name + ".js"));
for (const code of parts) {
  for (const [_, key] of code.matchAll(/"([^"\n]*[А-Яа-яЁё][^"\n]*)"/g)) {
    if (!dictionary[key]) throw Error("Missing translation for " + key);
  }
}
const scripts =
  "const english = " +
  read("en.json") +
  ";\n" +
  mapSprites() +
  parts.join("\n");
const yandex = process.argv.includes("--yandex");
const target = path.join(__dirname, yandex ? "../build/yandex" : "..");
const code = (yandex ? read("../yandex/platform.js") + "\n" : "") + scripts;
new Function(code);
let page = read("page.html");
if (yandex) {
  page = page.replace(
    "<style>",
    `<script src="/sdk.js"></script>
    <style>
    body{display:grid;place-items:center;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr)}
    @media(pointer:fine){canvas{max-width:200vh;max-height:200vw}}
    </style>
    <style>`,
  );
}
fs.mkdirSync(target, { recursive: true });
fs.writeFileSync(
  path.join(target, "index.html"),
  page.replace("<!--CODE-->", () => code),
);
if (yandex) {
  fs.chmodSync(path.join(target, "index.html"), 0o644);
  const archive = path.join(target, "../Mops-Yandex.zip");
  require("node:child_process").execFileSync(
    "zip",
    ["-q", "-X", "-j", "-FS", archive, "index.html"],
    { cwd: target },
  );
  console.log(archive);
}
