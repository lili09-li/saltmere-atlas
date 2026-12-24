// All sound is synthesised with WebAudio — bell chimes, footsteps, river
// wash and a soft wind that arrives when the gate opens. No audio files.
let ctx = null, master = null, muted = false, windGain = null;

export function initAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    // Looping filtered noise = river / wind bed.
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
    windGain = ctx.createGain(); windGain.gain.value = 0.035;
    src.connect(filt).connect(windGain).connect(master); src.start();
  } catch { /* sound is optional */ }
}
export function setWind(level) { if (windGain) windGain.gain.linearRampToValueAtTime(level, ctx.currentTime + 2.5); }
export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master); osc.start(t0); osc.stop(t0 + dur + 0.05);
}
export const sfx = {
  step: () => tone(90 + Math.random() * 30, 0.07, 'triangle', 0.05),
  bell: (n = 1) => { for (let i = 0; i < n; i++) { tone(880, 1.4, 'sine', 0.22, null, i * 0.34); tone(1318, 1.1, 'sine', 0.1, null, i * 0.34); } },
  shell: () => { tone(1046, 0.18, 'sine', 0.16); tone(1568, 0.3, 'sine', 0.14, null, 0.09); },
  talk: () => tone(520, 0.09, 'triangle', 0.1, 640),
  splash: () => tone(300, 0.35, 'sine', 0.14, 140),
  gate: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 1.6, 'sine', 0.2, null, i * 0.22)); },
  sting: () => tone(1180, 0.14, 'square', 0.05, 760),
};
