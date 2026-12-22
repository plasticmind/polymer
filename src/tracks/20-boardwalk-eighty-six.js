// Boardwalk eighty-six / retro synth pop / 106 bpm
// Verse, lift, chorus, breakdown, chorus. Warm plucks, gated snare, big singable lead.
setcpm(106/4)
faders({ kick: 1.2, drums: 1, bass: 1.7, lead: 2.8, pads: 0.72, fx: 1.25 })
evolve({ form: 48, harmony: 0, lead: .5 })

// Verse uses two chords. The chorus opens up to four.
pads: chord("<Bm9!4 G^7!4 G^7 A Bm7 D G^7 A F#m7 Bm7>").voicing()
  .wide(.45).attack(.08).release(.6).lpf("<1300!8 3200!8>").room(.6).roomsize(6)
  .gain(.55).orbit(5)

bass: note("<b1!4 g1!4 g1 a1 b1 d2 g1 a1 f#1 b1>").struct("x*8").add(note("[0 0 12 0 0 12 0 0]"))
  .s("sawtooth").lpf(slider(700, 200, 2600)).lpenv(1.6).lpdecay(.13).lpq(2)
  .decay(.2).sustain(.4).gain(.85).mask("<0!4 1!20 0!8 1!16>").orbit(3)

// A warm analog pluck answers the lead in the gaps. The filter snaps shut, and the echo lands on the offbeats.
fx: stack(
  note("<[~ ~ ~ ~ ~ f#5 a5 d6] [~ ~ ~ ~ ~ ~ c#6 a5] [~ ~ ~ ~ ~ b5 a5 f#5] [~ ~ ~ ~ ~ ~ e5 f#5]>")
    .sub(note(12)).s("supersaw").unison(3).detune(.12).spread(.7)
    .lpf(700).lpenv(2.6).lpattack(.004).lpdecay(.18).lpsustain(.1).lpq(2)
    .attack(.004).decay(.45).sustain(.12).release(.25)
    .delay(.45).delaysync(3/16).delayfeedback(.45).room(.4).gain(.8),
  s("white").attack(2).release(.05).clip(1).hpf(saw.range(500, 7000)).mask("<0!7 1>").gain(.14)
).orbit(6)

lead: note("<[f#5 ~ e5 d5 ~ ~ b4 ~] [e5 ~ ~ c#5 ~ a4 ~ ~] [d5 ~ e5 f#5 ~ ~ a5 ~] [f#5 ~ ~ ~ e5 ~ d5 ~] [b5 ~ a5 f#5 ~ ~ d5 ~] [e5 ~ ~ f#5 ~ e5 ~ c#5] [a4 ~ c#5 ~ e5 ~ c#5 ~] [d5 ~ ~ ~ ~ ~ ~ ~]>")
  .wide(.3).attack(.02).decay(.3).sustain(.6).release(.25).vib("5.2:.16").lpf(4600)
  .delay(.4).delaysync(3/16).room(.5).mask("<0!8 1!8 0!8 1!8 0!8 1!8>").gain(.6).orbit(4)

kick: s("<[bd ~ ~ ~ bd ~ ~ bd] [bd ~ ~ bd bd ~ ~ ~]>").bank("LinnDrum").gain(1).pump("5", .35)
  .mask("<0!4 1!20 0!7 1!17>").orbit(1)

// The last bar of every eight is a tom fill into the next section.
hats: stack(
  s("~ sd ~ sd").gain(.9).room(.8).roomsize(2).roomfade(.1),
  s("hh*16").gain("[.3 .12 .22 .12]*4"),
  s("~ ~ ~ cp").gain(.3).mask("<0!8 1!8>"),
  s("[~ ~ ht ht] [ht mt] [mt mt lt lt] [lt lt]").gain(.7).room(.5).mask("<0!7 1>"),
  s("cr").struct("<x ~!7>").gain(.45)
).bank("LinnDrum").mask("<0!4 1!20 0!7 1!17>").orbit(2)
