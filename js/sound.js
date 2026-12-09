/* Opt-in sound. Synthesized with WebAudio: vinyl crackle loop + soft needle-drop thump. No audio files, never autoplays. */
import { storage } from './util.js?v=12';

const KEY = 'yir.sound';
let enabled = storage.get(KEY) === 'on';
let ctx = null, master = null, crackle = null, crackleGain = null, playing = false, ducked = false;
const level = () => (ducked ? 0.14 : 0.55); // the crackle sits quietly under a narration
const subs = new Set();

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function crackleBuffer() {
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let pop = 0, popAmp = 0, lp = 0;
  for (let i = 0; i < len; i++) {
    const hiss = (Math.random() * 2 - 1) * 0.012;
    if (Math.random() < 0.00045) { pop = 40 + Math.random() * 160; popAmp = 0.15 + Math.random() * 0.45; }
    let p = 0;
    if (pop > 0) { p = (Math.random() * 2 - 1) * popAmp * (pop / 200); pop--; }
    lp = lp * 0.6 + (hiss + p) * 0.4; // soften the edges
    d[i] = lp;
  }
  return buf;
}

function startCrackle() {
  if (!enabled || !ensure() || crackle) return;
  crackle = ctx.createBufferSource(); crackle.buffer = crackleBuffer(); crackle.loop = true;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
  const lpf = ctx.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 7000;
  crackleGain = ctx.createGain(); crackleGain.gain.value = 0;
  crackle.connect(hp).connect(lpf).connect(crackleGain).connect(master);
  crackle.start();
  crackleGain.gain.linearRampToValueAtTime(level(), ctx.currentTime + 0.8);
}
function stopCrackle() {
  if (!crackle || !ctx) return;
  const c = crackle, g = crackleGain; crackle = null; crackleGain = null;
  g.gain.cancelScheduledValues(ctx.currentTime);
  g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35);
  setTimeout(() => { try { c.stop(); } catch {} }, 450);
}

function thump(weight = 1) {
  if (!enabled || !ensure()) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(92 * weight, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.22);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * weight, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g).connect(master); o.start(t); o.stop(t + 0.32);
  // the click of the stylus touching the groove
  const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8;
  const ng = ctx.createGain(); ng.gain.value = 0.18 * weight;
  n.buffer = b; n.connect(f).connect(ng).connect(master); n.start(t);
}

export const sound = {
  get enabled() { return enabled; },
  onChange(fn) { subs.add(fn); fn(enabled); },
  toggle() {
    enabled = !enabled;
    storage.set(KEY, enabled ? 'on' : 'off');
    if (enabled) { ensure(); thump(0.6); if (playing) startCrackle(); }
    else stopCrackle();
    subs.forEach(fn => fn(enabled));
    return enabled;
  },
  needleDown() { playing = true; if (!enabled) return; thump(1); setTimeout(() => { if (playing) startCrackle(); }, 180); },
  needleUp() { playing = false; stopCrackle(); },
  duck(on) {
    ducked = !!on;
    if (!crackleGain || !ctx) return;
    const g = crackleGain.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(level(), t + 0.4);
  },
  press() { if (enabled) { thump(1.25); setTimeout(() => thump(0.5), 140); } },
};
