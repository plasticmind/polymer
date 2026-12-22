// Pipe dream / organ trance / 138 bpm
// Bach's Toccata and Fugue in D minor, on a pipe organ that learns to dance.
// 1 to 8: the toccata. 9 to 28: the fugue, and the beat fades up under it. 29 to 32: the beat sinks, and the organ rises.
// 33 to 40: the storm. 41 to 56: everything at once. 57 to 64: the machine winds down, and the organ leads back to the start.
setcpm(138/4)
faders({ kick: 0.8, drums: 2.3, bass: 1.7, lead: 1.2, pads: 1.2, fx: 1.4 })
evolve({ harmony: 0, notes: 0, thin: 0, lead: .5 })

// Four ranks of pipes on every key.
const organ = (x) => x.add(note("0,12,19,24")).s("triangle").attack(.012).release(.25).fm(.5).fmh(2)
// The call becomes a hook, and steps down through the chords.
const hook = note(`<[[a5 g5] a5@7] [[g5 f5] g5@7] [[g5 f5] g5@4 e5@3] [[f5 e5] f5@4 c5@3]
    [[f5 e5] f5@7] [[e5 d5] e5@4 bb4@3] [~@6 g5 f5 e5 d5 c#5@2 e5@4] [c#5@2 e5@2 a5@4]>`)

lead: stack(
  // The famous call, three times, each an octave lower. Then again in the storm.
  // The rhythm is Bach's, with a 64th in the score as a sixteenth here: the run is quick, then its last two notes broaden.
  organ(note(`<[a5 g5 a5@6 ~@2 g5 f5 e5 d5 c#5@2] [d5 ~@3]
    [a4 g4 a4@6 ~@2 e4@2 f4@2 c#4@2] [d4 ~@3]
    [a3 g3 a3@6 ~@2 g3 f3 e3 d3 c#3@2] [d3 ~@3] ~ ~>`))
    .gain("<.24!32 .32!32>").mask("<1!8 0!24 1!8 0!24>"),
  hook.add(note("0,-12")).s("supersaw").unison(5).detune(.14).spread(.6).attack(.01).release(.2)
    .lpf("<0!40 3800!8 6500!8 4500 3000 1900 1100 0!4>").vib(5).vibmod(.08).delay(.3).delaysync(3/16)
    .gain("<0!40 .7!16 .62 .54 .44 .32 0!4>").mask("<0!40 1!20 0!4>"),
  // The organ takes the hook back.
  organ(hook).gain("<0!58 .07 .11 .15 .18 .2 .2>").mask("<0!58 1!6>")
).room(.9).roomsize(10).orbit(4)

// The fugue: one line of sixteenths that sounds like two, because every other note stays on A.
fx: stack(
  note("<[<d4 d4 ~ d4> a4 g4 a4 f4 a4 e4 a4 d4 a4 c#4 a4 d4 a4 e4 a4] [f4 a4 a3 a4 b3 a4 c#4 a4 d4 a4 c#4 a4 d4 a4 e4 a4] [f4 d5 c5 d5 bb4 d5 a4 d5 g4 d5 f#4 d5 g4 d5 a4 d5] [e5 a4 d5 a4 c#5 a4 bb4 a4 a4 a4 g4 a4 f4 a4 e4 a4]>")
    .add(note("<0!20 [0,12]!12 0!32>"))
    .lpf("<0!8 600 700 800 900 1050 1200 1400 1600 1900 2200 2600 3000 3400 3800!7 2600 1700 1100 700 0!32>")
    .gain("<0!8 .4 .46 .52 .56 .6!16 .55 .48 .4 .3 0!32>").mask("<0!8 1!24 0!32>"),
  // In the drop, the same trick runs through all eight chords.
  note("<[d5 a4 f4 a4]*4 [d5 bb4 g4 bb4]*4 [e5 c5 g4 c5]*4 [f5 c5 a4 c5]*4 [f5 d5 bb4 d5]*4 [e5 bb4 g4 bb4]*4 [e5 c#5 a4 c#5]*4 [g5 e5 c#5 e5]*4>")
    .lpf("<0!40 3600!16 2900 2300 1800 1400 1100 900 700 550>").gain("<0!40 .42!16 .4 .38 .36 .33 .3 .25 .18 .1>").mask("<0!40 1!24>"),
).s("square").decay(.11).sustain(.15).release(.05).delay(.25).delaysync(3/16).room(.5)
  .pan(sine.range(.3, .7).slow(2)).orbit(6)

pads: stack(
  // A pedal note, then a diminished chord stacks up one pipe at a time and falls into D major.
  organ(note("<~!6 [[d2,c#3] [d2,c#3,e3] [d2,c#3,e3,g3] [d2,c#3,e3,g3,bb3]] [[d2,c#3,e3,g3,bb3,c#4,e4]@2 [d2,a2,d3,f#3,a3,d4]@2]>"))
    .gain("<.15!32 .2!32>").mask("<1!8 0!24 1!8 0!24>"),
  // The organ stays for four bars as the fugue begins, and comes back for four bars as the beat sinks.
  organ(note("<[d2,a2,d3,f3] [d2,a2,d3,f3] [g2,d3,g3,bb3] [a2,e3,g3,c#4]>")).attack(.15).release(.6)
    .gain("<0!8 .12 .1 .08 .05 0!16 .05 .08 .12 .15 0!32>").mask("<0!8 1!4 0!16 1!4 0!32>"),
  // Low strings under the second call, so that the room never empties.
  note("<[d2,a2,d3]!6 [d2,d3]!2>").s("supersaw").unison(4).detune(.18).attack(.4).release(.6)
    .lpf("<300 330 370 420 500 600 750 950>").gain("<.3!4 .34 .38 .42 .46>").mask("<0!32 1!8 0!24>"),
  note("<[d3,f3,a3] [d3,f3,a3] [d3,g3,bb3] [c#3,g3,a3]>").struct("<[x ~ ~ x ~ ~ x ~] [~ x ~ ~ x ~ x ~]>")
    .s("supersaw").unison(4).detune(.2).decay(.18).sustain(.1).release(.15)
    .lpf("<0!14 450 520 600 700 850 1000 1200 1400 1600 1700!5 1200 800 500 0!33>")
    .gain("<0!14 .16 .2 .25 .29 .33 .37 .4 .42!7 .34 .25 .15 0!33>").mask("<0!14 1!17 0!33>"),
  // Down a fifth, up a fourth, eight times, back to where it began.
  note("<[d3,a3,d4,f4] [g2,g3,bb3,d4] [c3,g3,c4,e4] [f2,a3,c4,f4] [bb2,f3,bb3,d4] [e3,g3,bb3,e4] [a2,g3,a3,c#4] [a2,e3,a3,c#4]>")
    .s("supersaw").unison(5).detune(.2).attack(.02).release(.2)
    .lpf("<0!40 2600!8 4400!8 3200 2300 1700 1200 900 700 550 450>").gain("<0!40 .4!16 .38 .36 .34 .31 .27 .22 .16 .1>").mask("<0!40 1!24>"),
  // The last four chords, on the organ. The A7 at the end wants the call.
  organ(note("<~!4 [bb2,f3,bb3,d4] [e3,g3,bb3,e4] [a2,g3,a3,c#4] [a2,e3,a3,c#4]>")).attack(.15).release(.5)
    .gain("<0!60 .07 .11 .14 .16>").mask("<0!60 1!4>")
).room(.7).roomsize(8).orbit(5)

bass: stack(
  note("<d2 [d2 a1] g1 a1>").struct("[~ x x x]*4").mask("<0!12 1!19 0!33>"),
  note("<d2 g1 c2 f1 bb1 e2 a1 a1>").struct("[~ x x x]*4").mask("<0!40 1!20 0!4>")
).s("sawtooth").lpf("<0!12 200 230 260 300 350 420 500 600 720 850 1000 1100!5 800 450 250 0!9 1200!16 1000 700 450 280 0!4>").lpenv(2).lpdecay(.09).lpq(3)
  .decay(.13).sustain(.3).velocity("<0!12 .3 .34 .38 .42 .46 .5 .55 .6 .66 .72 .8!6 .65 .5 .35 0!9 1!16 .85 .7 .55 .4 0!4>").orbit(3)

// A far-off thud at first. It takes eight bars to come into the room, and four to leave it.
kick: s("<~!12 bd:1*4!20 [bd:1 ~ ~ ~]!4 bd:1*4!3 [bd:1 bd:1 bd:1 ~] bd:1*4!20 [bd:1 ~ ~ ~]!3 ~>").bank("RolandTR909")
  .lpf("<9000!12 200 230 270 320 400 520 700 1000 1700 3000 5500 9000!5 3000 1100 450 240 200!4 260 400 650 1000 9000!16 5000 1800 650 280 200!4>")
  .gain("<0!12 .22 .26 .3 .34 .39 .44 .5 .56 .62 .68 .74 .8!5 .66 .52 .4 .3 .28!4 .34 .42 .5 .58 1!16 .85 .68 .5 .36 .28 .24 .2 0>")
  .pump("3:5", .75).orbit(1)
hats: stack(
  s("hh*16").gain("[.14 .3 .5 .3]*4").velocity("<0!16 .2 .3 .4 .5 .65 .8 .9 1!5 .8 .55 .3 .12 0!4 .1 .15 .2 .25 1!16 .8 .6 .4 .25 .15 .08 0!2>").mask("<0!16 1!16 0!4 1!26 0!2>"),
  s("[~ oh:1]*4").gain(.45).velocity("<0!20 .3 .5 .7 .85 1!4 .6 .3 0!10 1!16 .7 .4 0!6>").clip(.5).mask("<0!20 1!10 0!10 1!18 0!6>"),
  s("~ cp ~ cp").gain(.5).velocity("<0!22 .5 .7 1!4 .6 0!11 1!16 .7 .5 0!6>").room(.3).mask("<0!22 1!7 0!11 1!18 0!6>"),
  s("sd*16").gain(saw.range(.03, .38).slow(4)).mask("<0!36 1!4 0!24>"),
  s("cr").struct("<x ~!7>").gain(.35).mask("<0!40 1!16 0!8>")
).bank("RolandTR909").orbit(2)
