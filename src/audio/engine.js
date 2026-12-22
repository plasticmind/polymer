import * as core from '@strudel/core';
import * as mini from '@strudel/mini';
import * as tonal from '@strudel/tonal';
import * as webaudio from '@strudel/webaudio';
import * as cm from '@strudel/codemirror';
import * as draw from '@strudel/draw';
import { transpiler } from '@strudel/transpiler';
import * as language from './language.js';
import { Analysis, rms } from './analysis.js';
import { clamp } from '../rng.js';
import { registerAmp, registerKit } from './kit.js';
import { Endless } from './endless.js';
import { buildDrumBus, buildMaster, masterSettings } from './master.js';
import { installRoom } from './room.js';
import { midiOf, STEMS } from './stems.js';

const {
  getAudioContext, setAudioContext, getSuperdoughAudioController, initAudio, registerSynthSounds, registerZZFXSounds,
  samples, soundMap, webaudioOutput, getSampleBuffer,
} = webaudio;

installRoom();

export { STEMS };
/** The color role that stands for each stem on the wall, in the dock, and in the logo. */
export const STEM_ROLES = ['hot', 'light', 'main', 'ink', 'grey', 'warm'];

const SAMPLE_MAPS = [
  'https://strudel.b-cdn.net/tidal-drum-machines.json',
  'https://raw.githubusercontent.com/tidalcycles/dirt-samples/main/strudel.json',
];
const FALLBACK_BANKS = ['RolandTR909', 'RolandTR808', 'RolandTR707', 'RolandTR606', 'LinnDrum', 'OberheimDMX', 'EmuSP12'];

const KICKS = /(^|_)(bd|sbd|goabd|kick|clubkick|hardkick|popkick|808bd)$/;
const SNARES = /(^|_)(sd|sn|cp|rim|rs|realclaps)$/;
const HATS = /(^|_)(hh|oh|ch|hc|ho|rd|cr|sh|tb|cb|perc)$/;

export function eventKind(value) {
  const s = `${value.bank ? value.bank + '_' : ''}${value.s ?? ''}`.toLowerCase();
  if (KICKS.test(s)) return 'kick';
  if (SNARES.test(s)) return 'snare';
  if (HATS.test(s)) return 'hat';
  return STEMS[(value.orbit ?? 1) - 1] ?? 'lead';
}

/** The same sound for less work, so that a phone keeps up: fewer stacked saws, and no bit reduction that is too fine to matter. */
export function lighten(value) {
  const v = { ...value };
  if (v.unison > 3) v.unison = 3;
  if (v.crush >= 8) delete v.crush;
  return v;
}

export class Engine {
  constructor({ evolution }) {
    this.evolution = evolution;
    this.endless = new Endless(evolution.seed);
    this.queue = [];
    this.stems = STEMS.map((name) => ({ name, level: 0, rms: 0, peak: 0.02, muted: false, fader: 1 }));
    this.mastering = masterSettings();
    this.volume = 0.8;
    this.light = globalThis.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.log = () => {};
    this.ready = this.prepare();
  }

  async prepare() {
    const maps = Promise.allSettled(SAMPLE_MAPS.map(async (url) => {
      const response = await fetch(url, { signal: AbortSignal.timeout(9000) });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return response.json();
    }));
    const scope = {
      gene: language.makeGeneSignal(this.evolution),
      acid: language.acid, wide: language.wide, gated: language.gated, pump: language.pump, worn: language.worn, amped: language.amped, fifths: language.fifths,
      faders: language.makeFaders(this), master: language.makeMaster(this),
      evolve: language.makeEvolve(this.endless), drift: language.makeDrift(this.endless),
      ink: language.ink,
    };
    await core.evalScope(core, mini, tonal, webaudio, draw, { slider: cm.slider, sliderWithID: cm.sliderWithID }, scope);
    mini.miniAllStrings?.();
    registerAmp();
    await Promise.all([registerSynthSounds(), registerZZFXSounds?.(), registerKit()]);
    const results = await maps;
    await Promise.allSettled(results.filter((r) => r.value).map((r) => samples(r.value)));
    if (results[0].status === 'rejected') {
      await Promise.all(FALLBACK_BANKS.map((bank) => registerKit(bank)));
      this.log('Drum samples are unavailable, so the built-in kit is standing in.', 'warn');
    }
  }

  /**
   * Turn the sound on. Call this first thing in a tap, a click, or a key press, before any await:
   * iOS allows sound only from inside the tap itself.
   */
  unlock() {
    // Without this, the silent switch on an iPhone mutes the music.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    // A larger buffer rides out the moments when the device is busy. The wall already allows for the delay.
    if (!this.ac && !this.unlocked) setAudioContext(new AudioContext({ latencyHint: 'playback' }));
    this.unlocked = true;
    const ac = getAudioContext();
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }

  /** Build the audio graph. Returns false when the browser still holds the sound back. */
  async start() {
    const ac = getAudioContext();
    if (this.ac !== ac) {
      // Past this limit, superdough cuts the note that started first, which is often a held pad. The fullest track uses about 115.
      await initAudio({ maxPolyphony: this.light ? 128 : 192 });
      this.connect(ac);
    }
    // Outside a tap, resume() can wait forever.
    if (ac.state !== 'running') await Promise.race([ac.resume(), new Promise((resolve) => setTimeout(resolve, 1500))]);
    return ac.state === 'running';
  }

  /** What a recording listens to. */
  recordStream() {
    if (!this.recorderBus) {
      this.recorderBus = this.ac.createMediaStreamDestination();
      this.master.connect(this.recorderBus);
    }
    return this.recorderBus.stream;
  }

  connect(ac) {
    this.ac = ac;
    const controller = getSuperdoughAudioController();
    const { destinationGain } = controller.output;
    destinationGain.disconnect();
    this.stages = [buildMaster(ac, destinationGain), buildDrumBus(ac)];
    const [{ output: master }, drumBus] = this.stages;
    controller.output.connectToDestination(drumBus.output, [0, 1]);
    this.setMaster(this.mastering);
    this.out = new GainNode(ac, { gain: this.volume });
    master.connect(this.out).connect(ac.destination);

    // Delay the analysis by the hardware output latency so the picture lands
    // when you hear the sound, not when the graph renders it.
    const align = new DelayNode(ac, { maxDelayTime: 0.5, delayTime: Math.min(ac.outputLatency || 0, 0.5) });
    this.align = align;
    this.analyser = new AnalyserNode(ac, { fftSize: 4096, smoothingTimeConstant: 0, minDecibels: -110 });
    this.scope = new AnalyserNode(ac, { fftSize: 1024, smoothingTimeConstant: 0 });
    master.connect(align);
    align.connect(this.analyser);
    align.connect(this.scope);
    const split = new ChannelSplitterNode(ac, { numberOfOutputs: 2 });
    align.connect(split);
    this.sides = [0, 1].map((ch) => {
      const node = new AnalyserNode(ac, { fftSize: 512, smoothingTimeConstant: 0 });
      split.connect(node, ch);
      return { node, data: new Float32Array(512) };
    });
    this.master = master;
    this.db = new Float32Array(this.analyser.frequencyBinCount);
    this.wave = new Float32Array(this.scope.fftSize);
    this.analysis = new Analysis(ac.sampleRate, this.analyser.frequencyBinCount);

    // Create orbits up front. Ducking an orbit that has not played yet is an error,
    // and each stem needs its own meter and mute.
    this.stems.forEach((stem, i) => {
      const orbit = controller.getOrbit(i + 1, [0, 1]);
      orbit.output.disconnect();
      stem.gain = new GainNode(ac, { gain: stem.muted ? 0 : stem.fader });
      stem.meter = new AnalyserNode(ac, { fftSize: 512, smoothingTimeConstant: 0 });
      stem.data = new Float32Array(512);
      orbit.output.connect(stem.gain);
      if (i < 2) stem.gain.connect(drumBus.input);
      else controller.output.connectToDestination(stem.gain, [0, 1]);
      stem.gain.connect(stem.meter);
    });
  }

  setVolume(v) {
    this.volume = v;
    this.out?.gain.setTargetAtTime(v, this.ac.currentTime, 0.02);
  }

  setMuted(i, muted) {
    this.stems[i].muted = muted;
    this.applyFader(this.stems[i]);
  }

  /** What the track asked for with master(). */
  setMaster(asked) {
    this.mastering = masterSettings(asked);
    for (const stage of this.stages ?? []) stage.set(this.mastering);
  }

  setFaders(levels) {
    for (const stem of this.stems) {
      stem.fader = clamp(Number(levels[stem.name] ?? 1), 0, 8);
      this.applyFader(stem);
    }
  }

  setFader(i, gain) {
    this.stems[i].fader = clamp(gain, 0, 8);
    this.applyFader(this.stems[i]);
  }

  applyFader(stem) {
    stem.gain?.gain.setTargetAtTime(stem.muted ? 0 : stem.fader, this.ac.currentTime, 0.015);
  }

  /** Strudel calls this for every event, slightly ahead of time. */
  schedule = (hap, t, cps) => {
    hap.ensureObjectValue?.();
    const v = { ...hap.value };
    this.queue.push({
      t,
      kind: eventKind(v),
      s: v.s ?? 'triangle',
      n: v.n ?? 0,
      note: midiOf(v),
      gain: (v.gain ?? 0.8) * (v.velocity ?? 1),
      orbit: v.orbit ?? 1,
      pan: v.pan ?? 0.5,
      cutoff: v.cutoff,
      dur: Number(hap.duration) / cps,
      cycle: Number(hap.whole.begin),
      color: v.color,
      ink: v.ink,
    });
    // The synth writes the bank into the value it gets, and two hits can share one value, so each hit takes a copy.
    return webaudioOutput(hap.withValue(this.light ? lighten : (value) => ({ ...value })), t, cps);
  };

  /** Read analysis and return the events that became audible since the last frame. */
  frame(dt) {
    if (!this.ac) return [];
    const latency = Math.min(this.ac.outputLatency || 0, 0.5);
    if (Math.abs(this.align.delayTime.value - latency) > 0.004) this.align.delayTime.value = latency;
    this.analyser.getFloatFrequencyData(this.db);
    this.scope.getFloatTimeDomainData(this.wave);
    for (const side of this.sides) {
      side.node.getFloatTimeDomainData(side.data);
      side.rms = rms(side.data);
    }
    this.analysis.update(this.db, this.wave, dt);
    for (const stem of this.stems) {
      stem.meter.getFloatTimeDomainData(stem.data);
      stem.rms = rms(stem.data);
      stem.peak = Math.max(stem.rms, stem.peak * Math.exp(-dt / 12), 0.01);
      const target = stem.rms / stem.peak;
      stem.level += (target - stem.level) * (1 - Math.exp(-dt / (target > stem.level ? 0.01 : 0.12)));
    }
    const now = this.ac.currentTime - latency;
    const due = [];
    const later = [];
    for (const e of this.queue) {
      if (e.t > now) later.push(e);
      else if (now - e.t < 0.25 && !this.stems[e.orbit - 1]?.muted) due.push(e);
    }
    this.queue = later;
    return due;
  }

  /** Fetch every sample the pattern needs so the first bar is complete. */
  async preload(pattern, cycles = 16, start = 0) {
    const seen = new Map();
    // A few cycles at a time, so a long pattern does not freeze the wall or delay a note.
    for (let from = start; from < start + cycles; from += 2) {
      for (const hap of pattern.queryArc(from, from + 2)) {
        const v = hap.value;
        if (!v || typeof v !== 'object' || !v.s) continue;
        const s = (v.bank ? `${v.bank}_${v.s}` : v.s).toLowerCase();
        seen.set(`${s}:${v.n ?? 0}`, { ...v, s });
      }
      await new Promise((resolve) => setTimeout(resolve));
    }
    const map = soundMap.get();
    const missing = new Set();
    const jobs = [];
    for (const v of seen.values()) {
      const sound = map[v.s];
      if (!sound) missing.add(v.s);
      else if (sound.data.type === 'sample') jobs.push(getSampleBuffer(v, sound.data.samples));
    }
    await Promise.race([
      Promise.allSettled(jobs),
      new Promise((resolve) => setTimeout(resolve, 8000)),
    ]);
    return { missing: [...missing] };
  }

  replOptions() {
    return { getTime: () => getAudioContext().currentTime, onSchedule: this.schedule, transpiler, editPattern: (p) => this.endless.perform(p) };
  }
}
