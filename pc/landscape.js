let stampSky = "",
  islands = [],
  nodes = [],
  clouds = [],
  skyLayer = layer(),
  mist = layer(),
  land = layer(),
  flies = [];
function glow(x, y, r, k, alpha) {
  if (!profile.lights) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, k);
  g.addColorStop(1, k + "00");
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
function blend(a, b, t) {
  return (
    "#" +
    [1, 3, 5]
      .map((i) =>
        round(
          parseInt(a.slice(i, i + 2), 16) * (1 - t) +
            parseInt(b.slice(i, i + 2), 16) * t,
        )
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function cloud(size, bright) {
  const tile = layer();
  tile.width = round(125 * size);
  tile.height = round(62 * size);
  let last = c;
  c = tile.getContext("2d");
  let blobs = [];
  for (let j = 0; j < 11; j++) {
    const f = j / 10;
    let w = round(size * (6 + R(5) + sin(f * 3.14) * 12));
    blobs.push([
      round((12 + 100 * f) * size),
      round(size * (42 - 11 * sin(f * 3.14) - R(6))),
      w,
    ]);
  }
  for (let i = 0; i < 4; i++)
    for (let [x, y, w] of blobs)
      el(
        x - i * size,
        y + size * (6 - i * 2),
        w + size * (2 - i),
        round(w * (0.62 + 0.09 * i)),
        (bright
          ? ["#c2c8ec", "#f5d6cc", "#fff0d1", "#fffdeb"]
          : ["#86c8ee", "#b1def7", "#daf2ff", "#fffce6"])[i],
      );
  for (let j = 0; j < 9; j++)
    b(
      size * (7 + R(70)),
      size * (45 + R(6)),
      size * (9 + R(19)),
      1,
      bright ? "#fff0cc" : "#fffdf3",
    );
  c = last;
  return tile;
}
function makeSky() {
  c = skyLayer.getContext("2d");
  skyLayer.width = W;
  skyLayer.height = H;
  const night = [5, 6, 9].includes(chapter);
  const skyColor = "#" + book.zones[chapter + 1][6];
  const palette = night
    ? ["#122052", "#3c4d9c", "#bc80bb", "#ffa988"]
    : chapter === 8
      ? ["#622c6d", "#e16468", "#ffaf72", "#fff7a9"]
      : [
          blend(skyColor, "#073f98", 0.6),
          blend(skyColor, "#9affff", 0.36),
          "#fff1bf",
          "#f4a486",
        ];
  for (let i = 0; i < H; i++) {
    let y = i / H,
      t =
        y < 0.38 ? y / 0.38 : y < 0.69 ? (y - 0.38) / 0.31 : (y - 0.69) / 0.31,
      j = y < 0.38 ? 0 : y < 0.69 ? 1 : 2;
    b(0, i, W, 1, blend(palette[j], palette[j + 1], t));
  }
  const sx = W * 0.476,
    sy = H * 0.223;
  glow(sx, sy, 108, "#ffe9a2", 0.84);
  for (let i = 0; i < 9; i++) {
    const t = i * 0.698 + 0.32;
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(sx + cos(t) * H, sy + sin(t) * H);
    c.lineTo(sx + cos(t + 0.105) * H, sy + sin(t + 0.105) * H);
    c.fillStyle = "#fffad710";
    c.fill();
  }
  for (let i = 0; i < 85; i++) {
    let x = R(W),
      y = R(floor(H * 0.42));
    b(x, y, 1, 1, night ? "#ffffff" : "#ffffff80");
    if (!R(8)) {
      b(x - 1, y, 3, 1, "#ffffffaa");
      b(x, y - 1, 1, 3, "#ffffffaa");
    }
  }
  for (let [r, k] of [
    [33, "#fff2bf37"],
    [27, "#fffeb663"],
    [22, "#fff6b1"],
    [20, "#fffdda"],
  ])
    el(sx, sy, r, r, k);
  if (night) el(sx + 6, sy - 6, 17, 17, "#5464ac");
  // Wind-carved ridges recede behind the clouds.
  for (let l = 0; l < 3; l++) {
    const k = [
      [night ? "#7363af" : "#7fc6eb", night ? "#a877b2" : "#bce1ed"],
      ["#72a6d9", "#92c5ea"],
      ["#557fb6", "#78b9dc"],
    ][l];
    c.globalAlpha = 0.38;
    for (let x = 0; x < W; x++) {
      let f = abs(((x + 37 * l) % 144) - 72) / 72,
        top = floor(
          H * (0.41 + 0.115 * l) +
            f * 44 +
            sin(x * 0.12) * 5 +
            sin(x * 0.046 + l) * 11 +
            R(3),
        );
      b(x, top, 1, H - top, k[(x + 37 * l) % 144 > 72 ? 0 : 1]);
      if (f < 0.31) b(x, top, 1, (0.31 - f) * 28 + R(4), "#fffcee");
    }
  }
  c.globalAlpha = 1;
  clouds = Array.from({ length: 9 }, (_, i) => cloud(0.66 + i * 0.155, i >= 5));
  for (let j = 0; j < 3; j++) {
    for (let x = -45; x < W; x += 50 + R(74)) {
      let y = H * (0.54 + j * 0.124) + R(41);
      c.globalAlpha = 0.55 + 0.2 * j;
      c.drawImage(clouds[5 + R(4)], x, y);
    }
  }
  c.globalAlpha = 1;
  for (let i = 0; i < (W / H > 2 ? 4 : 0); i++) {
    let x = R(W),
      y = H * (0.31 + 0.07 * i) + R(33);
    c.globalAlpha = 0.7;
    isle(x, y, 11 + R(11), 5 + R(4), i % 3, 15 + R(14));
    pine(x, y - 4, 0.43, i % 3);
  }
  c.globalAlpha = 1;
  stampSky = W + "-" + H + "-" + chapter;
}
// The two 5-level islands use the local coordinates of Scene.map in the Luau edition.
const mapScale = () =>
  portrait
    ? min((W - 48) / 317, (H - 242) / 472)
    : H > W
      ? min(1.85, (H - 130) / 552)
      : min(W / 720, (H - 100) / 305);
const zoneArt = new Map();
function mapColor(key, hex) {
  if (!chapter) return hex;
  const a = book.zones[chapter + 1].map((x) => "#" + x);
  if (key === "isle") {
    const stones = ["482A38", "714339", "995436", "C37A47", "E29F55"];
    const j = stones.indexOf(hex);
    if (j >= 0)
      return (
        j < 3
          ? blend("#261A37", a[8], (j + 1) * 0.29)
          : blend(a[8], "#FFEDAE", (j - 2) * 0.29)
      ).slice(1);
    const colors = {
      457236: a[5],
      "85BC38": a[2],
      ACCF46: blend(a[2], a[3], 0.42),
      D5EA62: blend(a[2], a[3], 0.78),
      FFEC76: "#FFE69D",
    };
    if (colors[hex]) return colors[hex].slice(1);
  }
  if (key.startsWith("oak")) {
    const [r, g, b] = hex.match(/../g).map((k) => parseInt(k, 16));
    if (g > r && g > b)
      return (
        g < 146
          ? blend(a[5], a[4], clamp((g - 58) / 99, 0, 0.9))
          : blend(a[4], a[3], clamp((g - 146) / 92, 0, 1))
      ).slice(1);
  }
  return hex;
}
function mapTile(key) {
  if (zoneArt.has(key)) return zoneArt.get(key);
  const [w, h, ox, oy, colors, data] = mapSprites[key];
  const tile = layer();
  tile.width = w;
  tile.height = h;
  const ctx = tile.getContext("2d"),
    img = ctx.createImageData(w, h);
  const palette = colors.map((v) =>
    (mapColor(key, v.slice(0, 6)) + v.slice(6))
      .match(/../g)
      .map((s) => parseInt(s, 16)),
  );
  for (let i = 0; i < data.length; i++) {
    const id = data.charCodeAt(i) - 33;
    img.data.set(palette[id >= 60 ? id - 1 : id], 4 * i);
  }
  ctx.putImageData(img, 0, 0);
  zoneArt.set(key, tile);
  return tile;
}
function stampMap(key, x, y, s) {
  const [w, h, ox, oy] = mapSprites[key];
  c.drawImage(
    mapTile(key),
    round(x - ox * s),
    round(y - oy * s),
    round(w * s),
    round(h * s),
  );
}
function trail(x, y, u, v, f) {
  for (const [r, k] of [
    [9, "#99512F"],
    [8, "#E6A253"],
    [7, "#FFDF83"],
  ]) {
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      el(
        x + (u - x) * t + sin(t * Math.PI) * 6 * f,
        y + (v - y) * (0.5 - 0.5 * cos(t * Math.PI)),
        round(r * f),
        round((r - 2) * f),
        k,
      );
    }
  }
}
function crossing(x, y, u, v, f) {
  const vertical = H > W,
    span = hypot(u - x, v - y),
    count = Math.ceil(span / 1.3);
  let last;
  for (let j = 0; j <= count; j++) {
    const t = j / count,
      sag = sin(Math.PI * t) * f;
    const a = round(x + (u - x) * t + (vertical ? 30 : 0) * sag),
      d = round(y + (v - y) * t + (vertical ? 0 : 21) * sag);
    const board = floor((j * span) / count / (3 * f));
    const color = ["#ffd083", "#b35c34", "#ec9551", "#743732"][board % 4];
    const plank = (o, p, w, h, k) =>
      vertical ? b(a + p, d + o, h, w, k) : b(a + o, d + p, w, h, k);
    plank(-1, -7 * f, 3, 16 * f, "#442238");
    plank(-1, -5 * f, 3, 12 * f, color);
    if (last)
      for (let edge of [-13, -1]) {
        const dx = vertical ? edge * f : 0,
          dy = vertical ? 0 : edge * f;
        line(last[0] + dx, last[1] + dy, a + dx, d + dy, "#54283d", 2);
      }
    if (j % round(17 * f) === 0) {
      plank(0, -15 * f, 3, 24 * f, "#502431");
      plank(1, -14 * f, 1, 21 * f, "#e39052");
    }
    last = [a, d];
  }
}
// A small survey balloon and outlying rocks share the campaign palette.
function airship() {
  const rim="#473048";
  line(-12,4,-5,22,rim);line(11,4,5,22,rim);
  for(let y=-15;y<=15;y++){
    const r=round(14*Math.sqrt(1-(y/16)**2)*(y>0?1-y*.013:1));
    b(-r-1,y,2*r+3,1,rim);
    for(let i=-r;i<=r;i++){
      const d=(i+1)/(r+1);
      const bright=d<-.22;
      const col=abs(d)<.28||abs(d)>.73?
        (bright?"#ff6745":d>.7?"#a32939":"#df3740"):
        (bright?"#fff0ae":"#ffc15a");
      b(i,y,1,1,y>10?"#a53632":col);
    }
  }
  b(-5,-16,11,2,rim);b(-3,-16,6,1,gold);
  b(-9,-9,3,6,cream);b(-6,-11,3,3,cream);
  for(let i=-12;i<=12;i++){
    const y=5+round(1.7*cos(i*.49));
    b(i,y,1,2,"#8e3f2a");b(i,y,1,1,"#fffca4");
  }
  b(-6,13,13,4,rim);b(-5,14,11,2,"#e79736");
  b(-6,21,12,8,rim);b(-5,22,10,5,"#cd6329");
  b(-5,22,10,2,"#ffcc6d");b(-3,24,2,3,"#ffac34");
  b(-5,18,3,3,"#f94941");b(3,18,3,3,"#6afaff");
}
function skyRocks(){
  if(portrait)return;
  const f=mapScale();
  for(let [x,y,z] of [[.072,.246,.156],[.922,.204,.12],[.506,.623,.175],[.3,.20,.086],[.728,.166,.074]]){
    const u=W*x,v=H*y+6*sin(37*x+chapter);
    c.globalAlpha=.78;
    stampMap("isle",u,v,f*z);
    stampMap(chapter===2?"pine":"oak2",u,v-1,z*1.72*f);
  }
  c.globalAlpha=1;
}
function decorateCoasts(f) {
  const night=[5,6,9].includes(chapter);
  const a=book.zones[chapter+1];
  const moss="#"+a[5],leaf="#"+a[3];
  const reserved=[],pathPoints=[];
  for(const i of [4,9]){
    const [x,y]=nodes[i];
    reserved.push([x+27*f,y-18*f,19*f,11*f]);
  }
  for(let j=1;j<10;j++){
    const [x,y]=nodes[j-1],[u,v]=nodes[j];
    for(let k=0;k<=44;k++){
      const t=k/44,bridge=j===5;
      const fx=bridge?x+(u-x)*t+(H>W?30*f*sin(t*Math.PI):0):x+(u-x)*t+sin(t*Math.PI)*6*f;
      const fy=bridge?y+(v-y)*t+(H>W?0:21*f*sin(t*Math.PI)):y+(v-y)*(.5-.5*cos(t*Math.PI));
      pathPoints.push([fx,fy]);
      if(!bridge&&k%3===0){
        b(fx-2*f,fy+(R(8)-4)*f,3*f,f,"#ebad55");
        b(fx+f,fy+2*f,2*f,f,"#fff3ac");
      }
      if(bridge&&H<W&&k>6&&k<39&&k%3===0) {
        b(fx,fy+8*f,2*f,8*f,"#683836");
        for(let l=0;l<6;l++)b(fx+(1+l*.5)*f,fy+(9+l)*f,(7-l)*f,f,["#fd5858","#ffdb69","#62dfff"][k/3%3]);
      }
    }
  }
  for(const [j,isle] of islands.entries()){
    const [x,y]=j?isle.point(94,-28):isle.point(27,-30);
    reserved.push([x,y-17*f,31*f,32*f]);
    for(let u=-115;u<=115;u+=10+R(14)){
      const [x,y]=isle.point(u,round(75*Math.sqrt(1-(u/151)**2)));
      if(abs(x-isle.fall[0])<24*f)continue;
      const depth=10+R(21);
      for(let d=0;d<depth;d++){
        const col=d%6<3?leaf:moss;
        const dx=round(sin(d*.46));
        b(x+dx*f,y+d*f,2*f,f,moss);
        if(d%3===0)b(x+(dx+(d%2?-1:1))*f,y+d*f,3*f,2*f,col);
        if(d===depth-3)b(x+dx*f,y+d*f,2*f,2*f,night?"#70fff8":"#ffd469");
      }
    }
  }
  for(const [j,isle] of islands.entries()){
    function claim(x,y,w,h){
      w*=f;h*=f;
      if(nodes.some(([u,v])=>abs(u-x)<w+21*f&&abs(v-y)<h+19*f))return false;
      if(pathPoints.some(([u,v])=>abs(u-x)<w+10*f&&abs(v-y)<h+8*f))return false;
      if(reserved.some(([u,v,r,d])=>abs(u-x)<r+w&&abs(v-y)<d+h))return false;
      reserved.push([x,y,w,h]);return true;
    }
    const props=["house","farm","well","house","obelisk"];
    for(const [index,kind] of props.entries()){
      for(let k=0;k<64;k++){
        const u=R(237)-118,v=R(103)-45;
        if((u/134)**2+(v/63)**2>.91)continue;
        const [x,y]=isle.point(u,v);
        if(!claim(x,y-5*f,11,10))continue;
        icon(x,y,.39*f,()=>villageArt(kind,chapter,index+j));
        break;
      }
    }
    // A grove owns the entire silhouette, including the shadow at its base.
    const groves=[];
    for(let k=0;k<200 && groves.length<7;k++){
      const u=R(271)-135,v=R(121)-59;
      if((u/141)**2+(v/64)**2>1)continue;
      const [x,y]=isle.point(u,v);
      const size=.39+R(19)*.01;
      const regional=chapter&&groves.length%3===2;
      if(!claim(x,y-22*size*f,28*size,30*size))continue;
      groves.push({x,y,size,regional});
    }
    for(const [i,{x,y,size,regional}] of groves.sort((a,b)=>a.y-b.y).entries()){
      if(regional) habitat(x,y,size*f*1.35,chapter);
      else {
        el(x+2*f,y,round(10*f),round(3*f),"#261d3859");
        stampMap(chapter===2||chapter===6?"pine":"oak"+(1+i%3),x,y,size*f);
      }
    }
    for(let i=0;i<77;i++){
      const u=R(271)-135,v=R(128)-61;
      if((u/141)**2+(v/65)**2>1)continue;
      const [x,y]=isle.point(u,v);
      if(!claim(x,y,3,3))continue;
      b(x-2*f,y+f,6*f,f,"#231a363e");
      b(x,y-f,f,3*f,moss);
      b(x-f,y-2*f,3*f,2*f,[cream,"#ff7b55","#ffdc4c","#ffb5ea"][i%4]);
      b(x+2*f,y,2*f,f,leaf);
    }
  }
}

function makeAtlas() {
  const prev = c,
    f = mapScale(),
    vertical = H > W;
  const key = W + "-" + H + "-" + chapter;
  if (stampSky !== key) {
    seed = 12450 + chapter * 577;
    makeSky();
  }
  seed = 711 + 3 * (chapter + 1);
  zoneArt.clear();
  land.width = W;
  land.height = H;
  c = land.getContext("2d");
  c.imageSmoothingEnabled = false;
  const west = [
    [
      [-110, 33],
      [-45, 52],
      [21, 20],
      [-39, -32],
      [72, -17],
    ],
    [
      [-105, -16],
      [-82, 42],
      [-27, -16],
      [15, 46],
      [100, 5],
    ],
    [
      [-114, 21],
      [-49, -30],
      [-22, 32],
      [55, 43],
      [99, -11],
    ],
    [
      [-105, -25],
      [-28, -36],
      [-64, 39],
      [14, 42],
      [86, 14],
    ],
    [
      [-12, 47],
      [-96, 24],
      [-83, -31],
      [-14, -12],
      [78, 5],
    ],
  ];
  const east = [
    [
      [-80, 35],
      [2, 60],
      [87, 34],
      [25, -19],
      [-58, -28],
    ],
    [
      [-100, 3],
      [-41, -33],
      [9, 31],
      [98, 19],
      [31, -19],
    ],
    [
      [-101, 12],
      [-31, 47],
      [-41, -21],
      [29, -29],
      [80, 35],
    ],
    [
      [-95, -21],
      [-62, 48],
      [26, 45],
      [92, 7],
      [-9, -16],
    ],
    [
      [-95, -18],
      [-38, 7],
      [39, -23],
      [95, 33],
      [15, 54],
    ],
  ];
  const coords = [
    west[chapter % 5],
    east[(chapter + floor(chapter / 5) * 2) % 5],
  ];
  // Give each coast a distinct profile. All map anchors follow the same projection.
  islands = [0, 1].map((j) => {
    const x = portrait
      ? W / 2 + (j ? 1 : -1) * 12
      : vertical
        ? W * (j ? 0.61 : 0.39)
        : W / 2 + (j ? 1 : -1) * min(183 * f + (W - 720 * f) * 0.16, W * 0.255);
    const y = portrait
      ? 100 + (H - 264) * (j ? 0.216 : 0.699)
      : vertical
        ? H * (j ? 0.275 : 0.69)
        : H * 0.43 + (j ? -9 : 9) * f;
    const phase = chapter * 2.4 + j * 4.2;
    function offset(u) {
      return chapter
        ? round(7 * sin(phase + u * 0.029) + 4 * cos(phase * 2 + u * 0.068))
        : 0;
    }
    function point(u, v) {
      return [round(x + u * f), round(y + (v + offset(u)) * f)];
    }
    const tile = mapTile("isle");
    if (!chapter) stampMap("isle", x, y, f);
    else
      for (let i = 0; i < 317; i++) {
        const u = i - 158,
          [l, t] = point(u, -82),
          [r] = point(u + 1, -82);
        // Vary the hanging cliffs separately from the path above them.
        const split = round(142 * f),
          depth = round(
            (78 +
              10 * sin(phase * 0.8 + u * 0.065) +
              6 * cos(u * 0.11 + phase)) *
              f,
          );
        c.drawImage(tile, i, 0, 1, 142, l, t, r - l, split);
        c.drawImage(tile, i, 142, 1, 88, l, t + split, r - l, depth);
      }
    return { point, x, y, fall: point(j ? 35 : -43, j ? 63 : 65) };
  });
  nodes = [];
  for (const [j, a] of islands.entries()) {
    for (const [i, [u, v]] of coords[j].entries()) {
      const shift = chapter ? round(5 * sin(chapter * 4 + i * 1.8 + j)) : 0;
      nodes.push(
        a.point(
          u + shift,
          v + (chapter ? round(3 * cos(i * 3 + chapter + j)) : 0),
        ),
      );
    }
  }
  for (let i = 1; i < 10; i++)
    (i === 5 ? crossing : trail)(...nodes[i - 1], ...nodes[i], f);
  decorateCoasts(f);
  stampMap("mill", ...islands[0].point(27, -30), f * 0.9);
  stampMap("keep", ...islands[1].point(94, -28), f * 0.83);
  flies = Array.from({ length: 112 }, () => [R(W), R(H), R(8)]);
  c = prev;
}
function chooseChapter(index) {
  chapter = (index + 10) % 10;
  level = clamp(profile.level, chapter * 10 + 1, chapter * 10 + 10);
  makeAtlas();
}
function scenery() {
  c.drawImage(skyLayer, 0, 0);
  const f = mapScale();
  if (profile.quality > 0) {
    for (let j = 0; j < 13; j++) {
      let k = clouds[j % 5],
        x = ((j * 157 + globalTime * (3 + (j % 4))) % (W + 220)) - 148,
        y = H * (0.083 + 0.031 * (j % 7)) + sin(j * 7) * 15;
      c.globalAlpha = 0.65 + (j % 3) * 0.16;
      c.drawImage(k, round(x), round(y));
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) {
      let x = (i * 217 + globalTime * 12) % W,
        y = H * 0.155 + sin(i * 13) * 14 + sin(globalTime + i) * 4;
      for (let j of [-1, 1])
        line(x, y, x + j * 4, y - 2 + sin(globalTime * 5 + i) * 2, "#334c77");
    }
  }
  skyRocks();
  c.drawImage(land, 0, 0);
  if(!portrait&&profile.quality>0)icon(W*.505+sin(clock*.39)*12,H*.31+cos(clock)*4,.78*f,airship);
  stampMap(
    "rotor" + (floor(clock * 11) % 12),
    ...islands[0].point(27, -52),
    f * 0.95,
  );
  for (const a of islands) icon(...a.fall, f, () => waterfall(0, 0, 49));
  if (profile.quality >= 2)
    for (let j = 0; j < 10; j++) {
      let x = ((j * 149 + globalTime * 6) % (W + 210)) - 167;
      c.globalAlpha = 0.73;
      c.drawImage(
        clouds[6 + (j % 3)],
        round(x),
        round(H * (H > W ? 0.908 : 0.79) + sin(j * 3) * 15),
      );
    }
  c.globalAlpha = 1;
  if (profile.particles)
    for (let [x, y, k] of flies) {
      const a = globalTime * (0.45 + k * 0.1) + x;
      let u = x + sin(a) * 8,
        v = y + cos(a) * 6;
      if (k > 3 && sin(a) > 0.1) {
        b(u, v, 2, 1, cream);
        if (sin(a) > 0.96) {
          b(u - 1, v, 4, 1, cream);
          b(u, v - 2, 1, 5, cream);
        }
      }
    }
}
function medal(i) {
  const [x, y] = nodes[i],
    n = chapter * 10 + i + 1,
    on = level === n,
    free = n <= profile.level,
    boss = isBoss(n),
    stars = profile.stars[n - 1];
  const hot = btn(x - 22, y - 20, 44, 42, () => {
    level = n;
    tone(335, 0.085, 0.04, 554);
  });
  const k = on || hot ? 1.09 : 1;
  icon(x, y, k, () => {
    if (on) {
      glow(0, 0, 40, "#fff76d", 0.8);
      el(0, 1, 23, 19, "#ffec6599");
      el(0, 1, 21, 17, cream);
    }
    el(2, 6, 20, 14, "#2919386a");
    let colors = free
      ? ["#3a182d", "#af4828", "#fff58d", "#932033", "#f84635"]
      : boss
        ? ["#291934", "#4b2542", "#ffcc53", "#5a1b43", "#9d335a"]
        : ["#221b39", "#394864", "#b8daea", "#354266", "#506789"];
    colors.forEach((v, j) => el(0, 5 - j * 2, 18 - j, 14 - j, v));
    b(-7, -10, 14, 2, free ? "#ff9845" : "#ffffff37");
    if (!free) icon(14, 6, 0.84, () => lock(0, 0));

    if (stars || on)
      for (let j = 0; j < 3; j++)
        star((j - 1) * 10, 16 - abs(j - 1) * 2, 1, stars > j);
  });
  label(n, x, y - 2, n === 100 ? 11 : 13, hot ? gold : cream);
  if (boss) {
    rect(x + 12, y - 25, 32, 15, "#922448");
    label(tr("БОСС"), x + 28, y - 18, 8, gold);
  }
  if (on) {
    const [dx, dy] = [
      [0, -44],
      [-22, -44],
      [22, -44],
      [0, 48],
      [-28, 48],
      [28, 48],
      [-51, -20],
      [51, -20],
      [-51, 18],
      [51, 18],
    ].find(
      ([dx, dy]) =>
        x + dx > 23 &&
        x + dx < W - 23 &&
        y + dy > 74 &&
        y + dy < H - 107 &&
        nodes.every(
          ([u, v], idx) =>
            (idx === i || abs(u - x - dx) > 42 || abs(v - y - dy) > 40) &&
            (idx % 5 !== 4 ||
              abs(u + 28 - x - dx) > 35 ||
              abs(v - 18 - y - dy) > 24),
        ),
    ) || [0, -44];
    const h = y + dy + sin(clock * 3) * 2;
    for (let j = 0; j < 7; j++)
      el(
        x + dx * (0.5 - j * 0.023),
        y + dy * (0.5 - j * 0.023),
        round((6 - j) * 0.59),
        1,
        gold,
      );
    puppy(x + dx, h, 0.95);
  }
}
function campaign() {
  scenery();
  for (let i = 0; i < 10; i++) if (level !== chapter * 10 + i + 1) medal(i);
  medal((level - 1) % 10);
  if (portrait) return phoneHeader();
  topBar();
  languageButtons(10, 49, 43, 31);
  nightButton(W-137,H-100,121,34);
  const mx = (W - 115) / 2,
    w = min(300, W - 470);
  panel(mx - w / 2, 10, w, 35);
  label(
    chapter + 1 + " / 10   " + book.zones[chapter + 1][1],
    mx,
    26,
    12,
    gold,
  );
  for (let d of [-1, 1])
    uiButton(
      mx + (w / 2 - 19) * d - 14,
      14,
      28,
      26,
      d === 1 ? "›" : "‹",
      () => chooseChapter(chapter + d),
      5,
      17,
    );
  for (let j = 0; j < 10; j++) {
    uiButton(
      W / 2 - 149 + j * 30,
      H - 94,
      27,
      25,
      String(j + 1),
      () => chooseChapter(j),
      j === chapter ? 3 : j <= zone(profile.level) ? 5 : 0,
      10,
    );
  }
  const y = H - 61;
  panel(10, y, W - 20, 51);
  const gap = min(112, floor((W - 342) / 4));
  for (let [j, [title, dest, color]] of [
    [tr("Магазин"), "shop", 3],
    [tr("Колода"), "deck", 5],
    [tr("Мопсы"), "pets", 6],
    [tr("Башня"), "keep", 1],
  ].entries())
    uiButton(
      16 + j * gap,
      y + 6,
      gap - 4,
      37,
      title,
      () => go(dest),
      color,
      10.6,
      dest,
    );
  const a = 17 + gap * 4;
  b(a, y + 7, 2, 35, "#bd7548");
  label(tr("Уровень ") + level, a + 12, y + 15, 12, cream, "left");
  label(
    isBoss(level) ? book.boss[level / 5][1] : tr("3 волны"),
    a + 12,
    y + 32,
    9.5,
    isBoss(level) ? "#ffac99" : "#bce5ff",
    "left",
  );
  coin(W - 215, y + 23);
  label(
    "+" + floor(reward(level) * (profile.stars[level - 1] ? 0.22 : 1)),
    W - 205,
    y + 23,
    11,
    gold,
    "left",
  );
  uiButton(
    W - 157,
    y + 6,
    140,
    37,
    level > profile.level ? tr("Закрыто") : tr("В бой"),
    () =>
      level <= profile.level
        ? start(level)
        : tell(tr("Сначала пройди уровень ") + profile.level),
    level <= profile.level ? 2 : 4,
    15,
  );
}
// Small environmental landmarks for each chapter. Draw once on the terrain layer.
function habitat(x, y, scale, id) {
  const palettes = [
    ["#503233", "#a94331", "#e6933a", "#ffe184"],
    ["#511f31", "#bb3827", "#ff952b", "#fff485"],
    ["#1d468b", "#369bd7", "#75edff", "#f5ffff"],
    ["#31442e", "#2d8847", "#7ecf57", "#ffec9c"],
    ["#69214e", "#d4436b", "#ff8fb5", "#fff1f3"],
    ["#212448", "#007c73", "#39e9bf", "#dbff9b"],
    ["#29154e", "#7144bc", "#c485ff", "#fceeff"],
    ["#57245a", "#d44561", "#ff926f", "#fff296"],
    ["#36112c", "#9a2632", "#ff6b24", "#fff265"],
    ["#221538", "#7243bb", "#e56fff", "#ffe7fe"],
  ];
  const [edge, dark, lit, hi] = palettes[id];
  icon(x, y, scale, () => {
    el(4, 1, 15, 4, "#12152d5c");
    if (id === 0 || id === 1) {
      // A hive or a stack of split firewood.
      if (id === 0) {
        for (let j = 0; j < 5; j++) {
          let w = 10 - floor(j * j * 0.33);
          el(0, -4 - j * 4, w + 1, 4, edge);
          el(0, -5 - j * 4, w, 3, dark);
          el(-1, -6 - j * 4, w - 1, 2, lit);
          b(-w + 2, -7 - j * 4, 4, 1, hi);
        }
        el(0, -6, 3, 3, edge);
        b(-1, -5, 2, 2, ink);
        for (let k = 0; k < 3; k++) {
          b(-12 + k * 12, -19 - (k % 2) * 7, 4, 3, ink);
          b(-11 + k * 12, -19 - (k % 2) * 7, 2, 2, hi);
          b(-10 + k * 12, -21 - (k % 2) * 7, 3, 2, cream);
        }
      } else
        for (let [u, v] of [
          [-9, -4],
          [1, -4],
          [-4, -11],
        ]) {
          line(u - 2, v - 4, u + 11, v - 13, edge, 8);
          line(u - 2, v - 4, u + 11, v - 13, dark, 6);
          el(u, v, 5, 5, edge);
          el(u, v, 4, 4, lit);
          el(u, v, 2, 2, hi);
          b(u, v, 2, 1, dark);
        }
    } else if ([3, 7].includes(id)) {
      for (let [u, v, h] of [
        [0, 0, 23],
        [-8, -8, 10],
        [8, -4, 9],
      ]) {
        if (u) line(0, v, u, v, edge, 4);
        box(u - 3, v - h, 7, h + 2, edge);
        box(u - 2, v - h + 1, 5, h, dark);
        b(u - 1, v - h + 2, 2, h - 3, lit);
        el(u, v - h, 3, 2, id === 3 ? "#fd4270" : lit);
        b(u - 1, v - h - 2, 3, 2, hi);
      }
    } else if (id === 4 || id === 5) {
      for (let j = 0; j < 3; j++) {
        let u = [-9, 6, 0][j],
          v = [-12, -14, -23][j];
        b(u - 1, v, 3, -v, edge);
        b(u, v, 1, -v, lit);
        el(u, v, 7, 6, edge);
        el(u, v - 1, 6, 5, dark);
        el(u, v - 2, 4, 4, lit);
        el(u - 1, v - 2, 2, 3, hi);
        b(u - 3, v - 7, 7, 2, edge);
      }
    } else {
      for (let [u, h, w] of [
        [-7, 16, 5],
        [7, 20, 5],
        [0, 29, 6],
      ]) {
        for (let k = 0; k < h; k++) {
          let span = round(w * min(1, k / (h * 0.32)));
          b(u - span - 1, k - h, span * 2 + 3, 2, edge);
          if (k > 0) {
            b(u - span, k - h, span + 1, 1, lit);
            b(u + 1, k - h, span, 1, dark);
          }
          if (k > 2 && k < 0.62 * h) b(u - span + 1, k - h, 1, 1, hi);
        }
        b(u - 1, -h, 2, 3, hi);
      }
    }
  });
}
