// A small drum kit rendered with OfflineAudioContext, so the lab makes sound
// without a network connection. Use it directly with .bank("kit"), or let it
// stand in for drum machine banks that failed to download.
import { registerSound, registerChainEffect, getAudioContext } from '@strudel/webaudio';

const RATE = 44100;

async function render(seconds, build) {
  const ac = new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE);
  build(ac, ac.destination);
  return ac.startRendering();
}

const noiseSource = (ac, seconds) => {
  const buffer = ac.createBuffer(1, Math.ceil(seconds * RATE), RATE);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.start();
  return src;
};

const envelope = (ac, points) => {
  const g = ac.createGain();
  g.gain.setValueAtTime(points[0][1], points[0][0]);
  for (const [t, v] of points.slice(1)) g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0001), t);
  return g;
};

const filter = (ac, type, frequency, Q = 0.7) => new BiquadFilterNode(ac, { type, frequency, Q });

const drive = (ac, k) => {
  const curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * k));
  return new WaveShaperNode(ac, { curve, oversample: '4x' });
};

const kick = (tune, length, k) => (ac, out) => {
  const o = ac.createOscillator();
  o.frequency.setValueAtTime(tune * 7, 0);
  o.frequency.exponentialRampToValueAtTime(tune * 2, 0.022);
  o.frequency.exponentialRampToValueAtTime(tune, 0.11);
  o.connect(envelope(ac, [[0, 1], [length * 0.35, 0.7], [length, 0.0001]])).connect(drive(ac, k)).connect(out);
  o.start();
  noiseSource(ac, 0.02).connect(filter(ac, 'highpass', 2500)).connect(envelope(ac, [[0, 0.35], [0.012, 0.0001]])).connect(out);
};

const snare = (tone, length) => (ac, out) => {
  for (const [f, g] of [[tone, 0.5], [tone * 1.78, 0.25]]) {
    const o = ac.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f * 1.4, 0);
    o.frequency.exponentialRampToValueAtTime(f, 0.03);
    o.connect(envelope(ac, [[0, g], [0.13, 0.0001]])).connect(out);
    o.start();
  }
  noiseSource(ac, length).connect(filter(ac, 'highpass', 1400)).connect(filter(ac, 'peaking', 4800, 0.8))
    .connect(envelope(ac, [[0, 0.65], [0.04, 0.3], [length, 0.0001]])).connect(out);
};

const clap = (ac, out) => {
  const band = filter(ac, 'bandpass', 1500, 1.1);
  band.connect(out);
  const n = noiseSource(ac, 0.3);
  for (const t of [0, 0.011, 0.023]) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, 0);
    g.gain.setValueAtTime(1.5, t + 0.0005);
    g.gain.exponentialRampToValueAtTime(0.001, t + (t > 0.02 ? 0.2 : 0.011));
    n.connect(g).connect(band);
  }
};

const hat = (length) => (ac, out) => {
  const bus = filter(ac, 'highpass', 7200);
  const env = envelope(ac, [[0, 0.5], [length * 0.3, 0.2], [length, 0.0001]]);
  bus.connect(env).connect(out);
  for (const r of [2, 3, 4.16, 5.43, 6.79, 8.21]) {
    const o = ac.createOscillator();
    o.type = 'square';
    o.frequency.value = 41 * r * 4;
    const g = ac.createGain();
    g.gain.value = 0.14;
    o.connect(g).connect(bus);
    o.start();
  }
  const g = ac.createGain();
  g.gain.value = 0.35;
  noiseSource(ac, length).connect(g).connect(bus);
};

const tom = (tune) => (ac, out) => {
  const o = ac.createOscillator();
  o.frequency.setValueAtTime(tune * 1.7, 0);
  o.frequency.exponentialRampToValueAtTime(tune, 0.08);
  o.connect(envelope(ac, [[0, 0.8], [0.35, 0.0001]])).connect(out);
  o.start();
};

const rim = (ac, out) => {
  for (const f of [1700, 480]) {
    const o = ac.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    o.connect(envelope(ac, [[0, 0.6], [0.035, 0.0001]])).connect(out);
    o.start();
  }
};

const recipes = {
  bd: [[0.5, kick(48, 0.45, 2.4)], [0.35, kick(52, 0.3, 4)], [0.8, kick(43, 0.75, 1.6)]],
  sd: [[0.28, snare(185, 0.24)], [0.2, snare(230, 0.16)]],
  cp: [[0.3, clap]],
  hh: [[0.08, hat(0.06)], [0.05, hat(0.035)]],
  oh: [[0.4, hat(0.34)]],
  cr: [[1.4, hat(1.3)]],
  rd: [[0.6, hat(0.5)]],
  lt: [[0.4, tom(92)]],
  mt: [[0.4, tom(128)]],
  ht: [[0.4, tom(176)]],
  rim: [[0.06, rim]],
  cb: [[0.06, rim]],
  sh: [[0.08, hat(0.07)]],
  tb: [[0.12, hat(0.1)]],
  perc: [[0.4, tom(240)]],
};

let buffers;

// The guitar amp behind .amped(): one soft, lopsided curve per note, shared between notes with the same drive.
// It is a native node, because a wall of guitars plays far too many notes for an audio worklet each.
const ampCurves = new Map();
export function ampCurve(amount) {
  const key = Math.round(Math.min(Math.max(amount, 0), 1) * 20);
  if (!ampCurves.has(key)) {
    const k = Math.exp(1 + key * 0.115), lean = 0.35, rest = Math.tanh(lean), level = 0.6 - 0.0125 * key;
    ampCurves.set(key, Float32Array.from({ length: 4097 }, (_, i) => (Math.tanh((i / 2048 - 1) * k + lean) - rest) * level));
  }
  return ampCurves.get(key);
}

export function registerAmp() {
  registerChainEffect('amped', ({ audioContext, fx }) => new WaveShaperNode(audioContext, { curve: ampCurve(Number(fx.amped)), oversample: '2x' }));
}

export async function registerKit(bank = 'kit') {
  buffers ??= Object.fromEntries(
    await Promise.all(Object.entries(recipes).map(async ([name, list]) =>
      [name, await Promise.all(list.map(([s, b]) => render(s, b)))])),
  );
  for (const [name, takes] of Object.entries(buffers)) {
    registerSound(`${bank}_${name}`, (t, value, onended) => {
      const ac = getAudioContext();
      const node = ac.createBufferSource();
      node.buffer = takes[Math.abs(Math.round(value.n ?? 0)) % takes.length];
      node.playbackRate.value = value.speed ?? 1;
      const out = ac.createGain();
      node.connect(out);
      node.start(t);
      node.onended = () => {
        node.disconnect();
        onended();
      };
      return { node: out, nodes: { source: [node] }, stop: (time) => node.stop(time) };
    }, { type: 'kit' });
  }
}
