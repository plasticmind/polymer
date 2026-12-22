import { freqToMidi, isNote, noteToMidi } from '@strudel/core';

// Orbit convention used by every built-in track. Each orbit is one stem.
export const STEMS = ['kick', 'drums', 'bass', 'lead', 'pads', 'fx'];

/** MIDI note number of a Strudel value, or undefined when it has no pitch. */
export function midiOf(v) {
  if (v.note !== undefined) return typeof v.note === 'number' ? v.note : isNote(v.note) ? noteToMidi(v.note) : undefined;
  if (v.freq !== undefined) return freqToMidi(v.freq);
  return undefined;
}
