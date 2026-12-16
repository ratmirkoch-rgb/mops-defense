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
const scripts =
  mapSprites() +
  ["book", "engine", "art", "interface", "landscape", "sound", "phone", "play"]
    .map((name) => read(name + ".js"))
    .join("\n");
new Function(scripts);
fs.writeFileSync(
  path.join(__dirname, "../index.html"),
  read("page.html").replace("<!--CODE-->", () => scripts),
);
