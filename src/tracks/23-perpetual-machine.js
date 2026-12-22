// Perpetual machine / cinematic techno / 142 bpm
// One engine of sixteenths that never stops, and a mind racing on top of it.
// 1 to 16: the engine and the tune. 17: the groove. 21: the song rises under the tune, and by 25 it stands alone. 33: the climb. 41 to 56: everything.
// The same four bars of harmony run under all of it: Bm7 Em7, A D, G Em7, F#m7 Bm7.
setcpm(142/4)
faders({ kick: 0.8, drums: 2.3, bass: 1.7, lead: 1.3, pads: 1.2, fx: 1.5 })
evolve({ harmony: 0, notes: 0, thin: 0, lead: .4, chorus: .3 })

const piano = (x) => x.s("triangle").fm(2.2).fmh(1).fmdecay(.09).fmsustain(.12).attack(.002).decay(.32).sustain(.08).release(.12)
// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
// A hand is never perfectly even. This moves the force of each note a little.
const hand = perlin.fast(5).range(.72, 1.12)

let chords = "<[[b2,f#3,a3,d4] [e3,g3,b3,d4]] [[a2,e3,a3,c#4] [d3,f#3,a3,d4]] [[g2,d3,g3,b3] [e3,g3,b3,d4]] [[f#3,a3,c#4,e4] [b2,f#3,a3,d4]]>"
let roots = "<[b1 e2] [a1 d2] [g1 e2] [f#1 b1]>"

// The tune. Each note is answered an octave lower, the way two hands pass it back and forth.
const tune = note("<[f#5 f#4 a5 a4 f#5 f#4 g5 g4 e5 e4 d5 d4 b4 b3 d5 d4] [a4 a3 a3 a3 b4 b3 b3 b3 f#5 f#4 f#4 f#4 f#5 f#4 d4 f#4] [f#5 f#4 a5 a4 f#5 f#4 g5 g4 e5 e4 d5 d4 b4 b3 d5 d4] [b4 b3 a4 a3 e4 e3 f#4 f#3 e4 e3 d4 d3 b3 d4 e4 d5]>")

lead: stack(
  piano(tune.add(note("[0,12]"))).lpf("<0!4 1500!4 2400!4 4000!4 5000!4 4000 3000 2000 1300 0!32>".mul(sine.slow(4).range(.8, 1.2)))
    .gain("<0!4 .4!4 .5!8 .54!4 .44 .33 .22 .12 0!32>").velocity(hand).pan("<.5!16 .46!2 .42!2 .36!4 .5!32>").mask("<0!4 1!20 0!32>"),
  // The song: a tune on the beats, and its own chord in between. It starts under the first tune, and takes over.
  piano(note(`<[d5 f#4 b4 f#4 f#5 f#4 b4 f#4 e5 g4 b4 g4 b4 e4 g4 e4] [c#5 e4 a4 e4 e5 e4 a4 e4 d5 f#4 a4 f#4 a4 d4 f#4 d4]
    [b4 d4 g4 d4 d5 d4 g4 d4 g5 g4 b4 g4 e5 g4 b4 g4] [c#5 e4 a4 e4 a4 c#4 e4 c#4 b4 d4 f#4 d4 d5 f#4 b4 f#4]>`).add(note("<0!28 [0,12]!4 0!24>")))
    .lpf("<0!20 1200 1900 2800 3900 5000!8 0!24>").gain("<0!20 .14 .26 .4 .52 .6!8 0!24>").velocity("[1.08 .72 .84 .74]*4").pan("<.5!20 .66 .62 .58 .54 .5!32>").mask("<0!20 [1 0 1 1] 1!11 0!24>"),
  // A voice that sings the tune of the song in long notes.
  note("<[d5@2 e5 b4] [c#5 e5 d5 a4] [b4 d5 g5 e5] [c#5 a4 b4 d5]>").s("supersaw").unison(3).detune(.1).spread(.7)
    .vib("5:.07").attack(.07).decay(.3).sustain(.75).release(.22)
    .lpf("<0!20 900 1100 1400 1700 2000!4 2400!4 0!12 2600!4 3400!6 2000 1100>".mul(perlin.slow(2).range(.75, 1.35))).lpq(1.5)
    .gain("<0!20 .1 .15 .2 .25 .3!4 .36!4 0!12 .34!4 .44!6 .3 .14>").mask("<0!20 1!12 0!12 1!12>"),
  // Its first bar stays behind, an echo that sinks into the low notes.
  piano(note("[d5 f#4 b4 f#4 f#5 f#4 b4 f#4 d5 f#4 b4 f#4 b4 d4 f#4 d4]")).lpf("<3600 2200 1400 900>").gain("<.5 .4 .3 .2>").mask("<0!32 1!4 0!20>"),
  // The line that climbs more than two octaves.
  note("<[b3 f#3 d3 a3 b3 f#3 d3 a3 d4 g3 e3 c#4 a3 b3 c#4 g3] [e4 a3 f#3 d4 b3 d4 f#4 b3 e4 b3 g4 d4 a3 d4 a4 e4] [b4 f#4 d4 a4 d5 g4 e4 c#5 e5 a4 f#4 d5 b4 d5 f#5 a4] [a5 d5 b4 g5 e5 g5 b5 d5 d6 e5 d5 e4 g4 d5 e5 g5]>")
    .s("supersaw").unison(5).detune(.16).decay(.14).sustain(.3).release(.06)
    .lpf("<0!36 900 1700 3200 6000 0!16>").gain("<0!36 .5 .6 .75 .9 0!16>").velocity(hand).mask("<0!36 1!4 0!16>"),
  // Everything.
  tune.add(note("<0!40 [0,-12]!8 [0,12]!8>")).s("supersaw").unison(3).detune("<.12!48 .2!8>").spread(.7)
    .decay(.16).sustain(.45).release(.07).lpf("<0!40 4600!8 6800!6 4200 1900>".mul(perlin.fast(2).range(.55, 1.25))).lpq(2)
    .gain("<0!40 .74!14 .66 .5>").velocity(hand).pan(sway(3, .14)).mask("<0!40 1!16>")
).room(.5).roomsize(5).delay(.22).delaysync(3/16).delayfeedback(.4).orbit(4)

fx: stack(
  // The engine: two notes strike together, and one in the middle answers. It follows the chords, and it breathes, so it never sits still.
  note(chords).arp("<[[1,3] 0 2 0]*4!4 [[1,3] 0 2 0 [2,3] 0 1 0]*2!4 [[1,3] 0 2 1 [2,3] 0 1 2]*2!48>").add(note(12)).s("pulse").pw(sine.range(.2, .48).slow(3)).decay(.09).sustain(.06).release(.05)
    .lpf("<700 1000 1400 1900 2200!16 2000 1800 1600 1400 1100 800 0!14 2800!14 1700 800>".mul(sine.slow(1.5).range(.6, 1.3))).lpenv(1).lpdecay(.06)
    .gain("[.6 .3 .42 .26]*4").velocity("<.5 .6 .7 .8 .7!16 .56 .46 .36 .28 .2 .1 0!14 .42!14 .26 .1>".mul(sine.slow(4).range(.45, 1.05))).pan(sway(3, .28)).mask("<1!26 0!14 1!16>"),
  // Speed of thought: bursts of notes twice as fast as the engine. Each one flares up, darts across the room, and is gone.
  note(chords).arp("<[0 1 2 3 2 1 3 2]*4 [3 2 1 0 1 2 3 1]*4 [0 2 1 3 0 3 1 2]*4>").add(note("<12 24 24 12 24>*4")).s("triangle")
    .attack(.002).decay(.055).sustain(0).release(.02).lpf(perlin.fast(3).range(1800, 8000))
    .gain(saw.fast(4).range(.16, .8)).velocity("<0!8 .35!4 .5!4 .65!4 .75!4 .5!4 .36!4 0!8 1!14 .6 .25>").pan(perlin.fast(6).range(0, 1))
    .mask("<[0 0 1 0] [0 1 0 1] [1 0 0 1] [0 1 1 0] [0 0 1 1] [1 0 1 0] [0 1 0 1] [1 1 0 1]>").mask("<0!8 1!24 0!8 1!16>"),
  // Three against four: a second pair of hands, twelve notes to the bar. The shape grows by a note at a time.
  note(chords).arp("<~!8 [0 1 2]*4!4 [0 1 2 1]*3!4 [0 1 2 3 2 1]*2!8 [3 2 1 0 1 2]*2!8 ~!8 [0 1 2 3 2 1]*2!8 [3 1 2 0 1 2]*2!8>").add(note(12)).s("triangle").attack(.003).decay(.2).sustain(.04).release(.08)
    .lpf("<0!8 1200!4 1700!4 2200!4 2600!4 2400!8 0!8 3400!14 2000 1000>").gain("[.5 .34 .4]*4").velocity("<0!8 .4!4 .55!4 .7!8 .8!8 0!8 .8!14 .5 .22>")
    .pan(sway(4, "<.2!24 .32!16 .4!16>")).mask("<0!8 1!24 0!8 1!16>"),
  // The engine comes back low, still under the song, and starts to boil.
  note(`<~!28 [b2*8 e3*8] [a2*8 d3*8] [g2*8 e3*8] [f#2*8 b2*8]
    b2*16 b2*16 [b2,b3]*16 [b2,b3]*16 [[b2,b3]*8 [a2,a3]*8] [[b2,b3]*8 [e3,e4]*8] [[b2,b3]*4 [a2,a3]*4 [d3,d4]*4 [b2,b3]*4] [[c3*12]@3 ~] ~!16>`)
    .lpf("<0!28 300 340 400 460 560 700 900 1150 1500 2000 2600 3200 0!16>").gain("<0!28 .16 .22 .28 .34 .42 .5 .56 .62 .6 .55 .5 .45 0!16>").s("square").decay(.08).sustain(.05).release(.04).pan(sway(1, .15)).mask("<0!28 1!12 0!16>"),
  // Air that rises into the groove, and again into the drop.
  s("white*16").hpf(saw.rangex(900, 6000).slow(2)).decay(.08).sustain(0).gain(saw.range(0, .13).slow(2)).mask("<0!14 1!2 0!22 1!2 0!16>")
).delay(.32).delaysync(3/16).delayfeedback(.45).room(.45).roomsize(4).orbit(6)

pads: stack(
  // Strings, from wall to wall. One long swell from the first bar to the song, and another in the drop.
  note(chords).s("supersaw").unison(4).detune("<.12!24 .15!32>").spread(1).attack(.12).release(.16)
    .lpf("<480!4 650!4 850!4 1050!4 1250!4 1400 1550 1700 1850 2000!6 1600 1200 0!8 2600!8 3600!6 2200 900>")
    .gain("<.17!4 .21!4 .25!4 .28!4 .31!4 .33!4 .37!8 0!8 .42!14 .34 .2>").pan(sway(6, .1)).mask("<1!32 0!8 1!16>"),
  // High strings that open over the groove and drift around the song.
  note(chords).arp("[1,2,3]").add(note(12)).s("supersaw").unison(3).detune(.1).spread(1).attack(.2).release(.2)
    .lpf(perlin.range(1600, 4200).slow(2)).gain("<0!12 .04!4 .07!4 .1!4 .15!8 0!8 .17!14 .1 .04>").pan(sway(5, .3)).mask("<0!12 1!20 0!8 1!16>"),
  // The same chords as a groove. They step out of the wall, and back into it before the song.
  note(chords).struct("[x ~ ~ ~ x ~ x ~]*2").s("supersaw").unison(3).detune(.2).spread(.8).decay(.14).sustain(.12).release(.08)
    .lpf("<0!12 500 750 1050 1400 1700 2000 2200 2100 1700 1300 900 600 0!32>").lpq("<1!16 2 2.5 3 3 2.5 2 1 1 1!32>")
    .gain("<0!12 .2 .28 .36 .42 .46!4 .4 .3 .2 .1 0!32>").mask("<0!12 1!12 0!32>"),
  note("<[b2,f#3,b3]!4 [[b2,f#3,a3,d4] [a2,e3,g3,c#4]] [[b2,f#3,a3,d4] [e3,g3,b3,d4]] [[b2,f#3,a3,d4] [a2,e3,g3,c#4] [d3,f#3,a3,d4] [b2,f#3,a3,d4]] [[c3,g3,d4,e4]@3 ~]>").s("supersaw").unison(4).detune(.16).spread(1).attack(.05).release(.1)
    .lpf("<750 800 950 1200 1600 2200 3000 4200>").gain(.36).mask("<0!32 1!8 0!16>")
).room(.65).roomsize(6).orbit(5)

bass: stack(
  note(roots).struct("[~ x x x]*4").add(note("[0 0 0 12]*4")).lpf("<350!12 420 520 650 800 900!4 780 620 460 320 1000!16 1300!14 700 350>").lpenv(2).lpdecay(.08).lpq(3)
    .decay(.12).sustain(.3).velocity("<.4!12 .5 .57 .64 .7 .72!4 .62 .5 .36 .2 .8!16 1!14 .8 .5>").mask("<0!8 1!16 0!16 1!16>"),
  // Long notes slide in under the groove, and carry the song and the climb.
  note(roots).attack(.06).release(.2).lpf(320).velocity("<0!20 .1 .2 .3 .38 .42!8 0!24>").mask("<0!20 1!12 0!24>"),
  note("<b1 b1 b1 b1 [b1 a1] [b1 e2] [b1 a1 d2 b1] [c2@3 ~]>").attack(.06).release(.2).lpf("<320!4 380 460 560 700>").velocity(.42).mask("<0!32 1!8 0!16>")
).s("sawtooth").orbit(3)

// The kick walks in through a wall. Under the song it is only a heartbeat.
kick: s("<bd:1*4!24 [bd:1 ~ ~ ~]!4 ~!8 bd:1*4!20>").bank("RolandTR909")
  .lpf("<240!12 450 900 1800 3600 6000!4 4000 2200 1100 500 260!4 240!8 260 400 700 1200 9000!14 1400 350>")
  .gain("<0!8 .3!4 .4 .5 .58 .64 .7!4 .66 .58 .48 .38 .3 .26 .2 .14 0!8 .3 .4 .5 .6 1!14 .7 .4>")
  .pump("3:5", "<.4!12 .5!4 .65!4 .6 .5 .4 .35 .3!12 .4 .5 .6 .7 .75!16>").mask("<0!8 1!20 0!8 1!20>").orbit(1)
hats: stack(
  s("hh*16").gain("[.14 .3 .5 .3]*4").velocity("<0!12 .4 .55 .7 .85 1!4 .85 .7 .5 .35 .22 .16 .12 .12 .12 .16 .2 .24 .3 .36 .42 .5 .6 .7 .8 .9 1!14 .7 .35>").pan(sway(2, .2)).mask("<0!12 1!44>"),
  // Quick flickers between the beats.
  s("hh*32").gain(saw.fast(4).range(.03, .3)).pan(perlin.fast(6).range(0, 1)).mask("<[0 0 0 1] 0 [0 1 0 0] [0 0 1 0]>").mask("<0!16 1!8 0!16 1!15 0>"),
  s("[~ oh:1]*4").gain(.45).velocity("<0!14 .25 .4 .6 .8 1 1 .8 .5 .25 0!17 1!14 .6 0>").clip(.5).mask("<0!14 1!9 0!17 1!15 0>"),
  s("~ cp ~ cp").gain(.5).velocity("<0!16 .4 .6 .8 .9 .7 .45 .2 0!17 1!15 0>").room(.3).mask("<0!16 1!7 0!17 1!15 0>"),
  s("<sd*4 sd*8 sd*16 [sd*24@3 ~]>").gain("<.12 .2 .28 .36>").mask("<0!36 1!4 0!16>"),
  s("cr").struct("<x ~!7>").gain(.35).mask("<0!40 1!16>")
).bank("RolandTR909").orbit(2)
