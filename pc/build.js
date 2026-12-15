const fs = require("node:fs"),
  path = require("node:path");
const read = (file) => fs.readFileSync(path.join(__dirname, file), "utf8");
const scripts = ["book", "engine", "art", "interface", "landscape", "play"]
  .map((name) => read(name + ".js"))
  .join("\n");
new Function(scripts);
fs.writeFileSync(
  path.join(__dirname, "../index.html"),
  read("page.html").replace("<!--CODE-->", () => scripts),
);
