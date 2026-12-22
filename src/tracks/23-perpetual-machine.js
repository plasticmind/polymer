// Perpetual machine / piano trance / 142 bpm
// One engine of sixteenths that never stops.
// 1 to 16: the engine and the tune. 17: the groove. 25: the song. 33: the climb. 41 to 56: the drop.
// Each section starts under the one before it, and leaves after the next one has begun.
setcpm(142/4)
faders({ kick: 0.8, drums: 2.3, bass: 1.7, lead: 1.3, pads: 1.2, fx: 1.5 })
evolve({ form: 56, harmony: 0, notes: 0, thin: 0, lead: .4 })

const piano = (x) => x.s("triangle").fm(2.2).fmh(1).fmdecay(.09).fmsustain(.12).attack(.002).decay(.32).sustain(.08).release(.12)

// The tune. Each note is answered an octave lower, the way two hands pass it back and forth.
const tune = note("<[f#5 f#4 a5 a4 f#5 f#4 g5 g4 e5 e4 d5 d4 b4 b3 d5 d4] [a4 a3 a3 a3 b4 b3 b3 b3 f#5 f#4 f#4 f#4 f#5 f#4 d4 f#4] [f#5 f#4 a5 a4 f#5 f#4 g5 g4 e5 e4 d5 d4 b4 b3 d5 d4] [b4 b3 a4 a3 e4 e3 g4 g3 e4 e3 d4 d3 b3 d4 e4 d5]>")
const harmony = note("<[e3,b3,d4,f#4] [[a2,e3,g3,b3] [b2,f#3,a3,d4]] [e3,b3,d4,f#4] [[c3,g3,b3,e4] [d3,a3,b3,d4]]>")

lead: stack(
  piano(tune.add(note("[0,12]"))).lpf("<0!4 1500!4 2400!4 4000!4 5200!8 0!32>").gain("<0!4 .4!4 .5!8 .55!8 0!32>").mask("<0!4 1!20 0!32>"),
  // The song in the middle: a tune on the beats, and its own chord in between. Bm7 Em7, A D, G Em7, F#m7 Bm7.
  piano(note(`<[d5 f#4 b4 f#4 f#5 f#4 b4 f#4 e5 g4 b4 g4 b4 e4 g4 e4] [c#5 e4 a4 e4 e5 e4 a4 e4 d5 f#4 a4 f#4 a4 d4 f#4 d4]
    [b4 d4 g4 d4 d5 d4 g4 d4 g5 g4 b4 g4 e5 g4 b4 g4] [c#5 e4 a4 e4 a4 c#4 e4 c#4 b4 d4 f#4 d4 d5 f#4 b4 f#4]>`).add(note("<0!4 [0,12]!4>")))
    .lpf(5000).gain(.6).mask("<0!24 1!8 0!24>"),
  // Its first bar stays behind, an echo that sinks into the low notes.
  piano(note("[d5 f#4 b4 f#4 f#5 f#4 b4 f#4 d5 f#4 b4 f#4 b4 d4 f#4 d4]")).lpf("<3600 2200 1400 900>").gain("<.5 .4 .3 .2>").mask("<0!32 1!4 0!20>"),
  note("<[b3 f#3 d3 a3 b3 f#3 d3 a3 d4 g3 e3 c#4 a3 b3 c#4 g3] [e4 a3 f#3 d4 b3 d4 f#4 b3 e4 b3 g4 d4 a3 d4 a4 e4] [b4 f#4 d4 a4 d5 g4 e4 c#5 e5 a4 f#4 d5 b4 d5 f#5 a4] [a5 d5 b4 g5 e5 g5 b5 d5 d6 e5 d5 e4 g4 d5 e5 g5]>")
    .s("supersaw").unison(5).detune(.16).decay(.14).sustain(.3).release(.06)
    .lpf("<0!36 900 1700 3200 6000 0!16>").gain("<0!36 .5 .6 .75 .9 0!16>").mask("<0!36 1!4 0!16>"),
  // The drop.
  tune.add(note("<[0,-12]!8 [0,12]!8>")).s("supersaw").unison(5).detune(.15).spread(.6)
    .decay(.16).sustain(.45).release(.07).lpf("<0!40 5200!8 7500!6 4200 1900>").gain("<0!40 .78!14 .7 .55>").mask("<0!40 1!16>")
).room(.55).roomsize(6).delay(.2).delaysync(3/16).orbit(4)

// The engine: one repeated note, with small bell chords on top.
fx: stack(
  note("<e5*16 [[f#5,g5,b5] e5 [b4,d5] e5]*4 [[f#5,g5,b5] e5 [b4,d5] e5]*4 [[f#5,g5,b5] e5 d5 e5 [f#5,g5,b5] e5 [f#5,a5,c#6,e6] e5]*2>")
    .lpf("<700 1000 1400 2000 2600!12 3200!24 4800!14 2600 1100>").gain("[.8 .5 .6 .5]*4").velocity("<.5 .6 .7 .8 .7!20 0!16 .6!16>").mask("<1!24 0!16 1!16>"),
  // The engine fades under the song.
  note("e5*16").lpf("<2000 1100>").gain("[.8 .5 .6 .5]*4").velocity("<.4 .18>").mask("<0!24 1!2 0!30>"),
  // Then it comes back low, still under the song, and starts to boil.
  note(`<~!28 [b2*8 e3*8] [a2*8 d3*8] [g2*8 e3*8] [f#2*8 b2*8]
    b2*16 b2*16 [b2,b3]*16 [b2,b3]*16 [[b2,b3]*8 [a2,a3]*8] [[b2,b3]*8 [e3,e4]*8] [[b2,b3]*4 [a2,a3]*4 [d3,d4]*4 [b2,b3]*4] [[c3*12]@3 ~] ~!16>`)
    .lpf("<0!28 300 340 400 460 560 700 900 1150 1500 2000 2600 3200 0!16>").gain("<0!28 .16 .22 .28 .34 .42 .5 .56 .62 .6 .55 .5 .45 0!16>").mask("<0!28 1!12 0!16>"),
  // Air that rises into the groove, and again into the drop.
  s("white*16").hpf(saw.rangex(900, 6000).slow(2)).gain(saw.range(0, .13).slow(2)).mask("<0!14 1!2 0!22 1!2 0!16>")
).s("square").decay(.08).sustain(.05).release(.04).pan(sine.range(.35, .65)).room(.4).orbit(6)

pads: stack(
  harmony.s("supersaw").unison(5).detune(.18).attack(.3).release(.4).lpf("<500!4 800!4 1100!8 0!24 2800!8 4200!6 2200 900>")
    .gain("<.12!4 .16!4 .2!8 0!24 .42!14 .32 .18>").mask("<1!16 0!24 1!16>"),
  // The rhythm of the stamping chords, heard first through the wall.
  harmony.struct("[x ~ ~ ~ x ~ x ~]*2").s("supersaw").unison(4).detune(.2).decay(.14).sustain(.12).release(.08)
    .lpf("<0!12 500 750 1050 1400 0!40>").gain("<0!12 .22 .32 .42 .5 0!40>").mask("<0!12 1!4 0!40>"),
  // A held chord that joins the opening, the groove, and the song.
  note("<[g2,d3,a3,b3] [[g2,d3,a3,b3] [b2,f#3,a3,d4]]>").s("supersaw").unison(5).detune(.2).attack(.3).release(.5)
    .lpf("<1100!6 1000 900>").gain("<.2!6 .26 .32>").mask("<0!16 1!8 0!32>"),
  // Stamping chords, as a groove.
  note("<[[g2,d3,a3,b3,d4] ~ ~ ~ [g2,d3,a3,b3,d4] ~ [d3,a3,c#4,e4] ~]*2 [[g2,d3,a3,b3,d4] ~ ~ ~ [g2,d3,a3,b3,d4] ~ [d3,a3,c#4,e4] ~ [b2,f#3,d4,f#4] ~ [e3,b3,e4,g4] ~ [d3,a3,f#4,a4] ~ [f#3,c4,e4,b4] ~]>")
    .s("supersaw").unison(4).detune(.2).decay(.14).sustain(.12).release(.08).lpf("<1500 1800 2200 2600!3 1800 1000>").gain("<.52 .55 .58 .62!3 .5 .34>").mask("<0!16 1!8 0!32>"),
  note("<[[b2,f#3,a3,d4] [e3,g3,b3,d4]] [[a2,e3,a3,c#4] [d3,f#3,a3,d4]] [[g2,d3,g3,b3] [e3,g3,b3,d4]] [[f#3,a3,c#4,e4] [b2,f#3,a3,d4]]>").s("supersaw").unison(5).detune(.2).attack(.25).release(.5)
    .lpf("<900!4 1500!2 1100 800>").gain(.36).mask("<0!24 1!8 0!24>"),
  note("<[b2,f#3,b3]!4 [[b2,f#3,a3,d4] [a2,e3,g3,c#4]] [[b2,f#3,a3,d4] [e3,g3,b3,d4]] [[b2,f#3,a3,d4] [a2,e3,g3,c#4] [d3,f#3,a3,d4] [b2,f#3,a3,d4]] [[c3,g3,d4,e4]@3 ~]>").s("supersaw").unison(5).detune(.22).attack(.05).release(.1)
    .lpf("<750 800 950 1200 1600 2200 3000 4200>").gain(.36).mask("<0!32 1!8 0!16>")
).room(.6).orbit(5)

bass: stack(
  stack(
    note("<e2 [a1 b1] e2 [c2 d2]>").mask("<0!8 1!8 0!24 1!16>"),
    note("<g1 [g1 b1]>").mask("<0!16 1!8 0!32>")
  ).struct("[~ x x x]*4").add(note("[0 0 0 12]*4")).lpf("<350!12 420 520 650 800 1000!6 650 380 1000!16 1300!14 700 350>").lpenv(2).lpdecay(.08).lpq(3)
    .decay(.12).sustain(.3).velocity("<.4!12 .5 .57 .64 .72 .8!6 .65 .5 .8!16 1!14 .8 .5>"),
  // Long notes carry the song and the climb.
  note("<[b1 e2] [a1 d2] [g1 e2] [f#1 b1]>").attack(.06).release(.2).lpf(320).velocity(.42).mask("<0!24 1!8 0!24>"),
  note("<b1 b1 b1 b1 [b1 a1] [b1 e2] [b1 a1 d2 b1] [c2@3 ~]>").attack(.06).release(.2).lpf("<320!4 380 460 560 700>").velocity(.42).mask("<0!32 1!8 0!16>")
).s("sawtooth").orbit(3)

kick: s("bd:1*4").bank("RolandTR909").lpf("<240!12 450 900 1800 3600 7000 9000!5 1200 350 9000!12 260 400 700 1200 9000!14 1400 350>")
  .gain("<.3!12 .42 .5 .58 .66 .72!6 .55 .4 .5!12 .3 .4 .5 .6 1!14 .7 .4>")
  .pump("3:5", .75).mask("<0!8 1!16 0!12 1!20>").orbit(1)
hats: stack(
  s("hh*16").gain("[.14 .3 .5 .3]*4").velocity("<0!12 .4 .55 .7 .85 1!6 .7 .4 0!4 .12 .16 .2 .24 .3 .36 .42 .5 .6 .7 .8 .9 1!14 .7 .35>").mask("<0!12 1!12 0!4 1!28>"),
  s("[~ oh:1]*4").gain(.45).velocity("<0!14 .25 .4 .6 .8 1!4 .6 0!17 1!14 .6 0>").clip(.5).mask("<0!14 1!9 0!17 1!15 0>"),
  s("~ cp ~ cp").gain(.5).velocity("<0!16 .5 .7 1!4 .6 0!17 1!15 0>").room(.3).mask("<0!16 1!7 0!17 1!15 0>"),
  // A short pickup into the groove, and a long roll into the drop.
  s("<~!3 [~!3 sd*4]>").gain("[.1 .1 .1 [.12 .18 .25 .32]]").mask("<0!12 1!4 0!40>"),
  s("<sd*4 sd*8 sd*16 [sd*24@3 ~]>").gain("<.12 .2 .28 .36>").mask("<0!36 1!4 0!16>"),
  s("cr").struct("<x ~!7>").gain("<.2!40 .4!16>").mask("<0!16 1!8 0!16 1!16>")
).bank("RolandTR909").orbit(2)
