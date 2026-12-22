// Rotozoom / demoscene breakbeat / 140 bpm
// One chord sampled into a single stab and played all over the keyboard, a break on a 12-bit sampler, and big hits.
setcpm(140/4)
faders({ kick: 1.2, drums: 1.7, bass: 2.6, lead: 2, pads: .9, fx: 1.7 })
evolve({ form: 32, harmony: 0, notes: .4 })

// A sampled chord keeps its shape at any pitch, so everything moves in parallel: Em, Em, Gm, Dm.
let move = "<0 0 3 -2>"

fx: stack(
  // The stab.
  note("[e3,g3,b3,e4]").struct("<[x ~ ~ x ~ ~ x ~] [x ~ ~ x ~ x ~ ~]>").add(note(move))
    .s("supersaw").unison(4).detune(.25).spread(.7).crush(8)
    .lpf(drift(8).range(1400, 5200)).lpenv(1.4).lpdecay(.1).lpq(3).decay(.16).sustain(.15).release(.05).gain(.6),
  // The hit: every octave at once, with a burst of noise on top.
  stack(note("[e2,e3,b3,e4,g4,e5]").s("sawtooth").lpf(4200).decay(.35).sustain(0).gain(.34),
    s("white").hpf(1800).decay(.12).sustain(0).gain(.22))
    .struct("<x ~!3 [~!3 [~ x]] ~!2 [~ ~ x x]>").crush(8).room(.5).roomsize(4)
).mask("<0!4 1!28>").delay(.2).delaysync(3/16).delayfeedback(.35).orbit(6)

// The tune bends into each note, the way a slide command does.
lead: note(`<[b5@4 ~ g5 e5@2] [f#5@3 g5@3 b5@2] [bb5@3 d6@3 g5@2] [a5@4 f5@2 d5@2]
  [e6@3 d6 b5@2 g5@2] [f#5@2 a5@2 g5@2 e5@2] [d6@3 bb5@3 a5@2] [f5@3 a5@3 c6@2]>`)
  .s("pulse").pw(sine.range(.18, .5).slow(4)).penv(-3).pattack(.05).vib("6:.2")
  .attack(.005).decay(.2).sustain(.6).release(.15).lpf(slider(4600, 800, 9000))
  .delay(.45).delaysync(3/16).delayfeedback(.45).room(.3).gain(.5).mask("<0!16 1!16>").orbit(4)

bass: note("e1").struct("<[x ~ x x ~ x ~ x ~ x x ~ x ~ x x] [x ~ x ~ x x ~ x x ~ x ~ x x ~ x]>")
  .add(note(move)).add(note("<[0 0 0 12] [0 12 0 0]>*2"))
  .s("sawtooth").lpf(sine.range(260, 1100).slow(16)).lpenv(2).lpdecay(.12).lpq(8).ftype("ladder")
  .distort("1:.5").decay(.16).sustain(.4).release(.04).gain(.85).mask("<0!8 1!16 0!4 1!4>").orbit(3)

// Strings that hold the top of the chord.
pads: note("[b3,e4,g4]").add(note(move)).add(note("<0!3 12>/4"))
  .wide(.5).attack(.25).release(.6).lpf("<1100!8 2600!8>").room(.7).roomsize(6).gain(.5).orbit(5)

kick: s("<[bd ~ bd ~ ~ ~ ~ ~ ~ ~ bd bd ~ ~ ~ ~] [bd ~ bd ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ bd ~]>").bank("EmuSP12")
  .crush(9).gain(1).pump("3:5", .45).mask("<0!4 1!20 0!4 1!4>").orbit(1)
hats: stack(
  s("<[~ ~ ~ ~ sd ~ ~ sd ~ sd ~ ~ sd ~ ~ sd] [~ ~ ~ ~ sd ~ ~ sd ~ sd ~ ~ ~ ~ sd ~]>").gain("[.24 .24 .24 .24 .9 .24 .24 .3 .24 .36 .24 .24 .9 .24 .7 .34]"),
  s("hh*8").gain("[.42 .26]*4"),
  s("oh").struct("<~!3 [~!7 x]>").gain(.4),
  s("<~!7 [~ ~ ~ sd*4]>").gain("[1 1 1 [.3 .45 .6 .8]]")
).bank("EmuSP12").crush(9).room(.12).mask("<0!4 1!20 0!2 1!6>").orbit(2)
