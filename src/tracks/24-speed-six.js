// Speed six / demoscene techno / 125 bpm
// Speed 6, tempo 125: where every tracker song began. Four channels of melody, and an echo made by hand.
setcpm(125/4)
faders({ kick: 1, drums: 2.2, bass: 2.6, lead: 2.2, pads: .8, fx: 2 })
evolve({ form: 32, harmony: 0, key: 0, notes: .4, lead: .5 })

// A tracker had no echo unit. You copied the channel three rows down, turned it low, and panned it away.
const echo = register('echo3', (pat) => stack(pat, pat.late(3/16).velocity(.42).pan(.78), pat.late(6/16).velocity(.2).pan(.22)))

// Plain triads: Cm, Ab, Eb, Bb, then Cm, Ab, Fm, and the G that pulls it home.
let chords = `<[c4,eb4,g4,c5] [c4,eb4,ab4,c5] [bb3,eb4,g4,bb4] [bb3,d4,f4,bb4]
  [c4,eb4,g4,c5] [c4,eb4,ab4,c5] [c4,f4,ab4,c5] [b3,d4,g4,b4]>`

// The echo rings into the next bar, so each phrase ends on a note that fits both chords.
lead: note(`<[g5@3 c6@3 eb6@2] [c6@3 ab5@2 eb5@3] [g5@3 eb5@2 bb5@3] [d6@3 f5@2 bb5@3]
  [eb6@3 g5@2 c6@3] [ab5@3 eb6@2 c6@3] [c6@3 ab5@2 f5@3] [b5@3 d6@2 g5@3]>`)
  .s("supersaw").unison(3).detune(.12).spread(.4)
  .penv(-2).pattack(.03).vib("5.5:.18").attack(.006).decay(.25).sustain(.55).release(.12)
  .lpf(slider(5200, 900, 9000)).lpq(1).gain(.5).echo3().room(.25)
  .mask("<0!16 1!16>").orbit(4)

// The arpeggio carries the tune until the lead arrives. The second voice is the old trick for a chord on one channel.
fx: stack(
  note(chords).arp("[0 1 2 3 2 1 2 3]*2").add(note(12)).s("pulse").pw(.25)
    .decay(.09).sustain(.12).release(.04).crush(8)
    .lpf(drift(16).range(1500, 6500)).gain("[.42 .26 .34 .26]*4").pan(sine.slow(4).range(.3, .7)),
  note(chords).arp("[0 1 2]*16").add(note(24)).s("square").decay(.04).sustain(.3).release(.01).crush(7)
    .mask("[1 0 0 1 0 0 1 0]").mask("<0!15 1 0!15 1>").gain(.2)
).delay(.25).delaysync(3/16).delayfeedback(.35).orbit(6)

bass: note("<c2 ab1 eb2 bb1 c2 ab1 f1 g1>").struct("x*16").add(note("[0 0 12 0 0 12 0 12 0 0 12 0 12 0 7 12]"))
  .s("sawtooth").lpf(slider(620, 150, 2600)).lpenv(2.4).lpdecay(.09).lpsustain(.1).lpq(5).ftype("ladder")
  .decay(.12).sustain(.3).release(.03).gain("[.9 .62 .8 .62]*4").mask("<0!4 1!20 0!4 1!4>").orbit(3)

pads: note(chords).s("supersaw").unison(5).detune(.2).spread(.8).attack(.12).release(.5)
  .lpf(perlin.range(900, 2800).slow(8)).room(.6).roomsize(5).gain(.45).orbit(5)

kick: s("bd*4").bank("RolandTR909").gain(.95).mask("<0!8 1!16 0!4 1!4>").pump("3:5:6", .55).orbit(1)
hats: stack(
  s("~ sd ~ sd").gain(.7).room(.15),
  s("[~ oh]*4").gain(.36).decay(.12),
  s("hh*16").gain("[.3 .14 .22 .14]*4"),
  s("[~ ~ ~ sd] [~ ~ sd ~] [~ ~ ~ sd] [~ sd ~ sd]").gain(.24),
  s("<~!7 [~ ~ sd*2 sd*4]>").gain("[.3 .4 .5 .7]"),
).bank("RolandTR909").crush(10).mask("<0!8 1!16 0!2 1!6>").orbit(2)
