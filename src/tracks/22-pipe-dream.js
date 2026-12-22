// Pipe dream / organ trance / 138 bpm
// Bach's Toccata and Fugue in D minor, on a pipe organ that learns to dance.
// Bars 1 to 8: the toccata. 9 to 24: the fugue. 25 to 32: the storm. 33 to 48: everything at once.
setcpm(138/4)
faders({ kick: 0.8, drums: 2.3, bass: 1.7, lead: 1.2, pads: 1.2, fx: 1.4 })
evolve({ form: 48, harmony: 0, notes: 0, thin: 0, lead: .5 })

// Four ranks of pipes on every key.
const organ = (x) => x.add(note("0,12,19,24")).s("triangle").attack(.012).release(.25).fm(.5).fmh(2)

lead: stack(
  // The famous call, three times, each an octave lower. Then again in the storm.
  // The rhythm is Bach's, with a 64th in the score as a sixteenth here: the run is quick, then its last two notes broaden.
  organ(note(`<[a5 g5 a5@6 ~@2 g5 f5 e5 d5 c#5@2] [d5 ~@3]
    [a4 g4 a4@6 ~@2 e4@2 f4@2 c#4@2] [d4 ~@3]
    [a3 g3 a3@6 ~@2 g3 f3 e3 d3 c#3@2] [d3 ~@3] ~ ~>`))
    .gain("<.24!24 .32!24>").mask("<1!8 0!16 1!8 0!16>"),
  // The call becomes the hook, and steps down through the keys.
  note(`<[[a5 g5] a5@7] [[g5 f5] g5@7] [[g5 f5] g5@4 e5@3] [[f5 e5] f5@4 c5@3]
    [[f5 e5] f5@7] [[e5 d5] e5@4 bb4@3] [~@6 g5 f5 e5 d5 c#5@2 e5@4] [c#5@2 e5@2 a5@4]>`)
    .add(note("0,-12")).s("supersaw").unison(5).detune(.14).spread(.6).attack(.01).release(.2)
    .lpf("<3800!8 6500!8>").vib(5).vibmod(.08).delay(.3).delaysync(3/16).gain(.7).mask("<0!32 1!16>")
).room(.9).roomsize(10).orbit(4)

// The fugue: one line of sixteenths that sounds like two, because every other note stays on A.
fx: stack(
  note("<[<d4 d4 ~ d4> a4 g4 a4 f4 a4 e4 a4 d4 a4 c#4 a4 d4 a4 e4 a4] [f4 a4 a3 a4 b3 a4 c#4 a4 d4 a4 c#4 a4 d4 a4 e4 a4] [f4 d5 c5 d5 bb4 d5 a4 d5 g4 d5 f#4 d5 g4 d5 a4 d5] [e5 a4 d5 a4 c#5 a4 bb4 a4 a4 a4 g4 a4 f4 a4 e4 a4]>")
    .add(note("<0!8 [0,12]!8>")).lpf("<0!8 900!4 1500!4 2400!4 3800!4 0!24>").gain(.6).mask("<0!8 1!16 0!24>"),
  // In the drop, the same trick runs through all eight chords.
  note("<[d5 a4 f4 a4]*4 [d5 bb4 g4 bb4]*4 [e5 c5 g4 c5]*4 [f5 c5 a4 c5]*4 [f5 d5 bb4 d5]*4 [e5 bb4 g4 bb4]*4 [e5 c#5 a4 c#5]*4 [g5 e5 c#5 e5]*4>")
    .lpf(slider(3600, 800, 8000)).gain(.42).mask("<0!32 1!16>")
).s("square").decay(.11).sustain(.15).release(.05).delay(.25).delaysync(3/16).room(.5)
  .pan(sine.range(.3, .7).slow(2)).orbit(6)

pads: stack(
  // A pedal note, then a diminished chord stacks up one pipe at a time and falls into D major.
  organ(note("<~!6 [[d2,c#3] [d2,c#3,e3] [d2,c#3,e3,g3] [d2,c#3,e3,g3,bb3]] [[d2,c#3,e3,g3,bb3,c#4,e4]@2 [d2,a2,d3,f#3,a3,d4]@2]>"))
    .gain("<.15!24 .2!24>").mask("<1!8 0!16 1!8 0!16>"),
  note("<[d3,f3,a3] [d3,f3,a3] [d3,g3,bb3] [c#3,g3,a3]>").struct("<[x ~ ~ x ~ ~ x ~] [~ x ~ ~ x ~ x ~]>")
    .s("supersaw").unison(4).detune(.2).decay(.18).sustain(.1).release(.15).lpf("<700!8 1000!8 1700!8 700!24>")
    .gain("<0!12 .3!4 .42!8 0!24>").mask("<0!12 1!12 0!24>"),
  // Down a fifth, up a fourth, eight times, back to where it began.
  note("<[d3,a3,d4,f4] [g2,g3,bb3,d4] [c3,g3,c4,e4] [f2,a3,c4,f4] [bb2,f3,bb3,d4] [e3,g3,bb3,e4] [a2,g3,a3,c#4] [a2,e3,a3,c#4]>")
    .s("supersaw").unison(5).detune(.2).attack(.02).release(.2).lpf("<2600!8 4400!8>").gain(.4).mask("<0!32 1!16>")
).room(.7).roomsize(8).orbit(5)

bass: stack(
  note("<d2 [d2 a1] g1 a1>").mask("<0!8 1!16 0!24>"),
  note("<d2 g1 c2 f1 bb1 e2 a1 a1>").mask("<0!32 1!16>")
).struct("[~ x x x]*4").s("sawtooth").lpf("<300!12 500!4 800!4 1100!12 1200!16>").lpenv(2).lpdecay(.09).lpq(3)
  .decay(.13).sustain(.3).velocity("<.4!12 .55!4 .8!8 1!24>").orbit(3)

kick: s("bd:1*4").bank("RolandTR909").lpf("<0!8 260!4 900!4 9000!32>").gain("<.3!12 .45!4 .7!8 1!24>")
  .pump("3:5", .75).mask("<0!8 1!15 0!9 1!16>").orbit(1)
hats: stack(
  s("[~ oh:1]*4").gain(.45).clip(.5).mask("<0!16 1!7 0!9 1!16>"),
  s("hh*16").gain("[.14 .3 .5 .3]*4").mask("<0!12 1!11 0!9 1!16>"),
  s("~ cp ~ cp").gain(.5).room(.3).mask("<0!16 1!7 0!9 1!16>"),
  s("sd*16").gain(saw.range(.04, .4).slow(4)).mask("<0!28 1!4 0!16>"),
  s("cr").struct("<x ~!7>").gain(.4).mask("<0!16 1!8 0!8 1!16>")
).bank("RolandTR909").orbit(2)
