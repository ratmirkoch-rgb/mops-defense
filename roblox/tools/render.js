const fs=require('fs');
const {chromium}=require('playwright');
(async()=>{
 const br=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
 const page=await br.newPage({viewport:{width:1280,height:720}});
 await page.setContent('<body style="margin:0"><canvas width=1280 height=720></canvas></body>');
 await page.evaluate(()=>{window.img={};window.c=document.querySelector('canvas').getContext('2d');c.imageSmoothingEnabled=false});
 let name,ops=[],layout=[];
 for(const line of fs.readFileSync(process.argv[2],'utf8').trim().split('\n')){
 const [k,...p]=line.split('\t');
 if(k==='ART'){
 const [key,w,h]=p;
 const dir=(key.startsWith('region')?'src/islands/':'src/scenery/')+key;
 const raw=require('node:zlib').zstdDecompressSync(Buffer.from(fs.readdirSync(dir).sort().map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join(''),'base64'));
 if(raw.length!==w*h*4)throw Error(key);
 await page.evaluate(([w,h,raw])=>{
 let bmp=document.createElement('canvas');bmp.width=w;bmp.height=h;img.background=bmp;
 bmp.getContext("2d").putImageData(new ImageData(Uint8ClampedArray.from(atob(raw),v=>v.charCodeAt(0)),+w,+h),0,0)
 },[w,h,raw.toString('base64')]);
 }else if(k==='PNG'){
 const [id,w,h,hex]=p;
 await page.evaluate(([id,w,h,raw])=>{
 let bmp=document.createElement('canvas');bmp.width=w;bmp.height=h;img[id]=bmp;
 bmp.getContext("2d").putImageData(new ImageData(Uint8ClampedArray.from(atob(raw),v=>v.charCodeAt(0)),+w,+h),0,0)
 },[id,w,h,Buffer.from(hex,'hex').toString('base64')])
 }else if(k==='SCREEN'){name=p[0];layout=p.slice(1).map(Number);ops=[]}
 else if(k==='N'){
 await page.evaluate(([ops,[w,h,ox,oy,s]])=>{
 c.canvas.width=w;c.canvas.height=h;c.imageSmoothingEnabled=false;c.setTransform(s,0,0,s,ox,oy);

 for(const [k,...p] of ops){
 if(k==='I'){
 const [id,...args]=p;const flip=Number(args[8]); c.save();if(flip){c.translate(0,Math.round(args[5])*2+Math.round(args[7]));c.scale(1,-1)}c.drawImage(img[id],...args.slice(0,8).map(Math.round));c.restore();continue;
 }
 const [x,y,w,h]=p.map(Number);
 if(k==='R'){
 c.fillStyle='#'+p[4];c.globalAlpha=1-p[5];c.fillRect(Math.round(x),Math.round(y),Math.round(x+w)-Math.round(x),Math.round(y+h)-Math.round(y));c.globalAlpha=1;
 }else if(k==='T'){
 let size=+p[5];c.textBaseline="middle";c.textAlign="center";c.lineJoin="round";c.strokeStyle="#21182F";c.fillStyle='#'+p[6];
 do{c.font='bold '+size+'px DejaVu Sans';size--}while(c.measureText(p[4]).width>w&&size>6);
 c.lineWidth=2.8;c.strokeText(p[4],x+w*.5,y+h*.5);c.fillText(p[4],x+w*.5,y+h*.5)
 }}
 },[ops,layout]);
 const png=await page.evaluate(()=>document.querySelector('canvas').toDataURL());
 fs.writeFileSync(require('path').join(process.argv[3]||'.',name+'.png'),Buffer.from(png.split(',')[1],'base64'))
 }else ops.push([k,...p]);
 }
 await br.close()
})();
