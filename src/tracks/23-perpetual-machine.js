// Perpetual machine / piano trance / 142 bpm
// The Toccata from Ravel's Le Tombeau de Couperin (1917): one engine of sixteenths that never stops.
// 1 to 16: the engine and the tune. 17: the groove. 25: the song. 33: the climb. 41 to 56: the drop.
setcpm(142/4)
faders({ kick: 0.8, drums: 2.3, bass: 1.7, lead: 1.3, pads: 1.2, fx: 1.5 })
evolve({ form: 56, harmony: 0, notes: 0, thin: 0, lead: .4 })

const piano = (x) => x.s("triangle").fm(2.2).fmh(1).fmdecay(.09).fmsustain(.12).attack(.002).decay(.32).sustain(.08).release(.12)

// Ravel's tune. Each note is answered an octave lower, the way two hands pass it back and forth.
const tune = note("<[f#5 f#4 a5 a4 f#5 f#4 g5 g4 e5 e4 d5 d4 b4 b3 d5 d4] [a4 a3 a3 a3 b4 b3 b3 b3 f#5 f#4 f#4 f#4 f#5 f#4 d4 f#4] [f#5 f#4 a5 a4 f#5 f#4 g5 g4 e5 e4 d5 d4 b4 b3 d5 d4] [b4 b3 a4 a3 e4 e3 g4 g3 e4 e3 d4 d3 b3 d4 e4 d5]>")
const harmony = note("<[e3,b3,d4,f#4] [[a2,e3,g3,b3] [b2,f#3,a3,d4]] [e3,b3,d4,f#4] [[c3,g3,b3,e4] [d3,a3,b3,d4]]>")

lead: stack(
  piano(tune.add(note("[0,12]"))).lpf("<0!4 1500!4 2400!4 4000!4 5200!8 0!32>").gain("<0!4 .4!4 .5!8 .55!8 0!32>").mask("<0!4 1!20 0!32>"),
  // The song in the middle, and then the line that climbs more than two octaves.
  piano(note("<[c#5 f#4 d4 b4 c#5 f#4 d4 b4 a4 g4 f#4 b3 b4 e4 c4 a4] [b4 a4 d4 a3 e4 c4 f#4 c#4 c#5 f#4 d4 b4 c#5 f#4 d4 b4]>").add(note("<0!4 [0,12]!4>")))
    .lpf(5000).gain(.6).mask("<0!24 1!8 0!24>"),
  note("<[b3 f#3 d3 a3 b3 f#3 d3 a3 d4 g3 e3 c#4 a3 b3 c#4 g3] [e4 a3 f#3 d4 b3 d4 f#4 b3 e4 b3 g4 d4 a3 d4 a4 e4] [b4 f#4 d4 a4 d5 g4 e4 c#5 e5 a4 f#4 d5 b4 d5 f#5 a4] [a5 d5 b4 g5 e5 g5 b5 d5 d6 e5 d5 e4 g4 d5 e5 g5]>")
    .s("supersaw").unison(5).detune(.16).decay(.14).sustain(.3).release(.06)
    .lpf("<0!36 900 1700 3200 6000 0!16>").gain("<0!36 .5 .6 .75 .9 0!16>").mask("<0!36 1!4 0!16>"),
  // The drop.
  tune.add(note("<[0,-12]!8 [0,12]!8>")).s("supersaw").unison(5).detune(.15).spread(.6)
    .decay(.16).sustain(.45).release(.07).lpf("<5200!8 7500!8>").gain(.78).mask("<0!40 1!16>")
).room(.55).roomsize(6).delay(.2).delaysync(3/16).orbit(4)

// The engine: one repeated note, with small bell chords on top.
fx: stack(
  note("<e5*16 [[f#5,g5,b5] e5 [b4,d5] e5]*4 [[f#5,g5,b5] e5 [b4,d5] e5]*4 [[f#5,g5,b5] e5 d5 e5 [f#5,g5,b5] e5 [f#5,a5,c#6,e6] e5]*2>")
    .lpf("<700 1000 1400 2000 2600!12 3200!24 4800!16>").gain("[.8 .5 .6 .5]*4").velocity("<.5 .6 .7 .8 .7!20 0!16 .6!16>").mask("<1!24 0!16 1!16>"),
  // Before the climb, the engine sinks to a low B and starts to boil.
  note("<b2*16 b2*16 [b2,b3]*16 [b2,b3]*16>").lpf(saw.range(400, 3000).slow(4)).gain("<.4 .5 .65 .8>").mask("<0!32 1!4 0!20>")
).s("square").decay(.08).sustain(.05).release(.04).pan(sine.range(.35, .65)).room(.4).orbit(6)

pads: stack(
  harmony.s("supersaw").unison(5).detune(.18).attack(.3).release(.4).lpf("<500!4 800!4 1100!8 0!24 2800!8 4200!8>")
    .gain("<.12!4 .16!4 .2!8 0!24 .42!16>").mask("<1!16 0!24 1!16>"),
  // Ravel's stamping chords, as a groove.
  note("<[[g2,d3,a3,b3,d4] ~ ~ ~ [g2,d3,a3,b3,d4] ~ [d3,a3,c#4,e4] ~]*2 [[g2,d3,a3,b3,d4] ~ ~ ~ [g2,d3,a3,b3,d4] ~ [d3,a3,c#4,e4] ~ [b2,f#3,d4,f#4] ~ [e3,b3,e4,g4] ~ [d3,a3,f#4,a4] ~ [f#3,c4,e4,b4] ~]>")
    .s("supersaw").unison(4).detune(.2).decay(.14).sustain(.12).release(.08).lpf(slider(2600, 600, 7000)).gain(.62).mask("<0!16 1!8 0!32>"),
  note("<[[b2,f#3,a3,d4] [e3,g3,b3,d4]] [[a2,e3,g3,c4] [b2,f#3,a3,d4]]>").s("supersaw").unison(5).detune(.2).attack(.25).release(.5)
    .lpf("<900!4 1500!4>").gain(.36).mask("<0!24 1!8 0!24>"),
  note("<[b2,f#3,b3]!4 [b2,f#3,a3,d4] [e3,g3,b3,d4] [b2,f#3,a3,d4] [[c3,g3,d4,e4] ~]>").s("supersaw").unison(5).detune(.22).attack(.05).release(.1)
    .lpf("<500 700 900 1200 1600 2200 3000 4200>").gain(.36).mask("<0!32 1!8 0!16>")
).room(.6).orbit(5)

bass: stack(
  note("<e2 [a1 b1] e2 [c2 d2]>").mask("<0!8 1!8 0!24 1!16>"),
  note("<g1 [g1 b1]>").mask("<0!16 1!8 0!32>")
).struct("[~ x x x]*4").add(note("[0 0 0 12]*4")).s("sawtooth").lpf("<350!12 600!4 1000!24 1300!16>").lpenv(2).lpdecay(.08).lpq(3)
  .decay(.12).sustain(.3).velocity("<.4!12 .55!4 .8!24 1!16>").orbit(3)

kick: s("bd:1*4").bank("RolandTR909").lpf("<240!12 600!4 9000!40>").gain("<.3!12 .45!4 .72!24 1!16>")
  .pump("3:5", .75).mask("<0!8 1!16 0!16 1!16>").orbit(1)
hats: stack(
  s("hh*16").gain("[.14 .3 .5 .3]*4").mask("<0!12 1!12 0!16 1!16>"),
  s("[~ oh:1]*4").gain(.45).clip(.5).mask("<0!16 1!8 0!16 1!16>"),
  s("~ cp ~ cp").gain(.5).room(.3).mask("<0!16 1!8 0!16 1!16>"),
  s("<sd*4 sd*8 sd*16 [sd*24 ~]>").gain("<.12 .2 .28 .36>").mask("<0!36 1!4 0!16>"),
  s("cr").struct("<x ~!7>").gain(.4).mask("<0!16 1!8 0!16 1!16>")
).bank("RolandTR909").orbit(2)
