import { clamp } from '../rng.js';

/**
 * The last stage before the speakers, and the bus that the kick and the drums share.
 * A track asks for more with master(). At 0, a setting leaves the sound as it is.
 */
const LIMITS = {
  low: [-9, 9], mud: [-9, 9], bite: [-9, 9], air: [-9, 9], // decibels
  width: [0, 1], drive: [0, 1], punch: [0, 1],
  loud: [0, 9], // decibels into the limiter
};
export function masterSettings(asked = {}) {
  return Object.fromEntries(Object.entries(LIMITS).map(([k, [lo, hi]]) => [k, clamp(Number(asked[k]) || 0, lo, hi)]));
}

const db = (x) => 10 ** (x / 20);
/** A curve for sound from -2 to 2, which a shaper reads at half size. */
const shape = (f) => Float32Array.from({ length: 4097 }, (_, i) => f((i / 2048 - 1) * 2) / 2);
const soft = (k) => shape((x) => Math.tanh(k * x) / k);
const move = (ac, param, value) => param.setTargetAtTime(value, ac.currentTime, 0.02);

/** Tone, tape, width, glue, a limiter when the track asks for one, and a soft clipper. */
export function buildMaster(ac, input) {
  const filter = (type, frequency, Q) => new BiquadFilterNode(ac, { type, frequency, Q });
  const gain = (value) => new GainNode(ac, { gain: value });
  const eq = { low: filter('lowshelf', 90), mud: filter('peaking', 320, 0.8), bite: filter('peaking', 3000, 0.7), air: filter('highshelf', 8500) };
  const tape = new WaveShaperNode(ac, { oversample: '2x' }); // without a curve, sound passes through
  const toned = new GainNode(ac, { gain: 2, channelCount: 2, channelCountMode: 'explicit' });
  const glue = new DynamicsCompressorNode(ac, { threshold: -14, knee: 10, ratio: 3, attack: 0.012, release: 0.16 });
  [filter('highpass', 24, 0.5), gain(0.8), ...Object.values(eq), gain(0.5), tape, toned, glue].reduce((from, to) => from.connect(to), input);

  // More of what differs between left and right, from the low mids up, so that the bass stays in the middle.
  const [split, merge, side] = [new ChannelSplitterNode(ac, { numberOfOutputs: 2 }), new ChannelMergerNode(ac, { numberOfInputs: 2 }), filter('highpass', 240, 0.5)];
  const width = gain(0);
  toned.connect(split);
  split.connect(gain(0.5), 0).connect(side);
  split.connect(gain(-0.5), 1).connect(side);
  side.connect(width).connect(merge, 0, 0);
  width.connect(gain(-1)).connect(merge, 0, 1);
  merge.connect(glue);

  // The limiter answers a few milliseconds late and adds level of its own, so a track that does not ask for it goes around.
  const around = gain(1), push = gain(0);
  const limit = new DynamicsCompressorNode(ac, { threshold: -5, knee: 2, ratio: 20, attack: 0.002, release: 0.12 });
  const half = gain(0.5);
  const clip = new WaveShaperNode(ac, { curve: shape((x) => {
    const a = Math.abs(x);
    return Math.sign(x) * 2 * (a < 0.6 ? a : 0.6 + 0.36 * Math.tanh((a - 0.6) / 0.36));
  }), oversample: '4x' });
  glue.connect(around).connect(half).connect(clip);
  let wired = false;

  return {
    output: clip,
    set({ low, mud, bite, air, width: wide, drive, loud }) {
      for (const [k, v] of Object.entries({ low, mud, bite, air })) move(ac, eq[k].gain, v);
      tape.curve = drive ? soft(drive * 1.6) : null;
      move(ac, width.gain, wide);
      if (loud && !wired) glue.connect(push).connect(limit).connect(gain(db(-0.5))).connect(half);
      wired ||= Boolean(loud);
      move(ac, around.gain, loud ? 0 : 1);
      move(ac, push.gain, loud ? db(loud) : 0);
    },
  };
}

/** The drum bus. Punch lets the front of each hit through, holds the rest up behind it, and warms both. */
export function buildDrumBus(ac) {
  const [input, output, dry, wet] = [1, 1, 1, 0].map((value) => new GainNode(ac, { gain: value }));
  const squeeze = new DynamicsCompressorNode(ac, { knee: 8, attack: 0.02, release: 0.1 });
  const warm = new WaveShaperNode(ac, { oversample: '2x' });
  input.connect(dry).connect(output);
  let wired = false;
  return {
    input,
    output,
    set({ punch }) {
      if (punch && !wired) input.connect(squeeze).connect(new GainNode(ac, { gain: 0.5 })).connect(warm).connect(wet).connect(output);
      wired ||= Boolean(punch);
      if (punch) {
        move(ac, squeeze.threshold, -10 - 12 * punch);
        move(ac, squeeze.ratio, 2 + 3 * punch);
        warm.curve = soft(0.4 + punch);
      }
      move(ac, dry.gain, punch ? 0 : 1);
      move(ac, wet.gain, punch ? 2 * db(-3 * punch) : 0);
    },
  };
}
