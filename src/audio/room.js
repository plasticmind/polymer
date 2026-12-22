// The reverb. Superdough computes the whole tail of a room, so a room of 9 seconds costs as much as six short ones,
// and four long rooms at once leave no time for the notes. This one computes the start of the tail, and then sends
// it around a delay that fades and darkens at the same rate. It sounds the same for a small part of the work.

const LOOP = 1.6;

/** The tail falls by 60 dB in `size` seconds, while its lowpass filter moves from `lp` to `dim`. */
export function roomPlan({ size = 2, fade = 0.1, lp = 15000, dim = 1000, rate = 48000 } = {}) {
  const top = rate / 2;
  const cutoff = (t) => (lp > 0 ? Math.min(lp, top) + (Math.min(dim, top) - Math.min(lp, top)) * Math.min(t / size, 1) : top);
  const loop = Math.round(Math.min(size, Math.max(LOOP, fade)) * rate) / rate;
  const again = loop < size ? 10 ** ((-3 * loop) / size) : 0;
  // What one more pass has to take away, so that the second pass is as dark as the full tail would be.
  const lost = Math.max(1 / cutoff(1.5 * loop) ** 2 - 1 / cutoff(0.5 * loop) ** 2, 0);
  const damp = Math.min(lost > 0 ? 1 / Math.sqrt(lost) / 0.644 : top, top);
  return { size, fade: Math.max(fade, 0.01), rate, loop, again, damp, cutoff };
}

/** One channel of the computed part. It overlaps the next pass by the length of the fade, at a constant loudness. */
export function roomTail({ size, fade, rate, loop, cutoff }, random = Math.random) {
  const out = new Float32Array(Math.round((loop + fade) * rate));
  const perSample = 10 ** (-3 / (size * rate));
  let level = 1, b0 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    if (i % 64 === 0) {
      const w = (2 * Math.PI * Math.min(cutoff(t), rate * 0.49)) / rate, alpha = Math.sin(w) / 2, a0 = 1 + alpha;
      b0 = (1 - Math.cos(w)) / 2 / a0;
      a1 = (-2 * Math.cos(w)) / a0;
      a2 = (1 - alpha) / a0;
    }
    const x = (random() * 2 - 1) * level;
    const y = b0 * (x + 2 * x1 + x2) - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    level *= perSample;
    out[i] = y * (t < fade ? t / fade : t > loop ? Math.sqrt(Math.max(0, 1 - ((t - loop) / fade) ** 2)) : 1);
  }
  return out;
}

/** The browser sets a reverb's loudness from its whole length, so this works out what the full tail would have got. */
export function roomLevel(channels, { size, rate, again }) {
  let energy = 0;
  for (const data of channels) for (const v of data) energy += v * v;
  const whole = energy / (1 - again * again) / (channels.length * 1.5 * size * rate);
  return (0.00125 * (44100 / rate)) / Math.sqrt(whole);
}

/** Replace superdough's reverb. A reverb made from a recorded room still works as before. */
export function installRoom(proto = globalThis.BaseAudioContext?.prototype) {
  if (!proto) return;
  proto.createReverb = function (...settings) {
    const ac = this;
    const input = new GainNode(ac), sum = new GainNode(ac), output = new GainNode(ac);
    const room = new ConvolverNode(ac), delay = new DelayNode(ac, { maxDelayTime: 12 }), dark = new BiquadFilterNode(ac, { type: 'lowpass', Q: -6 }), again = new GainNode(ac, { gain: 0 });
    input.connect(room).connect(sum).connect(output);
    sum.connect(delay).connect(dark).connect(again).connect(sum);
    // Superdough connects notes to this node, and connects this node to the mix.
    const leave = input.disconnect.bind(input);
    input.connect = (...to) => output.connect(...to);
    input.disconnect = (...from) => { output.disconnect(...from); if (!from.length) { leave(); again.disconnect(); } };
    input.generate = (duration = 2, fade = 0.1, lp = 15000, dim = 1000, ir, irspeed, irbegin) => {
      Object.assign(input, { duration, fade, lp, dim, ir, irspeed, irbegin });
      if (ir) {
        again.gain.value = 0;
        room.normalize = true;
        room.buffer = ac.adjustLength(duration, ir, irspeed, irbegin);
        return;
      }
      const plan = roomPlan({ size: Math.max(duration, 0.05), fade, lp, dim, rate: ac.sampleRate });
      const channels = [roomTail(plan), roomTail(plan)];
      const level = roomLevel(channels, plan);
      const buffer = new AudioBuffer({ numberOfChannels: 2, length: channels[0].length, sampleRate: ac.sampleRate });
      channels.forEach((data, i) => buffer.copyToChannel(data.map((v) => v * level), i));
      room.normalize = false;
      room.buffer = buffer;
      delay.delayTime.value = plan.loop;
      dark.frequency.value = plan.damp;
      again.gain.value = plan.again;
    };
    input.generate(...settings);
    return input;
  };
}
