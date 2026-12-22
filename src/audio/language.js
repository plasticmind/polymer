// Words that Polymer adds to Strudel.
import { register, registerControl, signal, rand, note, isPattern, reify, silence } from '@strudel/core';

/**
 * .ink(n)  choose which swatch of the color pool an event paints with.
 * It does not change the sound.
 */
export const ink = registerControl('ink');

/** Chop a held chord into a repeatable random 16th-note rhythm. density 0..1. */
export const gated = register('gated', (density, seed, pat) =>
  pat.struct(rand.add(density).floor().segment(16).ribbon(seed, 1)).clip(0.75));

/** Resonant 303-style voice. squelch 0..1 opens the filter and its envelope together. */
export const acid = register('acid', (squelch, pat) =>
  pat
    .s('sawtooth')
    .ftype('ladder')
    .lpf(90 + squelch * squelch * 1100)
    .lpenv(2 + squelch * 3.5)
    .lpq(6 + squelch * 9)
    .lpattack(0.002)
    .lpdecay(0.1 + squelch * 0.12)
    .lpsustain(0)
    .drive(1.2)
    .decay(0.22)
    .sustain(0.25)
    .release(0.04));

/** Detuned saw stack for leads and chords. width 0..1. */
export const wide = register('wide', (width, pat) =>
  pat.s('supersaw').unison(7).detune(0.08 + width * 0.35).spread(0.4 + width * 0.6));

/** Old tape and a tired console. Every note drifts, wobbles, and loses bits. wear 0..1. Use it after note(). */
export const worn = register('worn', (wear, pat) =>
  pat
    .add(note(rand.range(-wear * 0.22, wear * 0.22)))
    .vib(rand.range(0.5, 1.6))
    .vibmod(wear * 0.35)
    .crush(14 - wear * 7));

/**
 * An overdriven guitar amp. drive 0..1. What follows is the speaker: lpf() after it sets how dark that is.
 * It works on one note at a time, so use fifths() for a power chord. kit.js holds the amp itself.
 */
export const amped = register('amped', (drive, pat) =>
  pat.withValue((v) => ({ cutoff: 4200, hcutoff: 160, ...v, amped: drive })));

/** A power chord in one sound: a sawtooth and the fifth over it, as overtones of a note an octave down. Through an amp, the two growl together. */
const FIFTHS = Array.from({ length: 48 }, (_, i) => ((i + 1) % 2 ? 0 : 2 / (i + 1)) + ((i + 1) % 3 ? 0 : 2.6 / (i + 1)));
export const fifths = register('fifths', (pat) =>
  pat.sub(note(12)).withValue((v) => ({ ...v, s: 'user', partials: FIFTHS })));

/** Duck other orbits every time this pattern plays. orbits is a list such as "3:4:5". */
export const pump = register('pump', (orbits, depth, pat) =>
  pat.duckorbit(orbits).duckattack(0.16).duckdepth(depth));

/** Connects gene('name') to the evolution engine. */
export function makeGeneSignal(evolution) {
  return (name) => {
    const key = isPattern(name) ? String(reify(name).firstCycle()[0]?.value ?? '') : name;
    return signal(() => evolution.normalized(key));
  };
}

/** evolve({ harmony: 0, notes: .5, lead: .3 }) says how a track may change by itself. 0 holds something still.
 *  Also: notes, thin, rest, space, echo, filter, chorus, counter, bridge, and the name of any stem. */
export function makeEvolve(endless) {
  return (settings = {}) => {
    endless.next = settings;
    return silence;
  };
}

/** drift(16) is a smooth random signal from 0 to 1 that turns about every 16 bars and follows the seed. */
export function makeDrift(endless) {
  return (bars = 8, voice = 0) => signal((t) => endless.curve(40 + voice, 0, +t / bars) * 0.5 + 0.5);
}

/** master({ low: 2, air: 3, width: .4, punch: .5, loud: 3 }) finishes the mix. What you leave out stays at 0, which changes nothing. */
export function makeMaster(engine) {
  return (settings = {}) => {
    engine.setMaster(settings);
    return silence;
  };
}

/** faders({ kick: .6, lead: 1.8 }) sets stem levels. Stems you leave out stay at 1. */
export function makeFaders(engine) {
  return (levels = {}) => {
    engine.setFaders(levels);
    return silence;
  };
}
