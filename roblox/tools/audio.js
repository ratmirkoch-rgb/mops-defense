// Export the campaign's WebAudio samples as 16-bit mono WAVs for Studio import.
const fs=require("node:fs");
const ac={sampleRate:44100,createBuffer:(c,n)=>{const a=new Float32Array(n);return {getChannelData:()=>a}}};
const {sounds,soundSample}=Function("ac","const {sin,min,max,abs,cos}=Math;"+fs.readFileSync("../pc/sound.js","utf8")+";return {sounds,soundSample}")(ac);
fs.mkdirSync("audio",{recursive:true});
for(const key of Object.keys(sounds)){
 const samples=soundSample(key).getChannelData(0);
 const b=Buffer.alloc(44+2*samples.length);
 b.write("RIFF");b.writeUInt32LE(b.length-8,4);b.write("WAVEfmt ",8);b.writeUInt32LE(16,16);
 b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(ac.sampleRate,24);
 b.writeUInt32LE(ac.sampleRate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);
 b.write("data",36);b.writeUInt32LE(b.length-44,40);
 samples.forEach((v,i)=>b.writeInt16LE(Math.round(v*30000),44+2*i));
 fs.writeFileSync("audio/"+key+".wav",b);
}
