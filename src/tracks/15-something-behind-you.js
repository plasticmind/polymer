// Something behind you / lo-fi chiptune / 112 bpm
// It turned out to be friendly. A sunny tune on an old handheld with tired batteries.
setcpm(112/4)
evolve({ form: 32, harmony: 0, notes: .4, lead: .5 })
faders({ kick: 1.5, drums: 2.6, bass: 1.5, lead: 2.8, pads: .95, fx: 3 })

// D major, one chord per bar. Bar 7 borrows its glow from the raised fourth, C# over G.
let chords = "<[d4,f#4,a4,e5] [c#4,e4,a4,b4] [d4,f#4,a4,c#5] [b3,d4,f#4,a4] [b3,d4,f#4,g4] [a3,d4,e4,f#4] [b3,d4,f#4,c#5] [[a3,d4,e4,g4] [a3,c#4,e4,g4]]>"

// The tune: two buzzing pulses, slightly out of tune with each other.
lead: note(`<[a5 ~ f#5 a5 ~ b5 a5 ~] [e5 ~ ~ c#5 e5 ~ a5 ~]
  [f#5 ~ d5 f#5 ~ a5 f#5 ~] [b4 ~ d5 ~ f#5@2 e5 d5]
  [g5 ~ e5 g5 ~ b5 g5 ~] [a5 ~ f#5 ~ d5 ~ e5 f#5]
  [d6 ~ c#6 b5 ~ a5 f#5 ~] [e5@3 ~ c#5 d5 e5 ~]>`)
  .worn(.3).superimpose(x => x.add(note(.14)).pan(.75))
  .s("pulse").pw("<.25 .125>/8").attack(.004).decay(.22).sustain(.35).release(.12)
  .lpf(slider(5200, 800, 9000)).delay(.3).delaysync(3/16).delayfeedback(.4).room(.3)
  .mask("<0!8 1!24>").gain(.42).orbit(4)

// A rolling arpeggio through the same chords.
fx: stack(
  note(chords).arp("[0 1 2 3 1 2 3 2]*2").add(note(12)).worn(.2)
    .s("square").decay(.09).sustain(.08).release(.05).crush(6)
    .lpf(drift(16).range(1800, 6000)).pan(sine.slow(4).range(.25, .75))
    .gain("[.3 .2 .24 .2]*4"),
  // A little fanfare every four bars, like a door that opens.
  note("<~!3 [d6 f#6 b6 d7 ~!4] ~!3 [a5 c#6 e6 a6 ~!4]>")
    .s("triangle").decay(.2).sustain(0).crush(7).gain(.4).mask("<0!8 1!24>")
).delay(.25).delaysync(3/16).delayfeedback(.45).room(.4).orbit(6)

// Warm chords from a stretched tape.
pads: note(chords).worn(.7).s("supersaw").unison(5).detune(.28).spread(.9)
  .attack(.08).release(.5).lpf(perlin.range(1400, 3600).slow(8)).crush(8)
  .room(.6).roomsize(5).gain(.5).orbit(5)

bass: note("<d2 c#2 b1 g1 e2 f#2 g1 a1>").struct("x ~ x x ~ x x x").add(note("0 0 12 0 0 12 0 12"))
  .s("square").lpf(900).lpenv(1.5).lpdecay(.1).lpq(3).crush(9)
  .decay(.18).sustain(.4).gain(.8).mask("<0!4 1!20 0!4 1!4>").orbit(3)

kick: s("bd ~ ~ bd ~ bd ~ ~").bank("RolandTR707").crush(8).gain(.95)
  .mask("<0!8 1!16 0!4 1!4>").pump("5:6", .45).orbit(1)
hats: stack(
  s("~ sd ~ sd").gain(.6).room(.15),
  s("hh*8").gain("[.22 .4]*4").pan(.6),
  s("<~!3 [~!3 cp]>").gain(.4).room(.3)
).bank("RolandTR707").crush(7).mask("<0!8 1!16 0!2 1!6>").orbit(2)
