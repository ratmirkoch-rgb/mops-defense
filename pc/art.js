const cv = document.querySelector("canvas"),
  out = cv.getContext("2d"),
  layer = () =>
    Object.assign(document.createElement("canvas"), {
      width: 720,
      height: 405,
    }),
  world = layer(),
  map = Object.assign(layer(), { width: 1200, height: 675 });
let c = map.getContext("2d"),
  seed = 457;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  R = (n) => Math.floor(rnd() * n),
  pick = (a) => a[R(a.length)],
  { sin, cos, hypot, round, abs, floor, min, max } = Math;
function b(x, y, w, h, k) {
  c.fillStyle = k;
  c.fillRect(round(x), round(y), round(w), round(h));
}
function el(x, y, w, h, k) {
  for (let j = -h; j <= h; j++) {
    let i = round(w * Math.sqrt(1 - (j * j) / (h + 0.15) ** 2));
    b(x - i, y + j, i * 2 + 1, 1, k);
  }
}
function line(x, y, u, v, k, s = 1) {
  let l = Math.ceil(hypot(u - x, v - y)) || 1;
  for (let i = 0; i <= l; i++)
    b(x + ((u - x) * i) / l, y + ((v - y) * i) / l, s, s, k);
}
const ink = "#281b26",
  cream = "#fff2c7",
  gold = "#ffd352",
  shade = "#21412265";
function sprite(data, x, y, p, z = 1) {
  data.split("/").forEach((row, j) =>
    [...row].forEach((a, i) => {
      if (p[a])
        b(
          x + z * i,
          y + z * j,
          round(x + z * (i + 1)) - round(x + z * i),
          round(y + z * (j + 1)) - round(y + z * j),
          p[a],
        );
    }),
  );
}
let sceneryPlan;
function terrain() {
  if(game.zombie)return nightTerrain();
  seed = 457 + game.n * 97;
  c = ground.getContext("2d");
  const width = round(W * 1.25),
    height = round(H * 1.25),
    fx = width / 900,
    fy = height / 506;
  ground.width = width;
  ground.height = height;
  map.width = round((W * 5) / 3);
  map.height = round((H * 5) / 3);
  path = [];
  for (let d = 0; d <= game.len; d += 0.95) {
    const a = game.pos(d);
    const [x, y] = plane(a.x, a.y);
    path.push([(x * width) / 1920, (y * height) / 1080]);
  }
  let road = new Float32Array(width * height).fill(100);
  for (let i = 0; i < path.length; i += 3) {
    let [x, y] = path[i];
    for (let j = max(0, round(y) - 29); j < height && j <= y + 29; j++)
      for (let h = max(0, round(x) - 29); h < width && h <= x + 29; h++)
        road[j * width + h] = min(road[j * width + h], hypot(h - x, j - y));
  }
  function grass(x, y) {
    let k = pick(["#75ab35", "#659734", "#aaca42", "#bddb4a"]);
    b(x, y, 3, 1, k);
    b(x - 1, y - 1, 1, 1, k);
    b(x + 1, y - 2, 1, 2, k);
    b(x + 3, y - 1, 1, 1, k);
  }
  b(0, 0, width, height, "#91bf3f");
  for (let i = 0; i < 4300 * fx * fy; i++)
    el(
      R(width),
      R(height),
      3 + R(19),
      2 + R(7),
      pick(["#96c340", "#9bc843", "#a1ca46", "#85b73e", "#88b939"]),
    );
  for (let i = 0; i < 10900 * fx * fy; i++) grass(R(width), R(height));
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let d =
        road[y * width + x] +
        sin(x * 0.31 + y * 0.14) * 0.72 +
        rnd() * 2 +
        sin(x * 0.07 - y * 0.22);
      let k =
        d < 15
          ? "#f4cb7c"
          : d < 17
            ? "#eeb969"
            : d < 18
              ? "#db9952"
              : d < 19
                ? "#ae763c"
                : d < 20
                  ? "#788c2f"
                  : d < 22
                    ? "#83aa34"
                    : "";
      if (k) b(x, y, 1, 1, k);
    }
  for (let i = 0; i < 6800; i++) {
    let x = R(width),
      y = R(height - 45),
      d = road[y * width + x];
    if (d < 16) {
      let w = 1 + R(4);
      b(x, y, w, 1, pick(["#eab368", "#ffdc90", "#efbe70"]));
      if (R(13) == 1) {
        b(x, y, w, 1, "#c38d51");
        b(x, y - 1, w, 1, "#ffe19a");
      }
    } else if (d < 23) grass(x, y);
  }
  function flower(x, y, k) {
    b(x, y, 1, 3, "#417732");
    b(x - 1, y, 3, 1, k);
    b(x, y - 1, 1, 2, k);
    b(x, y, 1, 1, "#ffb22b");
  }
  for (let i = 0; i < 380 * fx * fy; i++) {
    let x = R(width),
      y = R(height - 6);
    if (road[y * width + x] > 26) {
      let k = pick(["#fff9cf", "#ffec54", "#ff9365"]);
      for (let j = 0; j < 4; j++) flower(x + R(10), y + R(6), k);
    }
  }
  function rock(x, y, s) {
    el(x, y, s + 2, 2, shade);
    el(x, y - 2, s, 3, "#435348");
    el(x, y - 3, s - 1, 2, "#869283");
    b(x - s + 2, y - 5, s, 2, "#c9ceac");
    b(x - s + 1, y - 3, 2, 2, "#abb7a1");
  }
  for (let i = 0; i < 170; i++) {
    let x = R(width),
      y = R(height - 6);
    if (road[y * width + x] > 28) rock(x, y, 2 + R(3));
  }
  function pond() {
    for (let [s, k] of [
      [6, "#679737"],
      [4, "#a8cd4c"],
      [2, "#996136"],
      [1, "#ce904a"],
      [0, "#316974"],
      [-2, "#49d4c6"],
      [-5, "#29aabb"],
      [-10, "#258ab0"],
    ])
      for (let [x, y, w, h] of [
        [12, 207, 48, 32],
        [50, 223, 40, 26],
        [28, 239, 37, 29],
      ])
        el(x, y, w + s, h + s, k);
    for (let i = 0; i < 97; i++)
      b(
        R(68),
        203 + R(33),
        2 + R(7),
        1,
        pick(["#7ce4d3", "#2093ae", "#3db6c1"]),
      );
    for (let [x, y] of [
      [42, 209],
      [49, 213],
      [60, 226],
      [30, 229],
    ]) {
      el(x, y + 1, 4, 2, "#12626c");
      el(x, y, 4, 2, "#84c144");
      b(x - 3, y - 1, 5, 1, "#ceeb52");
      if (x % 2) flower(x, y - 2, "#ff99ad");
    }
    for (let i = 0; i < 14; i++) {
      let x = 63 + R(20),
        y = 200 + floor((x - 63) * 0.51) + R(5);
      line(x, y, x - 2, y - 9, "#496420");
      b(x - 3, y - 11, 2, 5, "#943e22");
    }
  }
  // Plan the entire scene in ground pixels. Road occupancy is a summed-area
  // table, so a footprint test covers every pixel, including winding bends.
  const stride=width+1, coverage=new Uint32Array(stride*(height+1));
  for(let y=0;y<height;y++) {
    let count=0;
    for(let x=0;x<width;x++) {
      if(road[y*width+x]<25) count++;
      coverage[(y+1)*stride+x+1]=count+coverage[y*stride+x+1];
    }
  }
  const clipsRoad=([l,t,r,d])=>{
    l=clamp(floor(l),0,width);r=clamp(Math.ceil(r+1),0,width);
    t=clamp(floor(t),0,height)*stride;d=clamp(Math.ceil(d+1),0,height)*stride;
    return coverage[d+r]+coverage[t+l]>coverage[t+r]+coverage[d+l];
  };
  const overlaps=(a,b,gap=2)=>a[0]<=b[2]+gap&&a[2]>=b[0]-gap&&a[1]<=b[3]+gap&&a[3]>=b[1]-gap;
  const [gx,gy]=plane(1750,560);
  const gate=[gx*width/1920-110,gy*height/1080-124,gx*width/1920+81,gy*height/1080+64];
  const plots=[],forest=[];
  const busy=(box)=>overlaps(box,gate)||clipsRoad(box)||plots.some(p=>overlaps(box,p.box));
  const place=(kind,x,y,ext,reach=54,scale=1)=>{
    for(let i=0;i<82;i++){
      const radius=reach*Math.sqrt(i/81),theta=i*2.39996+game.n;
      const u=round(x+cos(theta)*radius),v=round(y+sin(theta)*radius);
      const box=[u-ext[0],v-ext[1],u+ext[2],v+ext[3]];
      if(box[0]<8||box[2]>width-9||box[1]<height*.095||box[3]>height*.85||busy(box)) continue;
      const site={kind,x:u,y:v,box,scale};
      plots.push(site);return site;
    }
  };
  const targets=(kind,coords,size,reach,count,scale=1)=>{
    let made=0;
    for(const [x,y] of coords) {
      if(place(kind,x*fx,y*fy,size,reach,scale)&&++made===count) break;
    }
  };
  // Masts, blades, chimney and a little grass in front of the doors are
  // included in the reserved area. Place neighbouring farm plots afterwards.
  targets("mill",[[267,293],[666,143],[467,178],[103,324],[631,345]],[25,51,26,8],90,1,1.21);
  const pools=[[41,224],[586,142],[741,386],[223,342],[359,148],[675,340]];
  for(const [x,y] of pools){
    if(plots.filter(p=>p.kind==="pond").length===2)break;
    const site=place("pond",x*fx,y*fy,[56,41,57,45],83);
    if(!site)continue;
    c.save();c.translate(site.x,site.y);c.scale(.79,.79);c.translate(-29,-225);
    pond();c.restore();
  }
  targets("house",[[123,332],[307,345],[707,138],[452,162],[749,379],[95,163],[604,325]],[24,40,25,11],87,4,1.05);
  for(const plot of plots.slice()){
    if(plot.kind==="mill"||plot.kind==="house"){
      const farm=plot.kind==="mill"||(!plots.some(p=>p.kind==="farm")||plots.some(p=>p.kind==="well")&&R(2)===1);
      place(farm?"farm":"well",plot.x+(R(2)?48:-48),plot.y+9,farm?[22,20,23,7]:[15,27,17,6],32);
    }
  }
  // Reserve small groves before placing the minor props. Every tree's
  // canopy has to fit in the rectangle, not just its trunk.
  targets("grove",[[72,168],[225,191],[435,215],[628,182],[297,337],[714,367],[347,126],[598,335],[763,370],[502,349]],[31,41,33,8],61,5);
  targets("habitat",[[96,226],[353,176],[482,349],[656,344],[777,205],[160,125],[414,231],[562,270],[221,400]],[16,28,17,5],40,3,1.0);
  targets("obelisk",[[513,224],[403,343],[176,186],[635,332]],[18,37,18,6],69,1);
  targets("fence",[[83,92],[134,237],[349,221],[434,229],[247,85],[130,368],[287,387],[474,338],[550,193],[808,362],[675,379],[381,273],[697,104]],[23,14,24,3],26,6);
  const entryY=game.path[0].y*height/1080;
  if(!portrait) place("sign",47*fx,entryY-30,[12,21,14,3],26);
  function vacant(box){return !busy(box)&&!forest.some(a=>overlaps(box,a,0))}
  const garden=[];
  for(let i=0;i<75;i++){
    const x=18+R(width-40),y=51+R(height-117);
    const box=[x-6,y-9,x+9,y+3];
    if(!busy(box))garden.push({x,y,box});
  }
  const ratioX=map.width/width,ratioY=map.height/height;
  sceneryPlan={plots,forest,gate,width,height,details:[],water:[],smoke:[],wing:[],beacons:[]};

  const greens = [
    ["#143d33", "#1d6136", "#338232", "#60a62d", "#93c937", "#c1dc43"],
    ["#103c32", "#135537", "#21753a", "#469e33", "#78b932", "#a4d844"],
    ["#173d30", "#2c6326", "#47822b", "#76aa26", "#a2c931", "#d6e84b"],
  ];
  function crown(x, y, s, p) {
    let lumps = [];
    for (let i = 0; i < 9; i++) {
      let a = (i * 6.28) / 9;
      lumps.push([
        round(x + s * 0.66 * cos(a)),
        round(y + s * 0.51 * sin(a)),
        round(s * (0.39 + rnd() * 0.2)),
      ]);
    }
    lumps.push([x, y, s * 0.7]);
    for (let [u, v, r] of lumps)
      el(u, v, round(r) + 1, round(r * 0.85) + 1, p[0]);
    for (let [u, v, r] of lumps.sort((a, b) => b[1] - a[1])) {
      r = round(r);
      el(u, v, r, round(r * 0.85), p[1]);
      el(u, v - 1, r - 1, round(r * 0.68), p[2]);
      el(u - 1, v - round(r * 0.34), r - 2, round(r * 0.49), p[3]);
      for (let i = 0; i < r; i++) {
        let a = u + R(r * 1.6) - r * 0.9,
          d = v + R(r) - r * 0.8;
        b(a, d, 2, 1, pick([p[2], p[3], p[4]]));
      }
      for (let i = 0; i < r * 0.8; i++) {
        let a = u - r * 0.72 + R(r),
          d = v - r * 0.69 + R(r * 0.41);
        b(a, d, 3, 2, p[4]);
        if (R(3) == 0) b(a, d - 1, 2, 1, p[5]);
      }
    }
  }
  function tree(x, y, s) {
    el(x + 3, y, s, 5, shade);
    el(x, y, s - 4, 3, "#335924");
    for (let i = -1; i <= 1; i++) {
      line(x - 2, y - 12, x - 2 + i * 8, y - 2, "#382923", 4);
      line(x - 1, y - 10, x - 1 + i * 7, y - 1, "#82502b", 2);
    }
    b(x - 5, y - 20, 10, 20, "#382723");
    b(x - 4, y - 15, 7, 14, "#75412a");
    b(x - 3, y - 11, 2, 10, "#ae6c32");
    b(x + 1, y - 9, 1, 7, "#4e3023");
    crown(x, y - s - 7, s, pick(greens));
  }
  let trees = [];
  for (let j = -1; j < 3; j++)
    for (let x = -5; x < width + 30; x += 20 + R(13))
      trees.push([x, j * 20 + 10 + R(11) + sin(x * 0.034) * 9, 14 + R(7)]);
  for (let i = 0; i < 3; i++)
    for (let y = 24; y < height + 50; y += 18 + R(13)) {
      trees.push([width - i * 16 + R(12), y, 14 + R(6)]);
      if (y < 83 || y > 148) trees.push([i * 15 + R(13) - 14, y, 14 + R(6)]);
    }
  for (let j = 0; j < 4; j++)
    for (let x = 0; x < width + 20; x += 20 + R(12))
      trees.push([
        x,
        height - 31 + j * 21 + R(13) + sin(x * 0.04) * 10,
        15 + R(7),
      ]);
  trees.push(
    ...[
      [67, 69, 16],
      [91, 66, 14],
      [207, 98, 17],
      [184, 90, 13],
      [386, 90, 16],
      [408, 74, 14],
      [60, 175, 16],
      [82, 184, 13],
      [317, 242, 14],
      [344, 247, 18],
      [483, 236, 16],
    ].map(([x, y, r]) => [round(x * fx), round(y * fy), r]),
  );
  for (let [x, y, n] of [
    [100, 400, 22],
    [310, 353, 19],
    [222, 435, 11],
    [397, 449, 13],
    [502, 120, 21],
    [848, 142, 21],
    [732, 426, 24],
    [666, 365, 10],
    [610, 80, 9],
    [474, 255, 7],
    [713, 180, 8],
    [522, 317, 6],
    [188, 305, 5],
  ])
    for (let j = 0; j < n; j++) {
      let a = round(x * fx) + R(90) - 45,
        h = round(y * fy) + R(62) - 31;
      if (road[h * width + a] > 48 && road[(h - 26) * width + a] > 46)
        trees.push([a, h, 14 + R(9)]);
    }
  for(let i=plots.length-1;i>=0;i--){
    const {x,y,kind}=plots[i];
    if(kind!=="grove")continue;
    plots.splice(i,1);
    trees.push([x-11,y-3,13],[x+10,y-2,14],[x+2,y+2,11]);
  }
  trees
    .sort((a, b) => a[1] - b[1])
    .forEach((t) => {
      const [x,y,size]=t;
      const box=[x-1.3*size-3,y-2.1*size-11,x+1.3*size+4,y+6];
      if(busy(box))return;
      forest.push(box);
      el(x+6,y-2,size+5,7,"#1726422a");
      tree(...t);
    });
  for (let [x, y] of [
    [76, 73],
    [55, 172],
    [85, 183],
    [199, 97],
    [397, 92],
    [330, 246],
    [477, 233],
    [471, 74],
    [273, 49],
    [33, 139],
    [165, 253],
    [497, 135],
    [13, 76],
    [94, 239],
  ]) {
    x = round(x * fx);
    y = round(y * fy);
    if (!vacant([x-11,y-15,x+17,y+7])) continue;
    crown(x, y - 4, 7, greens[1]);
    for (let i = 0; i < 2; i++) {
      let u = x + 6 + i * 5,
        v = y + 2 + R(4);
      b(u, v - 3, 2, 4, cream);
      b(u - 2, v - 3, 6, 2, "#aa3326");
      b(u - 1, v - 5, 4, 3, "#ff5135");
      b(u, v - 5, 1, 1, cream);
    }
  }
  function sign(x, y) {
    b(x - 2, y - 19, 4, 20, "#462726");
    b(x - 1, y - 18, 2, 18, "#b57336");
    for (let i = -4; i <= 4; i++)
      b(x - 9, y - 12 + i, 21 - abs(i), 1, "#4d2922");
    for (let i = -3; i <= 3; i++)
      b(x - 8, y - 12 + i, 18 - abs(i), 1, i == -3 ? "#ffc365" : "#bf7332");
    b(x - 5, y - 12, 11, 2, "#71351d");
    line(x + 3, y - 14, x + 6, y - 11, cream);
    line(x + 3, y - 9, x + 6, y - 12, cream);
    b(x - 5, y - 12, 11, 1, cream);
  }
  for(const site of plots) {
    const {x,y,kind,scale}=site;
    if(kind==="sign") sign(x,y);
    else if(kind==="pond")sceneryPlan.water.push([x*ratioX,y*ratioY]);
    else {
      const px=round(x*ratioX),py=round(y*ratioY);
      sceneryPlan.details.push({kind,x:px,y:py,scale});
      if(kind==="mill")sceneryPlan.wing.push([px,py,scale]);
      if(kind==="house")sceneryPlan.smoke.push([px+13,py-40]);
      if(kind==="obelisk")sceneryPlan.beacons.push([px,py-25]);
    }
  }
  for(const {x,y,box} of garden)if(vacant(box)) {
    for(let i=0;i<2;i++){
      let u=x+i*5,v=y+R(4);
      b(u,v-3,2,4,cream);b(u-2,v-3,6,2,"#942832");
      b(u-1,v-5,4,3,"#fc5b36");b(u,v-5,1,1,cream);
    }
  }
  for (let i = 0; i < 395; i++) {
    let x = R(width - 16),
      y = 45 + R(height - 76);
    if (road[y * width + x] < 11) {
      let k = 2 + R(3);
      el(x, y, k, 1, "#ca904c");
      b(x - k + 1, y - 1, k * 2, 2, "#f9d48b");
      b(x - k + 1, y - 1, k, 1, "#ffecac");
    }
  }
  let pixels = c.getImageData(0, 0, width, height),
    p = pixels.data;
  for (let i = 0; i < p.length; i += 4) {
    let x = (i / 4) % width,
      y = floor(i / (width * 4)),
      r = p[i],
      g = p[i + 1],
      b = p[i + 2],
      a = g > r * 0.99 && g > b * 0.87;
    if (a) {
      let h = g / 255;
      [r, g, b] = [
        [r * 0.82, g * 1.03, b * 1.19],
        [r * 0.64 + g * 0.93, g * 0.79, b * 0.82],
        [g * 0.87, g * 1.14, g * 1.28],
        [g * 1.25, g * 0.82, g * 0.98],
        [g * 0.54, g * 0.76, g * 1.07],
      ][[0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 4, 4][stage - 1]];
    } else if (stage >= 11) {
      r *= 0.89;
      g *= 0.8;
      b *= 1.24;
    }
    if (a && region !== 0) {
      const tint = [
        [1, 1, 1],
        [1.12, 0.87, 0.7],
        [0.89, 0.98, 1.08],
        [1.08, 0.84, 0.63],
        [1.09, 0.91, 0.94],
        [0.63, 0.88, 0.91],
        [0.69, 0.68, 1.06],
        [0.55, 1.05, 1.13],
        [1.12, 0.55, 0.57],
        [0.83, 0.67, 1.15],
      ][region];
      r *= tint[0];
      g *= tint[1];
      b *= tint[2];
    }
    let shade =
      1 -
      0.19 * ((x * 2) / width - 1) ** 4 -
      0.16 * ((y * 2) / height - 1) ** 4 +
      0.036 * sin((x + y * 0.6) / 24);
    p[i] = r * shade;
    p[i + 1] = g * shade;
    p[i + 2] = b * shade + 6;
  }
  c.putImageData(pixels, 0, 0);
  c = map.getContext("2d");
  c.imageSmoothingEnabled = false;
  c.drawImage(ground, 0, 0, map.width, map.height);

  landmarks(false);
  c = world.getContext("2d");
}
function flag(x, y, z, blue = true) {
  b(x - 1, y, 3, 33, ink);
  b(x, y, 1, 33, "#c28e49");
  b(x - 2, y - 2, 5, 4, "#814727");
  b(x - 1, y - 2, 3, 3, gold);
  for (let i = 0; i < 17; i++) {
    let a = x + z * (i + 1),
      d = y + 2 + round(sin(clock * 4 - i * 0.38) * 1.3);
    b(a, d, 1, 14 - floor(i * 0.5), blue ? "#173676" : "#84243a");
    b(a, d + 1, 1, 10 - floor(i * 0.4), blue ? "#228afa" : "#ed3836");
    b(a, d + 1, 1, 2, blue ? "#68e0ff" : "#ff9643");
    if (i > 2 && i < 10)
      b(
        a,
        d + 5 - floor((4 - abs(i - 6)) * 0.7),
        1,
        1 + floor((4 - abs(i - 6)) * 1.4),
        cream,
      );
  }
}
function masonry(x, y, w, h) {
  let stone =
    building && profile.skin > 1
      ? B.skins[profile.skin].map((s) => "#" + s)
      : null;
  b(x - 1, y - 1, w + 2, h + 2, ink);
  b(x, y, w, h, "#554759");
  for (let j = 0; j < h; j += 6)
    for (let i = j % 12 ? -6 : 0; i < w; i += 12) {
      let a = x + max(0, i),
        s = min(w, i + 11) - max(0, i),
        q = min(h - j, 5);
      b(
        a,
        y + j,
        s,
        q,
        stone
          ? i > w * 0.65
            ? stone[3]
            : i < 2
              ? stone[4]
              : stone[2]
          : i > w * 0.65
            ? "#847889"
            : i < 2
              ? "#c3b4a1"
              : "#aca3a1",
      );
      b(a, y + j, s, 1, i > w * 0.65 ? "#ae9ba1" : "#e8dcc2");
      b(a, y + j, 1, q, "#ded1ba");
    }
  b(x + w - 4, y, 4, h, "#362f504d");
}
function castle() {
  el(455, 184, 39, 10, shade);
  flag(428, 100, -1);
  flag(481, 100, 1);
  masonry(430, 136, 50, 45);
  masonry(426, 176, 58, 9);
  b(430, 136, 50, 11, "#3b304893");
  for (let x of [435, 470]) {
    b(x, 151, 5, 12, ink);
    b(x + 1, 154, 3, 7, "#46536b");
    b(x, 162, 5, 2, "#ebd9b8");
  }
  for (let [r, k] of [
    [13, ink],
    [12, "#dfcca9"],
    [10, ink],
    [8, "#85452e"],
  ]) {
    el(455, 167, r, r, k);
    b(455 - r, 167, 2 * r + 1, 19, k);
  }
  for (let i = -6; i <= 6; i += 4) {
    b(455 + i, 162, 2, 23, "#b26a38");
    b(454 + i, 163, 1, 22, "#522e29");
  }
  for (let y of [168, 179]) {
    b(446, y, 19, 3, ink);
    for (let i = 448; i < 465; i += 6) b(i, y, 2, 2, "#ac9584");
  }
  b(452, 171, 6, 6, "#492129");
  b(453, 172, 4, 4, gold);
  b(454, 173, 2, 2, ink);
  masonry(422, 129, 66, 12);
  b(421, 139, 68, 3, ink);
  b(421, 138, 68, 2, "#c18a57");
  for (let i = 0; i < 5; i++) masonry(423 + i * 14, 123, 9, 9);
  for (let side of [427, 483]) {
    b(side - 3, 146, 6, 20, ink);
    b(side - 2, 147, 4, 16, "#2374bd");
    b(side - 2, 161, 4, 2, gold);
    for (let j = 1; j < keep; j++) {
      b(side - 1, 161 - j * 3, 2, 2, cream);
    }
  }
  let y = 89 + round(sin(clock * 3));
  sprite(
    "....#############..../..##aaaaaaaaaaaaa##../.#kkkacccccccccakkk#./#kddkaaccaaaccaakddk#/#kddkacaaacaaacakddk#/#kdkacccbbbbbcccakdk#/#kkacbbacccccabbcakk#/.#aabkkkbcccbkkkbaa#./.#acdkwwkbbbkwwkdca#./.#acdkwkkdddkkwkdca#./.#acbkkkdddddkkkbca#./.#aaccddkkkkkddccaa#./..#abcdkkkwkkkdcba#../..#aabdkkkdkkkdbaa#../...#aabdkkpkkdbaa#.../....#aabdpppdbaa#..../....#rrraaaaarrr#..../....#srrrrrrrrrs#..../....#asrssgssrsa#..../....#aaaaagaaaaa#....".replaceAll(
      " ",
      ".",
    ),
    434,
    y,
    {
      "#": ink,
      k: "#201823",
      a: fur(4),
      c: fur(3),
      b: fur(4),
      d: "#56404a",
      w: "#fffefa",
      p: "#ff6271",
      t: "#c93250",
      r: "#" + B.scarves[profile.scarf],
      s: shadeColor("#" + B.scarves[profile.scarf], 0.55),
      g: gold,
    },
    2,
  );
  if (clock % 4.6 > 4.43)
    for (let x of [444, 458]) {
      b(x, y + 16, 8, 4, "#201823");
      b(x + 1, y + 17, 6, 1, fur(4));
    }
  costume(455, y - 2, 2, profile.hat);
  for (let x of [438, 460])
    sprite(
      ".#####./#aaaaa#/#ccccc#/#cbcbc#/.#####.",
      x,
      124,
      { "#": ink, a: fur(4), c: fur(3), b: "#b27348" },
      2,
    );
}

function weapon(i, x, y) {
  if (i >= 10) return relic(i + 1, x, y);
  if (i >= 4) return extraWeapon(i, x, y);
  let p = {
    "#": ink,
    a: "#a0502d",
    b: "#e58c33",
    g: gold,
    w: cream,
    d: "#454158",
    s: "#888398",
    l: "#d4d7de",
    c: "#2ebafa",
    f: "#72faff",
    v: "#913bde",
    t: "#faacff",
  };
  sprite(
    [
      ".......##......../......#lw#......./......#ll#......./..#...#ss#...#.../.#g#..#aa#..#g#../.#b####aa####b#../.#abbbggggbbba#../.#aa##gbbg##aa#../..#w#.#aa#.#w#.../...#w##bb##w#..../....#w#bb#w#...../.....#wggw#....../......#bb#......./.....#abaa#....../.....#g##g#....../......#..#.......",
      ".........#####.../........#llsss#../.......#lsdddss#./......#lsd###ds#./.....#ssd####ds#./....#lsdd###ds#../...#lgssdddds#.../..#lsbgsssss#..../..#ssdbgddd#...../.#ggssdbgd#....../.#bbggsdd#......./..#####aa#####.../.#gbbbgggbbbbg#../.#aa#aaabaa#aa#../..##.#####.##....",
      ".......#........./......#w#......../.....#wff#......./....#wwffc#....../...#wwfffcc#...../..#wwffffccc#..../..#wffffcccc#..../...#ffccccd#...../..#.#fcccd#.#..../.#g#.#ccd#.#g#.../.#bg##dd##gb#..../..#bbggggbb#...../...##dssd##....../...#sllss#....../..#ggggggg#...../..#########.....",
      "......##........./.....#tt#......../...##twtt##....../..#vtwwttvv#...../..#vttwtvvv#...../.#vvttwwttvv#..../..#vvvwtvvv#...../..#vvwtvvvd#...../...##vvvd##....../..#gggggggg#...../...#dddddd#....../..#sggggggs#...../...#dddddd#....../..#sllllsss#...../.#gbbbbbbbbg#..../.###########.....",
    ][i],
    x - 7,
    y - 8,
    p,
  );
}
function tower(t) {
  let { x, y, type: i, level: l } = t;
  el(x + 7, y + 1, 20, 6, "#15153150");
  el(x, y, 16, 6, shade);
  masonry(x - 12, y - 15, 24, 17);
  masonry(x - 14, y - 4, 28, 6);
  masonry(x - 15, y - 21, 30, 7);
  b(x - 5, y - 14, 10, 12, ink);
  b(x - 4, y - 14, 8, 11, defs[i][5]);
  for (let j = 0; j < l; j++) b(x - 2, y - 6 - j * 3, 4, 2, ink);
  c.save();
  if (l > 1) {
    for (let j of [-1, 1]) {
      b(x + j * 12 - 2, y - 24, 5, 24, ink);
      b(x + j * 12 - 1, y - 23, 3, 21, l == 2 ? "#a5d9e5" : gold);
      b(x + j * 12 - 1, y - 25, 3, 4, cream);
    }
    b(x - 13, y - 18, 26, 2, l === 2 ? "#ddefff" : gold);
  }
  if (l > 2) {
    b(x - 13, y - 5, 26, 2, gold);
    el(x, y - 10, 4, 4, ink);
    el(x, y - 10, 3, 3, defs[i][5]);
    b(x - 1, y - 12, 2, 2, cream);
  }
  c.translate(x, y - 26 - (t.cd > defs[i][4] - 0.11 ? 2 : 0));
  c.scale(1.33 + 0.18 * l, 1.33 + 0.18 * l);
  weapon(i, 0, 0);
  c.restore();
}
const species = [
  ["Гоблин", 49, 24, 7, 1, "#85ce3a", "#4e892b"],
  ["Слизень", 32, 42, 6, 1, "#4eebeb", "#2c85c1"],
  ["Скелет", 92, 21, 10, 1, "#fff2c9", "#ad9984"],
  ["Орк", 218, 16, 16, 2, "#90b737", "#527432"],
  ["Летучая мышь", 62, 49, 9, 1, "#c88dff", "#804bd2"],
  ["Голем", 445, 13, 22, 3, "#c2af9c", "#806e72"],
  ["Король орков", 1540, 12, 100, 10, "#ed7052", "#b83c3b"],
];
function monster(i, x, y, phase = 0) {
  let [, , , , , a, d] = species[i],
    p = {
      "#": ink,
      a,
      d,
      r: "#ee4231",
      b: "#85392b",
      g: gold,
      w: cream,
      s: "#a2a3ae",
      l: "#d8dfdf",
      k: "#443047",
    },
    z = 1,
    step = sin(phase) > 0 ? 1 : 0;
  if (stage >= 5 && i !== 2) {
    p.a = stage <= 8 ? "#8ae7ff" : "#f58fce";
    p.d = stage <= 8 ? "#3f71a1" : "#80418b";
    p.r = stage <= 8 ? "#3171ae" : "#b42656";
    p.b = stage <= 8 ? "#324576" : "#642f60";
  }
  el(x, y, 8, 3, shade);
  y -= step;
  if (i == 1) {
    sprite(
      ".....#####...../...##aaaaa##.../..#awwaaaaad#../.#awaaaaaaaad#./.#aaa##aa##ad#./#daaa##aa##aad#/#ddaaaaaaaaadd#/.#ddddddddddd#./..###########..",
      x - 7,
      y - 9,
      p,
    );
    return;
  }
  if (i == 4) {
    sprite(
      "#....#...#....#/##..#a###a#..##/#a###aaaaa###a#/#ddda#waa#waddd#/.#dda##aa##add#./..##dawwwad##../....#ddddd#..../.....#####.....",
      x - 7,
      y - 18 - step * 4,
      p,
    );
    return;
  }
  let big = i >= 3;
  for (let j of [-1, 1]) {
    b(
      x + j * 3 * z - 2 * z,
      y - 4 * z,
      5 * z,
      (4 + (j == 1 ? step : 1 - step)) * z,
      ink,
    );
    b(x + j * 3 * z - z, y - 3 * z, 3 * z, 2 * z, p.b);
  }
  sprite(
    "..#########../.#a#rbbbbr#a#/#da#rrrbr#da#/#ad#bbggb#da#/.###bbggb###./...#######...",
    x - 6 * z,
    y - 9 * z,
    p,
    z,
  );
  if (i == 2)
    sprite(
      "...#######.../..#wwwwwww#../.#wwwwwwwww#./.#wwwwwwwww#./.#w###w###w#./.#w###w###w#./..#ddw#wwd#../...#wwwww#.../...#w#w#w#.../....#####....",
      x - 6,
      y - 18,
      p,
    );
  else if (i == 5)
    sprite(
      "..#############../.#lllaaadddaaaa#./#laaaaaaaaaaaadd#/#aaaddaaaaaddadd#/#add##dddd##ddad#/#addrr####rrddad#/.#daaddddddaadd#./#aaaddaaaaaddaaa#/#lad#########daa#/#dad#dddaddd#dad#/.###.#######.###.",
      x - 8,
      y - 18,
      p,
    );
  else {
    sprite(
      ".....#######...../...##aaaaaaa##.../..#aaaaaaaaaaa#../#.#aaddaaaadd a#.#/#d#aa##aaa##aa#d#/#daadww#a#wwdaad#/..#aaawaaa waaa#../...#daaaddaaad#../....#dw###wd#..../.....#######.....".replaceAll(
        " ",
        "",
      ),
      x - 8 * z,
      y - 18 * z,
      p,
      z,
    );
    if (i == 0) {
      sprite(
        ".....#######...../...##aaaaaaa##.../..#aaaaaaaaaaa#../..#rrrrrrrrrrr#../###bbbbbbbbbbb###/#dag##aaaaa##gad#/.#daaw##a##waad#./..#daawwawwaad#../...#daaaaaaad#.../....#w#####w#..../.....#######.....",
        x - 8,
        y - 19,
        { ...p, g: a },
      );
      b(x - 8, y - 15, 3, 2, p.r);
      b(x - 9, y - 14, 2, 2, p.b);
    }
    if (i == 3)
      sprite(
        "...#######.../..#lllsdss#../.#lssssdsss#./#ssssssdsssd#/#############",
        x - 6,
        y - 21,
        { ...p, d: "#615767" },
      );
  }
  if (big || i == 2)
    sprite(
      "..#####../.#gsssg#./#gskkksg#/#sskgkss#/.#skkks#./..#sss#../...###...",
      x - 10 * z,
      y - 10 * z,
      p,
      z,
    );
}
function tone(f, d = 0.08, v = 0.03, end = f, type = "square") {
  if (!sound || !ac) return;
  let a = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime;
  a.type = type;
  a.frequency.value = f;
  a.frequency.exponentialRampToValueAtTime(end, t + d);
  g.gain.value = v;
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  a.connect(g).connect(ac.destination);
  a.start();
  a.stop(t + d);
}
function tell(t) {
  toast = t;
  ttl = 2;
}
function label(t, x, y, size = 8, col = cream, align = "center", border = 1) {
  labels.push([t, x, y, size, col, align, border]);
}
function box(x, y, w, h, k, s = 2) {
  b(x + s, y, w - s * 2, h, k);
  b(x, y + s, w, h - s * 2, k);
  if (s > 1) b(x + 1, y + 1, w - 2, h - 2, k);
}
function panel(x, y, w, h, style = 0) {
  let [edge, lite, mid, low, base] = [
    ["#b26b42", "#ffdc91", "#493348", "#34263a", "#241a2a"],
    ["#96512e", "#ffc273", "#92512c", "#733a24", "#482622"],
    ["#216144", "#cffa77", "#73c549", "#47a044", "#1e533b"],
    ["#a8631b", "#fff7a1", "#f7b833", "#e48419", "#89380e"],
    ["#454054", "#b7a39c", "#64565b", "#54434c", "#302433"],
    ["#284473", "#a8efff", "#479bd9", "#2365b5", "#1c396d"],
    ["#3c275e", "#ffc9ff", "#af65cd", "#8144b9", "#58237c"],
    ["#901f3a", "#ffba87", "#e84b48", "#ad2842", "#691e39"],
  ][style];
  box(x, y + 2, w, h, "#20182299", 4);
  box(x, y, w, h, ink, 4);
  box(x + 1, y + 1, w - 2, h - 2, edge, 3);
  box(x + 2, y + 1, w - 4, h - 4, lite, 2);
  box(x + 2, y + 3, w - 4, h - 5, base, 2);
  box(x + 3, y + 3, w - 6, h - 8, mid);
  box(x + 3, y + floor(h * 0.49), w - 6, h - floor(h * 0.49) - 5, low);
  b(x + 5, y + 4, w - 10, 1, "#ffffff25");
  for (let a of [x + 3, x + w - 5])
    for (let q of [y + 3, y + h - 6]) {
      b(a, q, 2, 2, base);
      b(a, q, 1, 1, lite);
    }
}
function inside(x, y, w, h) {
  return mouse[0] >= x && mouse[0] < x + w && mouse[1] >= y && mouse[1] < y + h;
}
function btn(x, y, w, h, fn, tip = "") {
  buttons.push({ x, y, w, h, fn, tip });
  return inside(x, y, w, h);
}
function coin(x, y) {
  sprite(
    "..#####../.#wgggb#./#wgwwwgb#/#wgbbggb#/#ggbbggb#/#gggggob#/.#goooo#./..#####..",
    x - 4,
    y - 4,
    { "#": ink, w: "#ffffa0", g: "#ffdb27", b: "#a95112", o: "#ed8e09" },
  );
}
function gas(x, y, s = 1) {
  sprite(
    ".....####...... /...##wwww##..../..#wffgggg#..../..#wfgggag##.../.#wgggaaaagg#../#wfgggaaaaga#../#fgggaaaaaaa#../.#ggaaaaabb#.../..##aabb##...../....#ab#..##.../..##.##..#fg#../.#fg#.....##.../..##........... ",
    x - 7 * s,
    y - 6 * s,
    {
      "#": "#2d2726",
      w: "#ffffac",
      f: "#dbfa51",
      g: "#aced33",
      a: "#78c72e",
      b: "#4b9726",
    },
    s,
  );
}
function radius(x, y, r, valid) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = valid ? "#99ffbe38" : "#ff4a443f";
  c.fill();
  c.strokeStyle = valid ? "#eeffbf" : "#ff7358";
  c.setLineDash([4, 3]);
  c.stroke();
  c.setLineDash([]);
}
function audio() {
  try {
    ac ??= new AudioContext();
    if (ac.state == "suspended") ac.resume();
  } catch {}
}
const ground = Object.assign(layer(), { width: 900, height: 506 }),
  atlas = layer(),
  spots = [];
function rect(x, y, w, h, fill, outline = ink) {
  box(x, y, w, h, outline, 3);
  box(x + 1, y + 1, w - 2, h - 2, fill, 2);
}
function icon(x, y, z, fn) {
  c.save();
  c.translate(round(x), round(y));
  c.scale(z, z);
  fn();
  c.restore();
}
function star(x, y, z = 1, lit = true) {
  sprite(
    "....#..../...#w#.../...#g#.../###ggg###/#wgggggo#/.#ggggo#./..#ggoo../.#gggoo#./.#o#.#o#./.##...##.",
    x - 4 * z,
    y - 4 * z,
    {
      "#": "#613331",
      w: lit ? "#fffbd1" : "#aeabba",
      g: lit ? "#ffea4c" : "#8a899b",
      o: lit ? "#ff9f21" : "#514763",
    },
    z,
  );
}
const biomes = [
  [
    "#482a38",
    "#714339",
    "#995436",
    "#c37a47",
    "#e29f55",
    "#457236",
    "#85bc38",
    "#accf46",
    "#d5ea62",
    "#ffec76",
  ],
  [
    "#233665",
    "#314e81",
    "#4276a6",
    "#609ccc",
    "#7ec7d9",
    "#53afa6",
    "#a6e6e9",
    "#dafbff",
    "#faffff",
    "#ffffff",
  ],
  [
    "#30224d",
    "#492d66",
    "#6b447a",
    "#895487",
    "#c27591",
    "#663c86",
    "#9750a2",
    "#b76bb9",
    "#e58bc9",
    "#ffa7c9",
  ],
];
function pine(x, y, z, bi = 0) {
  let k = [
    ["#114d45", "#1c7953", "#4fa645", "#b6df45"],
    ["#1d4974", "#27788d", "#acf3ec", "#ffffff"],
    ["#422351", "#813971", "#d05282", "#ff9ca2"],
  ][bi];
  icon(x, y, z, () => {
    el(1, 0, 9, 3, "#22254c5c");
    b(-2, -9, 4, 10, "#503142");
    b(-1, -8, 1, 8, "#9a5950");
    for (let i = 0; i < 3; i++) {
      let a = 8 - i * 2,
        u = -5 - i * 6;
      for (let j = 0; j <= a * 1.8; j++) {
        let d = a - floor(j * 0.55);
        b(-d, u - j, 2 * d + 1, 2, k[0]);
        if (j > 1) b(-d, u - j, 2 * d + 1, 1, k[1]);
        if (j > 3) b(-d, u - j, d + 1, 1, k[2]);
        if (j > 4) b(-d, u - j, 2, 1, k[3]);
      }
      b(-a + 2, u - 2, 3, 1, k[2]);
      b(2, u - 4, 2, 1, k[2]);
    }
  });
}
function oak(x, y, z, bi = 0) {
  let p = [
    ["#21483d", "#427630", "#6ead29", "#b2d934", "#f6ed62"],
    ["#20608b", "#298ea4", "#8ae4de", "#ceeef8", "#ffffff"],
    ["#4b234f", "#852857", "#c3376b", "#fa5e89", "#ffb5a0"],
  ][bi];
  icon(x, y, z, () => {
    el(2, 1, 12, 4, "#24284155");
    line(-1, -15, -1, 0, "#512b35", 4);
    b(-1, -14, 2, 13, "#b86536");
    line(0, -5, 6, -12, "#6d3432", 2);
    for (let [u, v, t] of [
      [-6, -12, 6],
      [6, -12, 7],
      [0, -19, 8],
      [-2, -13, 6],
    ]) {
      el(u, v, t, t - 1, p[0]);
      el(u, v - 1, t - 1, t - 2, p[1]);
      el(u - 1, v - 2, t - 2, t - 3, p[2]);
      el(u - 2, v - 4, t - 3, 2, p[3]);
      b(u - 3, v - 5, 3, 1, p[4]);
      b(u + 2, v - 2, 2, 2, p[3]);
    }
  });
}
function isle(x, y, w, h, id, deep) {
  let p = biomes[id],
    bot = [];
  function edge(i) {
    return Math.sqrt(max(0, 1 - (abs(i) / w) ** 2.7));
  }
  for (let i = -w; i <= w; i++) {
    let v = edge(i),
      off = sin(i * 0.082) * 3 + round(sin(i * 0.23) * 1.7),
      l = y + round(h * v + off),
      u = y - round(h * v + 3 * sin(i * 0.15));
    bot.push(l);
    let d =
      round(deep * v * (0.67 + 0.25 * cos(i * 0.047) + 0.07 * cos(i * 0.16))) +
      R(3);
    b(x + i, u, 1, l - u + d, p[0]);
    let side = sin(floor((i + 130) / 9) * 4) + sin(i * 0.18);
    for (let j = 2; j < d - 3; j++) {
      let q =
        side +
        0.46 * cos(j * 0.32 + i * 0.075) +
        0.65 -
        (j / d) * 1.9 -
        (i / w) * 0.72;
      b(x + i, l + j, 1, 1, p[max(0, min(4, round(q + 1.75)))]);
    }
    for (let j = 0; j < l - u; j++) {
      let t =
        j < 3
          ? 8
          : j < 6
            ? 6
            : j > l - u - 7
              ? 6
              : j > l - u - 12
                ? 7
                : sin(i * 0.06 + j * 0.1) + cos(j * 0.16 - i * 0.1) > 0.8
                  ? 8
                  : 7;
      b(x + i, u + j, 1, 1, p[t]);
    }
    b(x + i, l - 4, 1, 6 + R(5), p[5]);
    b(x + i, l - 6, 1, 5 + R(4), p[6]);
    if (i % 8 === 0 && d > 16) {
      let t = 5 + R(17);
      b(x + i, l + 2, 2, t, p[5]);
      for (let j = 0; j < t; j += 5) b(x + i - 1, l + j, 3, 3, p[6]);
    }
  }
  for (let i = 0; i < w * h * 0.06; i++) {
    let a = R(w * 2) - w,
      j = y + round((rnd() - 0.5) * h * 1.72 * edge(a));
    b(x + a, j, R(4) + 1, 1, p[6 + R(4)]);
    if (i % 10 == 0) {
      b(x + a, j - 2, 1, 3, p[5]);
      b(x + a - 1, j - 2, 3, 1, pick(["#fff4ac", "#ff9471", "#fff"]));
    }
  }
}
function bridge(x, y, u, v) {
  let n = round((u - x) / 4),
    prev;
  for (let j = 0; j <= n; j++) {
    let t = j / n,
      a = x + (u - x) * t,
      d = y + (v - y) * t + 13 * sin(Math.PI * t);
    if (j % 4 === 0) {
      if (prev)
        for (let m of [-1, 1])
          line(prev[0], prev[1] + m * 5 - 7, a, d + m * 5 - 7, "#54283d", 2);
      prev = [a, d];
      b(a - 1, d - 15, 3, 22, "#482638");
      b(a, d - 14, 1, 20, "#e79546");
    }
    b(a - 2, d - 5, 5, 14, "#412037");
    b(a - 2, d - 5, 4, 11, "#bb6941");
    b(a - 2, d - 5, 2, 11, "#f5b767");
  }
}
function mill(x, y, z, spin) {
  icon(x, y, z, () => {
    if (!spin) {
      el(4, 0, 20, 5, "#38365250");
      for (let j = 0; j <= 30; j++) {
        let w = 11 - floor(j * 0.14);
        b(-w, -j, 2 * w + 1, 1, "#623333");
        b(1 - w, -j, 2 * w - 2, 1, "#ffd9a0");
        b(w - 5, -j, 4, 1, "#d48b58");
      }
      for (let j = 15; j >= 0; j--) {
        let w = 13 - floor(j * 0.88);
        b(-w, -27 - j, 2*w+1, 2, "#702333");
        b(1-w,-27-j,2*w-1,1,j%4===0?"#a82f34":"#ec5022");
        b(1-w,-27-j,3,1,"#ffbc5c");
      }
      b(-3, -9, 7, 9, ink);
      b(-2, -8, 4, 8, "#94402a");
    } else {
      for (let j = 0; j < 4; j++) {
        let a = clock * 0.62 + j * Math.PI * 0.5;
        for (let k = 0; k < 23; k++) {
          let u = cos(a) * k,
            v = sin(a) * k - 25;
          line(
            u,
            v,
            u - sin(a) * (k > 8 ? 6 : 1),
            v + cos(a) * (k > 8 ? 6 : 1),
            "#643438",
            2,
          );
          if (k > 9 && k < 22)
            line(
              u - sin(a),
              v + cos(a),
              u - sin(a) * 5,
              v + cos(a) * 5,
              k % 6 ? "#fff1c6" : "#ce8b5b",
              2,
            );
        }
      }
      el(0, -25, 3, 3, ink);
      el(0, -25, 2, 2, gold);
    }
  });
}
function citadel(x, y, z, bi) {
  icon(x, y, z, () => {
    el(3, 0, 33, 6, "#23113760");
    for (let [a, h] of [
      [-17, 27],
      [17, 27],
      [0, 40],
    ]) {
      let p =
        bi === 1
          ? ["#353564", "#5691bf", "#a9dcf4", "#efffff", "#43dafc"]
          : ["#291939", "#502959", "#984574", "#ff8274", "#ffd462"];
      b(a - 9, -h, 19, h, p[0]);
      b(a - 8, -h, 16, h - 2, p[1]);
      b(a - 8, -h, 7, h - 2, p[2]);
      b(a - 7, -h, 2, h - 4, p[3]);
      for (let i = 0; i < 22; i++) {
        let w = 11 - floor(i / 2);
        b(a - w, -h - i, w * 2 + 1, 2, p[0]);
        b(a - w, -h - i, w, 1, p[2]);
        b(a - w, -h - i, 2, 1, p[3]);
      }
      b(a - 11, -h + 1, 23, 2, p[0]);
      b(a - 2, -h + 6, 5, 9, p[0]);
      b(a - 1, -h + 7, 2, 6, p[4]);
      b(a, -h - 27, 1, 8, p[0]);
      b(a, -h - 27, 9, 5, p[3]);
    }
    b(-6, -12, 13, 12, ink);
    el(0, -12, 6, 5, ink);
    b(-3, -12, 7, 12, "#ffb12d");
  });
}
function sky() {
  let grad = c.createLinearGradient(0, 0, 0, 405);
  for (let [i, k] of [
    [0, "#2477c9"],
    [0.43, "#6ad8fc"],
    [0.72, "#ffedbd"],
    [1, "#feae9b"],
  ])
    grad.addColorStop(i, k);
  c.fillStyle = grad;
  c.fillRect(0, 0, 720, 405);
  el(249, 85, 32, 32, "#fff3b337");
  el(249, 85, 25, 25, "#ffefb75c");
  el(249, 85, 20, 20, "#fff7cd");
  for (let j = 0; j < 23; j++) {
    let x = ((j * 143 + globalTime * (3 + (j % 3))) % 920) - 100,
      y = 56 + ((j * 87) % 285);
    for (let i = 0; i < 6; i++) {
      let w = 10 + floor(7 * (1 + sin(i * j + 10))),
        u = x + i * 14;
      el(u, y - w * 0.4, w + 4, round(w * 0.56), "#d6edffd9");
      el(u, y - w * 0.6, w, round(w * 0.6), "#fffde8da");
    }
    b(x - 6, y + 5, 80, 2, "#fcffff99");
  }
  for (let j = 0; j < 12; j++) {
    let x = 44 + j * 63 + sin(j) * 19,
      y = 305 + sin(j * 13) * 26;
    el(x, y + 55, 61, 48, "#fffdd966");
  }
  for (let j = 0; j < 13; j++) {
    let x = ((370 + j * 71 + globalTime * 11) % 760) - 20,
      y = 63 + (j % 5) * 7 + sin(globalTime + j) * 4;
    for (let d of [-1, 1])
      line(x, y, x + d * 4, y - 2 + sin(globalTime * 5 + j) * 2, "#33507b");
  }
}
function waterfall(x, y, n) {
  for (let i = 0; i < 17; i++) {
    let h = n + sin(i + clock * 3) * 4;
    b(x + i, y, 1, h, ["#257cdc", "#5ae1ff", "#d9ffee", "#46cffa"][i % 4]);
    for (let j = 0; j < 3; j++)
      b(
        x + i,
        y + ((clock * 64 + j * 22 + i * 7) % (h - 9)),
        1,
        6,
        "#edffffcc",
      );
  }
  el(x + 8, y, 10, 3, "#90f7ff");
  b(x, y, 17, 1, "#fff");
  for (let i = 0; i < 8; i++)
    el(x + sin(i * 3) * 16 + 8, y + n + sin(clock + i) * 4, 10, 5, "#e1ffff99");
}
function lock(x, y) {
  box(x - 5, y - 7, 11, 10, ink);
  box(x - 3, y - 6, 7, 6, "#eefcff");
  b(x - 1, y - 4, 3, 5, ink);
  rect(x - 6, y - 1, 13, 9, "#afc7df");
  b(x - 1, y + 1, 3, 4, ink);
}
const paints = {
  "#": ink,
  w: cream,
  g: gold,
  d: "#564267",
  s: "#a6b7cf",
  l: "#eaf3ff",
  r: "#fb433c",
  o: "#f98734",
  a: "#90533b",
  b: "#643942",
  m: "#2784ed",
  u: "#7738cd",
  v: "#eb8cfc",
  t: "#6cfad2",
  p: "#ffb780",
  h: "#984540",
  e: "#8bd741",
  f: "#338956",
};
const gems = [
  ".....####...../.....#ww#...../.....#fs#...../.....#ll#...../....#llll#..../...#lttttl#.../..#ltteeeef#../.#lteeeeffff#./.#lte#ee#eff#./.#etfeeeefff#./..#ee###fff#../...########...",
  ".......##...../......#ls#..../.....#lsd#..../....#dsd#...../...#ggdd#...../..#gdd##....../.#dsd#......../#lddg#......../.#dga#......../.#aa#........./..##..........",
  "...########.../.##tttwwttt##./#wt########tt#/.##ttttttt##../...#mtwwt#..../..#tt##mmt#.../...#tttttt#..../....#mmm#...../.....#tt#...../......#mt#..../.......##.....",
  ".......#....../......#r#...../..#..#ro#...../.#r##rog#..#../.#roooggo##r#./#ooggwggoror#./#rogwwgggoor#./#rogwwwwggo#../.#rogwwgoo#.../..#rrooor#..../...######.....",
  "......##....../.....#vw#...../....#vwwv#..../...#vwwvvu#.../..#vwwvvuuu#../.#vwwvvuuuud#./#vvvvvvvvvuvv#/.#uuvvvuuuud#./..#uuvvuudd#../...#uuvudd#.../....#uudd#..../.....#dd#...../......##......",
  "..........#.../.......###r#../.....##ooor#../...##oggoor#../..#rgwgggor#../.#rgggogoorr#./.#ddroooooor#./#sdsdrorrrr#../#lsdddr###..../#sddddd#....../.#dddd#......./..####........",
];
function extraWeapon(i, x, y) {
  sprite(gems[i - 4], x - 7, y - 6, paints);
}
function modIcon(i, x, y, z = 1) {
  icon(x, y, z, () => {
    if (i === 1) {
      weapon(0, 0, 1);
      extraWeapon(7, 0, -6);
      return;
    }
    if (i === 2) {
      for (let [r, k] of [
        [13, ink],
        [12, "#41e3f7"],
        [10, "#178fd6"],
        [7, "#26687e"],
        [6, "#9dd844"],
      ])
        el(0, 0, r, round(r * 0.65), k);
      for (let j = -2; j < 10; j += 3) {
        b(-4, j, 9, 3, ink);
        b(-3, j, 7, 2, "#dc8d48");
      }
      return;
    }
    if (i === 3) {
      weapon(1, 0, 0);
      return;
    }
    if (i === 0 || i === 4) {
      if (i === 4)
        sprite(
          "..#.#............/.##a#............/#paab#.........../#aaaab#######..../.#w#bbbaaabaa##../..#bbbbbooaabb##./...#apaabaaabb.#./...#abbbbbbba#.#./..#ab#.....#ab#../..###.......###..",
          -9,
          0,
          paints,
        );
      sprite(
        ".....#rr#...../....#rrr#...../....#####...../...#llsssd#.../...#lssssd#.../..#ssssssdd#../..#p#pp#ph#.../.#d#pppph#d#../#ss#mgggm#ss#./#sd#mmgmm#dd#./.###aagaa###../...#dd#dd#..../...###.###....",
        -6,
        i === 4 ? -11 : -7,
        paints,
      );
      return;
    }
    if (i === 5) {
      sprite(
        ".......#####......./......#######....../.....#ppppppp#...../.....#p##p##p#...../.....#ppppppp#...../...##hpphhhpph##.../..#ppppppppppppp#../.#pphppppppppphpp#./#pp#ppppppppppp#pp#/#ph#ppppphppppp#hp#/.##hphhhhhhhhhph##./...#ddgggggggdd#.../...#pp#ddddd#pp#.../..#pph#######hpp#../..####.......####..",
        -9,
        -8,
        paints,
      );
      return;
    }
    if (i === 6) {
      sprite(
        "........#####....../.......#eeeff#...../......#eefefff#..../#######eefffff#..../#ssssssddfffd#...../#######ffffff####../...#eeeeeeffffff#../..#eeeeeffffffff#../.#################./.#dsd#dsd#dsd#dsd#./..###############..",
        -10,
        -6,
        paints,
      );
      return;
    }
    let h = round(sin(clock * 6) * 2);
    for (let j of [-1, 1]) {
      for (let k = 0; k < 10; k++) {
        b(j * (k + 2), -7 + h + k * 0.45, 2, 8 - (k % 3), ink);
        b(j * (k + 2), -6 + h + k * 0.45, 1, 5 - (k % 3), "#e64338");
      }
    }
    sprite(
      "..#....#..../..#g..#g#.../.#rr##rr#.../#roogorrr#../#rw#r#wrh#../#rrrrrrhh#../#hr#rr#rh#../.##wwww##.../...#orgor#.../...#roggrh##./...#rogrrrr#/.##hrrhh###./.###.###....",
      -6,
      -7,
      paints,
    );
  });
}
function baseArt() {
  if (own(2)) {
    for (let [r, k] of [
      [62, "#613a35"],
      [60, "#38c9dd"],
      [57, "#149cc5"],
      [50, "#257cae"],
      [45, "#205968"],
      [43, "#7da747"],
    ])
      el(610, 237, r, round(r * 0.55), k);
    for (let j = 0; j < 18; j++) {
      let a = clock * 0.22 + j * 2.4;
      b(608 + 52 * cos(a), 237 + 29 * sin(a), 5, 1, "#a1fafa");
    }
    for (let x = 543; x <= 586; x += 5) {
      b(x, 229, 5, 24, ink);
      b(x, 230, 4, 21, "#bc6937");
      b(x, 231, 2, 19, "#e49e51");
    }
    for (let y of [229, 250]) line(544, y, 589, y, "#6d3528", 2);
  }
  el(624, 241, 45, 12, "#17143961");
  icon(610, 238, 1.18, () => {
    c.translate(-455, -180);
    castle();
  });
  if (keep > 1) {
    for (let j of [-1, 1]) {
      let x = 610 + j * 40;
      masonry(x - 6, 195, 13, 43);
      b(x - 5, 200, 11, 3, gold);
      b(x - 1, 212, 3, 8, ink);
      if (keep >= 3)
        for (let a = 0; a < 21; a++) {
          let w = 10 - floor(a / 2);
          b(x - w, 195 - a, w * 2 + 1, 2, ink);
          b(x - w + 1, 195 - a, w, 1, "#398cff");
          b(x + 1, 195 - a, w - 1, 1, "#2548a2");
        }
      if (keep >= 4) {
        b(x - 2, 171, 5, 5, gold);
        b(x - 4, 226, 9, 3, gold);
      }
    }
    if (keep >= 5 && profile.hat === 1)
      sprite(
        "#....#....#/#g#.#g#.#g#/#ggggggggg#/#ogggrogggo#/###########",
        599,
        122 + sin(clock * 3),
        paints,
        2,
      );
  }
  if (own(0)) for (let y of [221, 259]) modIcon(0, 563, y, 1.6);
  if (own(1)) modIcon(1, 612, 211, 1.1);
  if (own(3)) for (let x of [572, 650]) modIcon(3, x, 196, 1.45);
  for (let i = 4; i < 8; i++)
    if (own(i)) {
      let [x, y, z] = ally(i);
      modIcon(i, x, y, z);
    }
}
function ally(i) {
  return [
    [545 - 49 * (1 + sin(clock * 2.24)), 278 + sin(clock * 11) * 2, 1.55],
    [523, 201 + sin(clock * 3), 2.8],
    [656, 277, 2.3],
    [518 + 22 * cos(clock), 109 + sin(clock * 2) * 9, 2.65],
  ][i - 4];
}
function bossArt(x, y, rage) {
  const stage = 1 + ((Math.ceil(game.n / 5) - 1) % 12);
  let id = floor((stage - 1) / 4),
    q = (stage - 1) % 4,
    skin = [
      "#8abd36",
      "#4ed88c",
      "#f27734",
      "#cf6c2b",
      "#82deff",
      "#579cff",
      "#98f4f9",
      "#4989dd",
      "#fb658a",
      "#c665ff",
      "#ff4937",
      "#bc75ff",
    ][stage - 1],
    dark = ["#543526", "#293762", "#3b194c"][id],
    glow = rage ? "#ff4028" : id === 1 ? "#47fbff" : gold;
  if (game.n > 60) {
    skin = [
      "#8779da",
      "#5c6bb5",
      "#fb8c47",
      "#68deda",
      "#ec5142",
      "#fa732b",
      "#a65ff5",
      "#d351ac",
    ][Math.ceil(game.n / 5) - 13];
    dark = "#2a1946";
  }
  if (game.n === 50) {
    for (let j = -4; j <= 4; j++) {
      let a = j * 0.37 + sin(clock * 2 + j) * 0.069;
      for (let t = 0; t <= 49; t++) {
        const w = round(1 + 5 * sin(t * 0.063)),
          u = sin(a) * t,
          v = -cos(a) * t - 12;
        el(u, v, w + 1, w + 1, ink);
        el(u, v, w, w, t > 35 ? cream : "#fc773d");
        b(u - w * 0.6, v - 1, 2, 2, t > 35 ? "#fff" : "#ffbc40");
      }
    }
    skin = "#ffe7ac";
    dark = "#a22e3f";
  }
  el(x + 3, y, 35, 7, "#170e3477");
  icon(x, y, 1.75 + q * 0.14, () => {
    let h = -22 + round(sin(clock * 3));
    for (let j of [-1, 1]) {
      if (id === 2 || q === 3)
        for (let k = 0; k < 16; k++) {
          let v = h - 11 - k * 0.3 + sin(clock * 5) * 3;
          b(j * (k + 8), v, 2, 21 - (k % 5), ink);
          b(j * (k + 8), v + 2, 1, 16 - (k % 5), dark);
          b(j * (k + 8), v + 3, 1, 7 - (k % 5), skin);
        }
      rect(j * 6 - 4, -8, 9, 8, dark);
      b(j * 6 - 2, -3, 6, 2, skin);
      let a = 14 * j;
      el(a, h + 9, 6, 7, ink);
      el(a, h + 9, 5, 6, dark);
      el(a - 1, h + 7, 4, 4, skin);
      for (let k = 0; k < 3; k++) {
        b(a - 3 + k * 3, h + 8, 2, 5, ink);
        b(a - 3 + k * 3, h + 9, 1, 3, glow);
      }
    }
    rect(-11, h + 4, 23, 15, dark);
    b(-9, h + 10, 19, 3, skin);
    el(0, h + 11, 4, 4, ink);
    el(0, h + 11, 3, 3, glow);
    b(-1, h + 9, 2, 2, cream);
    rect(-13, h - 10, 27, 19, skin);
    b(-11, h + 2, 23, 5, dark);
    for (let j of [-1, 1]) {
      for (let k = 0; k < 10; k++) {
        let a = j * (10 + round(sin(k * 0.29) * 5)),
          v = h - 6 - k;
        b(a - 2, v, 5, 4, ink);
        b(a - 1, v, 3, 2, glow);
        b(a, v, 1, 1, cream);
      }
      line(j * 2 - 1, h - 4, j * 8 - 1, h - 6, ink, 3);
      b(j * 5 - 2, h - 2, 5, 3, ink);
      b(j * 5, h - 2, 2, 2, glow);
      b(j * 7 - 1, h + 1, 3, 5, ink);
      b(j * 7, h + 1, 1, 4, cream);
    }
    b(-4, h + 3, 9, 3, ink);
    for (let i = -3; i <= 3; i += 2) b(i, h + 3, 1, 2, cream);
    if (q % 2 === 1)
      sprite(
        "#....#....#/#g#.#g#.#g#/#ggggggggg#/#ogggrogggo#/###########",
        -5,
        h - 14,
        paints,
      );
    else {
      el(0, h - 8, 4, 4, ink);
      el(0, h - 8, 3, 3, glow);
    }
    if (q === 0) {
      for (let j of [-1, 1]) {
        b(j * 11, h - 12, 3, 9, ink);
        b(j * 11 + 1, h - 12, 1, 7, cream);
      }
    }
    if (q === 2) {
      for (let j of [-1, 1])
        for (let k = 0; k < 4; k++) {
          let u = j * (8 + k * 2),
            v = h - 9 + k * 3;
          b(u - 2, v, 4, 8, dark);
          b(u - 1, v, 2, 6, glow);
        }
    }
    if (q === 3) {
      for (let j of [-1, 1]) {
        rect(j * 16 - 4, h + 3, 9, 9, dark);
        el(j * 16, h + 7, 3, 3, glow);
        el(j * 16, h + 7, 1, 2, cream);
      }
    }
    if (game.n === 50) {
      for (let j of [-1, 1]) {
        for (let k = 0; k < 14; k++) {
          const w = round(k * 0.36);
          b(j * 9 - w, h - 21 + k, 2 * w + 1, 1, ink);
          if (k > 3) b(j * 9 - w + 1, h - 21 + k, 2 * w - 1, 1, "#ff9651");
        }
        line(j * 11, h - 2, j * 8, h + 2, dark, 2);
      }
    }
    if (game.n > 60) {
      for (let j of [-1, 1]) {
        for (let m = 0; m < 9; m++) {
          let x = j * (14 + round(3 * sin(m * 0.41))),
            y = h - 8 - m;
          b(x - 2, y, 5, 3, ink);
          b(x - 1, y, 3, 2, glow);
          b(x - 1, y, 1, 1, cream);
        }
      }
      sprite(
        "..#..#..#../.#g##g##g#./.#gwgvgwg#./.#########.",
        -5,
        h - 16,
        paints,
      );
    }
    if (id === 1)
      for (let i = -6; i <= 6; i += 3)
        b(i, h + 7, 2, 3 + ((i + 6) % 4), "#baffff");
    if (id === 2)
      for (let j of [-1, 1]) line(j * 8, h + 3, j * 13, h + 7, cream, 2);
  });
}
function enemyArt(e) {
  let { x, y, i } = e;
  x = round(x);
  y = round(y);
  if (i === 6) return bossArt(x, y, e.rage);
  let step = sin(clock * 11 + e.s * 0.14);
  el(x + 5, y, 12, 4, "#26173755");
  icon(x, y, i > 6 ? 1.44 : 1.34, () => {
    if (e.fear > 0) c.scale(-1, 1);
    let a = i < 7 ? i : [2, 0, 3, 4, 5, 1][i - 7];
    monster(a, 0, 0, clock * 11 + e.s * 0.14);
    if (i === 7) {
      rect(-6, -20, 13, 6, "#3ca963");
      b(-1, -20, 3, 6, cream);
      b(-3, -18, 7, 2, cream);
      b(6, -14, 2, 12, gold);
    }
    if (i === 8) {
      b(-7, -20, 15, 6, "#274e92");
      b(-5, -19, 10, 3, "#a8ffff");
      b(4, -10, 7, 9, "#588ab4");
      b(5, -9, 5, 4, "#bcfaff");
    }
    if (i === 9) {
      extraWeapon(7, -6, -17);
      b(6, -13, 4, 8, "#ff5118");
    }
    if (i === 10) {
      el(0, -14 - step * 2, 6, 5, "#692c88");
      b(-3, -15 - step * 2, 7, 2, "#f8aaff");
    }
    if (i === 11) {
      for (let j of [-1, 1]) line(j * 5, -15, j * 7, -22, "#79f9ff", 2);
      b(-4, -12, 9, 2, "#6cffff");
    }
    if (i === 12) {
      el(0, -10, 7, 4, "#ee5087");
      b(-4, -12, 8, 1, cream);
      b(-2, -9, 5, 3, ink);
    }
  });
}
function lighting() {
  let surface = Object.assign(layer(), { width: 1200, height: 675 }),
    gl = surface.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return null;
  let program = gl.createProgram();
  function attach(kind, src) {
    let s = gl.createShader(kind);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  attach(
    gl.VERTEX_SHADER,
    "attribute vec2 a;varying vec2 uv;void main(){uv=vec2(.5+.5*a.x,.5-.5*a.y);gl_Position=vec4(a,0.,1.);}",
  );
  attach(
    gl.FRAGMENT_SHADER,
    `precision mediump float;uniform sampler2D img;uniform float time;varying vec2 uv;
 void main(){vec3 base=texture2D(img,uv).rgb;float light=.5+.5*sin(18.*uv.x+9.*uv.y+time*.48+sin(uv.x*7.+time*.21));
 float shade=smoothstep(.26,.72,length(uv-.5));
 gl_FragColor=vec4(base*(1.01+.086*light-.21*shade)+vec3(.03,.021,.006)*pow(light,6.),1.);}`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  let v = gl.getAttribLocation(program, "a");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(v);
  gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (let name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
  for (let name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, name, gl.NEAREST);
  let t = gl.getUniformLocation(program, "time"),
    cached = 0;
  return () => {
    if (gl.isContextLost()) return map;
    if (
      cached !== game.n ||
      surface.width !== map.width ||
      surface.height !== map.height
    ) {
      surface.width = map.width;
      surface.height = map.height;
      gl.viewport(0, 0, map.width, map.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
      cached = game.n;
    }
    gl.uniform1f(t, clock);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return surface;
  };
}
let illuminate;
function splitRail(x,y,count) {
  b(x,y-11,13*(count-1),10,"#472535");
  b(x,y-7,13*(count-1),3,"#856333");
  for(let dy of [-10,-4]){
    b(x,y+dy,13*(count-1),3,"#b86437");
    b(x,y+dy,13*(count-1),1,"#ffca73");
  }
  for(let j=0;j<count;j++){
    const u=x+j*13;
    b(u-2,y-14,6,16,ink); b(u-1,y-13,4,14,"#954a29");
    b(u-1,y-13,2,13,"#db8e40");b(u-1,y-13,4,2,"#ffe799");
    b(u,y-9,2,2,ink); b(u+2,y,4,2,"#50673b");
  }
}
function villageArt(kind,zone,variant) {
  const edge="#3b2131", wood="#86412d",beam="#c2723e", straw="#ffdd86";
  const tiles=[
    ["#882c32","#dd4331","#ff9042"],["#3f2a40","#536995","#90b4d2"],
    ["#24517d","#4b98c4","#e7fcff"],["#803b34","#c75c32","#ffb65c"],
    ["#802651","#c63f70","#ff92b0"],["#203647","#197777","#4bd9b9"],
    ["#382657","#6647a5","#c396fb"],["#752738","#d34c33","#ffab4a"],
    ["#451832","#852435","#ff673d"],["#30255b","#734ab1","#e693ee"]
  ][zone];
  const [deep,main,light]=kind==="house"&&variant%3===1 ?
   ["#302e49","#4f6684","#86c1c4"]:kind==="house"&&variant%3===2?
   ["#732f28","#c56729","#ffbf51"]:tiles;
  const block=(x,y,w,h,top,face)=>{
    b(x-1,y-1,w+2,h+2,edge); b(x,y,w,h,face); b(x,y,w,2,top);
  };
  const stones=(x,y)=>{
    for(let i=0;i<4;i++){
      const u=x+(i%2?3:-2),v=y+i*3;
      b(u-3,v,7,3,"#674334");b(u-3,v,6,2,"#dbb477");
      b(u-2,v,4,1,"#ffdd9a");
    }
  };
  if(kind==="fence") {splitRail(-25,0,5);return}
  if(kind==="habitat"){habitat(0,0,1,zone);return}
  if(kind==="mill"){
    stones(-1,1);mill(0,0,1,false);
    block(-6,-14,11,3,cream,wood);
    for(let x of [-7,6]) block(x,-20,2,6,gold,wood);
    return;
  }
  if(kind==="house"){
    // Lit timber cottage with a tiled eave and a small flower box.
    el(3,3,28,8,"#3d292d46"); stones(-4,3);
    block(-21,-20,42,21,"#ffe6ae","#edb46e");
    b(10,-17,10,16,"#ad5c3a");b(-20,-14,2,12,"#fff4b7");
    for(let x of [-19,7,18])block(x,-17,2,18,straw,wood);
    for(let i=0;i<8;i++)block(-20+5*i,-1,4,3,"#b8b2a1","#78616a");
    block(-10,-13,11,15,wood,"#48243a");b(-9,-12,9,13,beam);
    for(let j=-8;j<0;j+=3)b(j,-11,1,12,wood);
    b(-4,-6,2,2,gold);block(-12,-16,15,3,straw,wood);
    for(let x of [-17,10]){
      block(x,-12,6,7,"#ffdb5c","#ffac32");
      b(x+1,-11,4,3,"#fff893");b(x+2,-12,1,7,wood);b(x,-9,6,1,wood);
      b(x-1,-4,9,2,wood);b(x,-5,7,2,"#599237");
      for(let j=0;j<3;j++)b(x+3*j,-6-j%2,2,2,j===1?cream:"#ff4667");
    }
    block(10,-38,6,18,"#ffe1ac","#ab5133");block(8,-39,10,4,"#ffb85b",wood);
    b(11,-32,5,2,"#de7e49");
    for(let j=15;j>=0;j--){
      const w=25-floor(j*.76);
      b(-w-1,-17-j,2*w+3,2,edge);b(-w,-17-j,2*w+1,1,j%4===0?deep:j%4===1?light:main);
      b(-w,-17-j,3,1,light);
      for(let i=-16+(floor(j/4)%2)*4;i<16;i+=8)
        if(abs(i)<w-3&&j%4)b(i,-17-j,1,1,deep);
      b(w-4,-17-j,5,1,deep);
    }
    block(-15,-35,30,3,light,main);
    for(let j=0;j<10;j++)b(-13+j,-19-j,19-j*2,2,edge);
    for(let j=0;j<7;j++)b(-10+j,-19-j,13-j*2,1,straw);
    block(-6,-23,4,4,cream,"#f79d27");
    b(-23,-14,3,10,wood);b(-24,-11,5,5,"#ff7937");b(-23,-10,3,3,"#fff499");
    return;
  }
  if(kind==="farm"){
    // Cut furrows, ripe grain and a scarecrow with a bright neckerchief.
    el(1,-2,27,10,"#6e5635");
    for(let j=0;j<3;j++){
      const y=-13+j*8;
      b(-24,y,48,7,"#723b2a");b(-24,y,48,2,"#b46932");
      for(let x=-22;x<23;x+=4){
        const h=7+(x*x+3*j)%5;
        b(x,y-h+5,2,h,"#ab6a27");b(x,y-h+5,1,h,"#ffe366");
        b(x+1,y-h+3,2,5,"#ffb321");b(x-1,y-h+4,2,3,"#fff68b");
        b(x-2,y,2,3,"#93a333");
      }
    }
    b(9,-21,3,23,edge);b(1,-15,21,3,wood);block(6,-23,9,8,straw,"#e99645");
    b(7,-20,2,2,ink);b(12,-20,2,2,ink);block(3,-24,15,2,gold,beam);
    b(7,-28,7,4,straw);b(6,-15,11,3,"#e53636");b(15,-13,6,3,"#bd2540");
    return;
  }
  if(kind==="well"){
    el(0,-2,14,7,edge);
    for(let i=0;i<5;i++)block(-12+i*5,-8,4,8,"#ddceae","#897987");
    el(0,-8,14,6,edge);el(0,-9,13,5,"#e3cab1");el(0,-9,10,3,"#275372");
    b(-6,-9,8,1,"#8effff");
    for(let x of [-12,9])block(x,-23,3,16,straw,wood);
    b(-10,-18,20,3,beam);b(0,-17,1,8,cream);
    for(let j=7;j>=0;j--){
      b(-16+j,-22-j,33-2*j,2,edge);b(-15+j,-22-j,30-j*2,1,j%3?main:light);
    }
    block(-7,-32,14,2,light,deep);block(12,-6,7,8,straw,wood);
    return;
  }
  if(kind==="obelisk"){
    for(let j=0;j<3;j++)block(-18+j*4,-3-5*j,36-8*j,5,"#ccc9b8","#626373");
    block(-8,-33,16,20,"#c0c6b5","#656274");
    b(-7,-31,3,16,"#928d91");b(4,-31,3,16,"#463e55");
    block(-11,-37,22,5,"#dbd5b9","#7e967a");
    for(let j=-5;j<=5;j++){
      const w=5-abs(j);
      b(-w-1,-24+j,w*2+3,1,ink);b(-w,-24+j,w*2+1,1,"#24dbec");
      b(-w,-24+j,w+1,1,"#c8ffff");
    }
    for(let i=0;i<5;i++)b(i*4-12,-36,3,4+(i*3)%10,"#709038");
    b(-18,-5,7,5,"#687f3b");b(-16,-9,4,4,"#abdb40");
  }
}
function lakeDock(x,y) {
  icon(x,y,1,()=>{
    // A small fishing dock with a tethered buoy on the east shore.
    el(46,8,24,7,"#0a264e60");
    b(22,-6,43,16,"#472135");
    for(let i=0;i<7;i++){
      const u=23+i*6;
      b(u,-5+i%2,5,14,woodColor(i));
      b(u,-5+i%2,2,13,"#ffcf76");
      b(u+2,1+i%3,1,5,"#a34e32");
    }
    function woodColor(i){return i%2?"#db8651":"#edac68"}
    for(let u of [22,56])for(let v of [-10,4]){
      b(u,v,6,9,ink);b(u+1,v,4,8,"#995434");b(u+1,v,4,3,"#ffe7a1");
    }
    b(15,9,1,7,ink);b(13,10,5,3,"#f95230");b(13,13,5,2,"#faffff");
    for(let [u,v] of [[-18,24],[-14,-15],[14,-21]]){
      el(u,v,7,4,"#095e74");el(u,v-1,6,4,"#69a744");b(u-4,v-4,6,2,"#b7df50");
      b(u-2,v-5,4,3,"#ff7ea1");b(u-1,v-7,3,3,cream);
    }
  });
}
function duck(x,y){
  el(x,y+1,9,2,"#2b5072");el(x,y-1,7,4,ink);el(x,y-2,6,3,"#ffe29a");
  b(x-6,y-5,5,4,cream);b(x-3,y-3,6,3,"#fffde1");
  el(x+4,y-6,4,4,ink);el(x+4,y-6,3,3,"#ffdd45");
  b(x+5,y-7,2,2,ink);b(x+7,y-5,4,2,"#ff7925");
}
function flagstoneCourt(){
  const [u,v]=plane(1750,560);
  icon(u*map.width/1920,v*map.height/1080,1,()=>{
    el(5,9,89,29,"#18192c38");
    for(const [w,h,col] of [[87,29,"#4c3738"],[86,27,"#ba9663"],[82,24,"#876155"],[80,22,"#cc9f66"]])
      el(0,4,w,h,col);
    for(let j=0;j<5;j++)for(let i=-5;i<5;i++){
      const a=i*15+(j%2)*7,d=j*8-14;
      if(((a+7)/72)**2+((d-1)/22)**2>1)continue;
      b(a,d,14,7,(i+j)%3?"#c59b7b":"#af876e");b(a,d,13,1,"#e8c68b");
    }
    for(const side of [-1,1]){
      const x=side*70;
      b(x-2,-63,4,66,"#432139");b(x-1,-61,1,60,"#ffd975");
      el(x,-65,4,4,ink);el(x,-66,3,3,"#ffbc35");b(x-1,-68,2,2,cream);
      for(let j=0;j<22;j++){
        const d=-59+round(sin(j*.24)*2);
        b(x+side*j,d,2,21-floor(j*.42),ink);
        if(j>2)b(x+side*j,d+1,2,17-floor(j*.42),j%9<3?"#8e2341":"#ea4651");
        b(x+side*j,d+2,2,2,"#ffd261");
      }
    }
  });
}
function landmarks(dynamic) {
  if(dynamic) {
    for(const [x,y,z] of sceneryPlan.wing)mill(x,y,z,true);
    for(const [x,y] of sceneryPlan.water){
      duck(x-7+sin(clock*.65)*8,y+7+sin(clock*2)*2);
      for(let j=0;j<14;j++)
        b(x+sin(7*j)*25,y+sin(9*j)*18,5+sin(clock*2+j)*4,1,"#cbfcffbb");
    }
    for(const [x,y] of sceneryPlan.smoke)
      for(let j=0;j<3;j++){
        const f=(clock*.41+j/3)%1;
        el(x+f*10+sin(clock*3+j)*2,y-f*19,round(2+f*3),round(2+f),f<.64?"#fff0d4ac":"#ffffed59");
      }
    for(const [x,y] of sceneryPlan.beacons)glow(x,y,15,"#16efff",.37+.22*sin(clock*3));
    return;
  }
  for(const [x,y] of sceneryPlan.water)lakeDock(x,y);
  flagstoneCourt();
  let variant=0;
  for(const {x,y,kind,scale} of sceneryPlan.details.sort((a,b)=>a.y-b.y)){
    el(x+4,y+1,kind==="house"?27:18,5,"#2b223942");
    if(kind==="house"||kind==="mill"){
      el(x,y+3,26,6,"#b1804d62");
      for(let j=0;j<16;j++) {
        const a=j*6.28/16;
        b(x+cos(a)*25,y+sin(a)*6+3,2+(j%3),2,j%2?"#fbe190":"#5c7935");
      }
    }
    icon(x,y,scale,()=>villageArt(kind,region,kind==="house"?variant++:0));
  }
}

// Automatic skills charge through successful shots.
const jokes = {
  start: [
    "Если что, я тут за главного. И за голодного.",
    "Слева враги. Справа я. Где обед?",
    "Мой замок, мои правила. Обувь снимайте!",
  ],
  build: [
    "А будка с подогревом в смете есть?",
    "Ставь тут! Я это место уже пометил.",
    "Годится. Теперь можно и вздремнуть.",
  ],
  gas: [
    "Это был сквозняк. Я свидетель.",
    "Зря они встали по ветру!",
    "Фасоль окупилась!",
    "Открывайте окна! Даже в лесу!",
  ],
  boss: [
    "Кто пустил его без поводка?!",
    "Так, на него я лаю издалека.",
    "Большой какой. А сидеть умеешь?",
  ],
  shield: [
    "Домик! Я в домике!",
    "Лапки целы. Проверил все четыре.",
    "Ни царапины на моей миске!",
  ],
  hit: [
    "Эй! Там у меня печенье лежало!",
    "Кто стучит? Мы никого не ждём!",
    "С потолка штукатурка в суп летит!",
  ],
  clear: [
    "А теперь тихий час. Секунд пять.",
    "Победа пахнет сосисками!",
    "Всем по косточке. Мне две.",
  ],
  upgrade: ["Ну всё, теперь я сторожевой люкс!", "Ещё этаж? А лифт для лапок?"],
};
