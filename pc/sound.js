// Short synthetic samples are generated once per sound, then shared by all towers.
// Each row sets duration, start and end frequency, noise level and brightness.
const sounds = {
  twang: [0.14, 750, 117, 0.38, 0.62],
  boom: [0.34, 164, 38, 0.72, 0.14],
  chime: [0.24, 1020, 649, 0.1, 0.81],
  spark: [0.17, 871, 98, 0.24, 0.91],
  ember: [0.26, 268, 59, 0.88, 0.26],
  pulse: [0.2, 510, 185, 0.11, 0.3],
  splash: [0.2, 412, 79, 0.69, 0.34],
  impact: [0.105, 263, 68, 0.78, 0.58],
  shield: [0.15, 1250, 851, 0.41, 0.78],
  heavy: [0.19, 176, 49, 0.64, 0.28],
};
const soundCache = new Map(),
  nextSound = new Map();
function soundSample(name) {
  if (soundCache.has(name)) return soundCache.get(name);
  const [len, from, to, mix, brightness] = sounds[name];
  const rate = ac.sampleRate,
    buffer = ac.createBuffer(1, Math.ceil(len * rate), rate);
  const data = buffer.getChannelData(0);
  let phase = 0,
    noise = 0,
    peak = 0.001;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate,
      p = t / len;
    const pitch = to + (from - to) * Math.exp(-5 * p);
    phase += (Math.PI * 2 * pitch) / rate;
    noise += (Math.random() * 2 - 1 - noise) * brightness;
    let wave = sin(phase) + 0.25 * sin(2 * phase);
    if (name === "twang") wave += 0.6 * sin(3 * phase) * Math.exp(-18 * p);
    if (name === "chime" || name === "shield") wave += 0.52 * sin(phase * 2.47);
    if (name === "spark") wave = sin(phase + 3 * sin(190 * t) + noise * 1.3);
    if (name === "pulse") wave += 0.4 * sin(phase * 1.52);
    const envelope =
      min(1, t / 0.0014) * Math.exp(-4 * p) * min(1, (1 - p) * 10);
    data[i] = envelope * (wave * (1 - mix) + noise * mix * 1.85);
    peak = max(peak, abs(data[i]));
  }
  for (let i = 0; i < data.length; i++) data[i] /= peak;
  soundCache.set(name, buffer);
  return buffer;
}
function shotVoice(i) {
  if ([1, 6, 11, 12, 14, 19].includes(i)) return "twang";
  if ([2, 10, 17, 22, 24].includes(i)) return "boom";
  if ([3, 9, 15, 28].includes(i)) return "chime";
  if ([4, 13, 18, 29].includes(i)) return "spark";
  if ([5, 8, 21, 26].includes(i)) return "ember";
  if ([7, 16, 25].includes(i)) return "splash";
  return "pulse";
}
function battleSound(event, id, x, delay = 0) {
  if (!sound || !ac || ac.state === "closed") return;
  const shot = event === "shot";
  const name = shot ? shotVoice(id) : event;
  // Separate channels keep the impact audible even in a volley.
  const at = ac.currentTime + delay / game.speed,
    channel = shot ? "fire" : "contact";
  if (at < (nextSound.get(channel) || 0)) return;
  nextSound.set(channel, at + (shot ? 0.045 : 0.055));
  const source = ac.createBufferSource(),
    gain = ac.createGain();
  source.buffer = soundSample(name);
  source.playbackRate.value = 0.94 + 0.12 * Math.random();
  const pan = clamp((2 * X(x)) / W - 1, -1, 1);
  gain.gain.value = shot ? (name === "boom" ? 0.16 : 0.094) : 0.115;
  source.connect(gain);
  if (ac.createStereoPanner) {
    const stereo = ac.createStereoPanner();
    stereo.pan.value = pan * 0.56;
    gain.connect(stereo).connect(ac.destination);
  } else gain.connect(ac.destination);
  source.start(at);
}
