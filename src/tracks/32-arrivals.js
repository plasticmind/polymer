// Arrivals / cinematic minimal / 96 bpm
// A station at the hour when the light comes in low. Everyone is hurrying, and one person has stopped to look up.
// The palette is a room with real things in it: felt on piano hammers, breath in a pipe, and bows that shake.
// 1 to 8: a piano. 9 to 16: strings, and a pulse you feel more than hear. 17 to 31: the crowd. 32: a held breath. 33 to 40: the light. 41 to 56: all of it. 57 to 64: the piano again.
setcpm(96/4)
faders({ kick: 1.15, drums: 1.35, bass: .85, lead: 1.05, pads: 1.7, fx: 4.2 })
evolve({ harmony: 0, notes: 0, thin: .3, lead: .3 })

const piano = (x) => x.s("triangle").fm(1.6).fmh(1).fmdecay(.12).fmsustain(.08).attack(.003).decay(.5).sustain(.1).release(.3)
// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
// No two notes land with the same weight.
const hand = perlin.fast(5).range(.7, 1.1)

// D major, and the bass walks down through it: D, A over C sharp, Bm, G, then D over F sharp, Em, G, and an A that takes its time to settle.
let chords = "<[a3,d4,e4,f#4] [a3,c#4,e4,a4] [a3,b3,d4,f#4] [g3,b3,d4,f#4] [a3,d4,f#4,a4] [g3,b3,d4,e4] [g3,a3,b3,d4] [[a3,d4,e4,a4] [a3,c#4,e4,a4]]>"
let roots = "<d2 c#2 b1 g1 f#1 e1 g1 a1>"

// The piano: threes against the four, in a shape that changes every eight bars. A second hand joins an octave up.
lead: stack(
  piano(note(chords).arp("<[0 2 3 1 2 3 0 2]*2!8 [0 2 3 1 2 3 0 2]*2!8 [0 1 3 2 1 3 0 3]*2!8 [3 1 2 0 3 1 2 3]*2!8 [0 ~ 2 ~ 3 ~ 2 ~]*2!8 [0 1 3 2 1 3 0 3]*2!8 [3 1 2 0 3 1 2 3]*2!8 [0 2 3 1 2 3 0 2]*2!8>"))
    .lpf("<1100!4 1400!4 1700!8 2100!8 2600!8 1500!8 2800!8 3400!8 1800!4 1200!4>").gain("[.62 .4 .46 .56 .4 .46 .54 .42]*2").velocity(hand).pan(sway(5, .1)),
  piano(note(chords).arp("<[~ 3 ~ ~ 2 ~ ~ 3]!4 [~ 3 ~ 2 ~ ~ 3 ~]!4>").add(note(12))).lpf("<1800!16 2600!16 2000!8 3400!16 1800!8>").gain(.34).velocity("<0!8 .5!8 .8!8 1!8 .8!8 1!16 .7!4 .4!4>").pan(sway(3, "<.2!16 .32!48>")).mask("<0!8 1!56>"),
  // Felt: the soft knock of each hammer. You hear it when the room is quiet.
  s("pink").struct("<[x ~ x x ~ x x ~]*2!32 [x ~ x ~ x ~ x ~]!8 [x x x x x ~ x x]*2!24>").bpf(perlin.fast(6).range(320, 900)).bpq(1.5).attack(.001).decay(.03).sustain(0).gain("<.5!8 .36!8 .2!16 .4!8 0!16 .5!8>").pan(sway(5, .1)).mask("<1!24 0!8 1!8 0!16 1!8>"),
  // The tune, in long notes that swell. It waits a while before it speaks.
  note("<[f#5@6 e5@2] [e5@6 a4@2] [d5@4 f#5@4] [b4@6 d5@2] [a5@6 f#5@2] [g5@4 e5@4] [d5@6 b4@2] [d5@4 c#5@4]>").layer(x => x.s("sawtooth").velocity(.8), x => x.s("triangle").worn(.15).pan(.35)).attack(.35).decay(.5).sustain(.8).release(.6).vib("4.6:.1")
    .lpf("<0!24 900!4 1200!4 1500!4 2000!4 1900!8 2600!8 1100!4 700!4>").gain("<0!24 .16!2 .22!2 .28!4 .4!8 .36!8 .44!8 .28!4 .14!4>").mask("<0!24 1!40>")
).delay(.28).delaysync(3/16).delayfeedback(.42).room(.6).roomsize(5).orbit(4)

pads: stack(
  // Strings that lean into the end of every bar. The filter bites at the front of each chord, and a phaser turns slowly inside them.
  note(chords).s("supersaw").unison(2).detune("<.12!16 .16!16 .2!8 .18!16 .12!8>").spread(1).attack("<.7!16 .35!16 .8!8 .12!16 .7!8>").decay(.6).sustain(.75).release(.3).hpf(170)
    .phaser("<.12!16 .2!16 .1!8 .3!16 .12!8>").phaserdepth("<.2!16 .45!16 .6!8 .55!16 .3!8>")
    .lpf("<400!8 600!4 850!4 1100!8 1600!7 700 1800!4 3000!4 2600!8 3600!8 1200!4 550!4>".mul(sine.slow(7).range(.8, 1.25))).lpattack("<.6!16 .2!16 .6!8 .05!16 .5!8>").lpenv("<1.2!16 1.6!16 1.4!8 2.4!16 1!8>").lpq("<1!16 2.5!16 3!8 4!16 1!8>")
    .gain("<.05!4 .08!4 .13!4 .16!4 .2!4 .24!4 .3!7 .12 .22!4 .34!4 .46!16 .22!4 .1!4>"),
  // The bows dig in: short, hard strokes in threes and twos that push against the drums.
  note(chords).arp("[0,2,3]").struct("<[x ~ ~ x ~ ~ x ~ x ~ ~ x ~ ~ x x] [x ~ ~ x ~ ~ x ~ ~ x ~ x x ~ x ~]>").add(note(rand.range(-.07, .07))).s("sawtooth").attack(.006).decay(.13).sustain(.12).release(.07).hpf(260)
    .lpf("<0!16 700!4 1000!4 1500!4 2000!3 500 0!8 2200!4 2800!4 3400!4 4200!4 1200!4 0!4>").lpenv(2.6).lpdecay(.1).lpq(3)
    .gain("[.4 .3 .3 .36]*4").velocity("<0!16 .25!4 .4!4 .5!4 .65!3 .2 0!8 .9!4 1!12 .35!4 0!4>").pan(rand.range(.12, .88)).mask("<0!16 1!16 0!8 1!20 0!4>"),
  // High strings for the light. The bows shake faster as it gets brighter.
  note(chords).arp("[1,3]").add(note(12)).add(note(rand.range(-.05, .05))).s("sawtooth").tremolo("<6!32 7!4 8.5!4 10!16 6!8>").tremolodepth("<.3!32 .6!8 .75!16 .4!8>").attack(.7).release(.4).lpf(perlin.range(1800, 4600).slow(5)).pan(sway(7, .25))
    .gain("<0!24 .06!4 .1!4 .16!4 .26!4 .14!8 .24!8 .12!4 .04!4>").mask("<0!24 1!40>")
).delay("<.1!16 .22!16 .4!8 .25!16 .2!8>").delaysync(3/16).delayfeedback(.4).room("<.7!16 .5!16 .8!8 .5!16 .75!8>").roomsize(6).orbit(5)

bass: stack(
  note(roots).s("sine").attack(.08).release(.5).gain("<0!8 .24!4 .3!4 .36!15 .15 .3!8 .5!16 .36!4 .18!4>").mask("<0!8 1!56>"),
  // The pulse: eighth notes on a muted string.
  note(roots).struct("x*8").add(note("12")).s("sawtooth").lpf("<200!12 260!4 340!8 460!8 300!8 560!8 700!8 380!4 220!4>").lpenv(1.4).lpdecay(.09).decay(.13).sustain(.15).release(.06).gain("[.5 .34 .4 .34]*2").velocity("<0!8 .3!4 .45!4 .55!8 .7!7 .2 .4!8 1!16 .5!4 .25!4>").mask("<0!8 1!56>")
).orbit(3)

fx: stack(
  // The crowd: quick, quiet notes that cross the hall.
  note(chords).arp("<[0 1 2 3 1 2 3 2]*2!8 [3 2 1 2 0 2 1 3]*2!8>").add(note("<12 12 24 12>")).s("triangle").attack(.003).decay(.09).sustain(0).release(.04).lpf(perlin.fast(2).range(1500, 5000))
    .gain("[.4 .22 .3 .22]*4").velocity("<0!16 .35!4 .55!4 .75!8 .35!8 .8!8 1!8 .5!4 .2!4>").pan(perlin.fast(4).range(.05, .95)).mask("<0!16 1!48>"),
  // Breath in a pipe: noise, tuned to the top of each chord.
  s("pink").attack(.6).decay(.8).sustain(.6).release(1.2).bpf("<740 659 587 494 740 659 587 659>").bpq(24).gain("<.5!8 .8!8 .5!16 1.6!8 .7!16 1!8>").pan(sway(6, .35)),
  // Dust in the light.
  s("pink").attack(1.2).release(1.4).lpf(perlin.range(700, 2400).slow(3)).gain("<.05!32 .09!8 .05!24>").pan("<.3 .7>"),
  // A breath in before each new part.
  s("pink").struct("x*16").hpf(saw.rangex(500, 5000).slow(2)).decay(.12).sustain(0).gain(saw.range(0, .3).slow(2)).pan(sway(2, .4)).mask("<0!14 1!2 0!14 1!2 0!6 1!2 0!24>")
).delay(.4).delaysync(3/16).delayfeedback(.5).room(.55).roomsize(4).orbit(6)

// A deep drum in threes and twos, a heartbeat that learns to run. The strings duck under every hit.
kick: stack(
  s("<[bd ~ ~ bd ~ ~ bd ~]!3 [bd ~ ~ bd ~ bd bd ~]>").bank("RolandTR909").distort("<0!16 .4!16 0!8 .8!16 0!8>:.6"),
  s("<[bd ~ ~ ~ ~ ~ bd ~]!3 [bd ~ ~ ~ ~ bd ~ ~]>").bank("RolandTR808").decay(.35).velocity(.55)
).lpf("<120!8 150!4 220!4 500!4 1100!4 2600!4 4500!3 300 160!4 220!2 500 1200 6000!16 1200!2 500!2 240!2 150!2>")
  .gain("<0!8 .18!4 .26!4 .38!4 .48!4 .62!7 .2 .18!4 .3!2 .45 .6 1!16 .7!2 .48!2 .3!2 .14!2>").mask("<0!8 1!56>")
  .pump("3:5:6", "<0!8 .15!8 .4!4 .55!4 .65!7 .2 .15!8 .8!16 .35!4 .1!4>").duckattack(.24).orbit(1)

hats: stack(
  // The snare: wood, skin, and a slap of hands, struck together. It cracks in the hall, and quiet strokes answer it.
  stack(
    s("~ sd:1 ~ sd:1").bank("RolandTR909").decay(.2).sustain(0).hpf(170).gain(.55),
    s("~ cp ~ cp").bank("RolandTR909").late(.004).hpf(700).gain("<.12!40 .34!24>"),
    s("~ rim ~ rim").bank("LinnDrum").gain(.3)
  ).lpf("<1200!20 2200!4 5000!8 0!8 9000!16 2500!4 900!4>").velocity("<0!20 .4!2 .6!2 .85!7 0 0!8 1!16 .5!2 .25!2 0!4>").mask("<0!20 1!11 0!9 1!20 0!4>").room("<.35!40 .55!24>"),
  s("<[~ ~ ~ ~ ~ ~ ~ sd ~ sd ~ ~ ~ ~ ~ ~]!3 [~ ~ ~ ~ ~ ~ ~ sd ~ sd ~ ~ ~ ~ sd*2 sd]>").bank("RolandTR909").swingBy(.1, 8).decay(.07).sustain(0).hpf(300).lpf(3800).gain(.13).velocity(hand).mask("<0!24 1!7 0!9 1!16 0!8>").room(.2),
  // The hats: a tick with a human wrist behind it. Strokes get longer and shorter, and a burst turns every second bar around.
  s("<[hh:0 hh:1 hh:2 hh:1]*4 [[hh:0 hh:1 hh:2 hh:1]*3 [hh:0 [hh:1 hh:2 hh:1] hh:2 hh:1]]>").bank("RolandTR909").swingBy(.1, 8).hpf(5000).lpf("<6000!16 8000!8 11000!8 7000!8 14000!16 8000!8>")
    .decay("[.045 .015 .03 .06 .02 .015 .05 .02]*2").sustain(0).gain("[.34 .08 .2 .3 .1 .1 .32 .12]*2").velocity("<0!12 .2!4 .45!4 .65!4 .9!7 .3 0!4 .3!2 .55!2 1!16 .6!2 .4!2 .2!2 0!2>".mul(hand)).pan(perlin.range(.35, .65).fast(2)).mask("<0!12 1!20 0!4 1!26 0!2>").room(.06),
  s("<[~ ~ ~ ~ ~ ~ oh ~] [~ ~ oh ~ ~ ~ oh ~]>").bank("RolandTR909").hpf(4000).lpf(10000).decay("<.14!40 .22!24>").sustain(0).gain(.18).velocity("<0!24 .5!4 .8!3 0!9 1!16 .4!4 0!4>").pan(.62).mask("<0!24 1!7 0!9 1!20 0!4>").room(.15),
  // Big hall drums, tuned low, that walk from left to right and roll into each new part.
  s("<[lt ~ ~ mt ~ ~ lt ~ ~ ~ lt ~ mt ~ ~ ~]!3 [lt ~ ~ mt ~ ~ lt ~ [mt mt] lt [mt mt] lt ht mt lt lt]>").bank("RolandTR909").speed(.8).lpf("<300!16 700!8 1500!8 400!4 900!4 3000!16 800!8>").gain(.4).velocity("<0!14 .3!2 .45!4 .65!4 .9!7 .5 0!4 .3!2 .5 .9 1!16 .5!4 .2!2 0!2>".mul(hand)).pan("<.3 .4 .6 .7>").mask("<0!14 1!18 0!4 1!26 0!2>").room(.45),
  s("cr").bank("RolandTR909").struct("<x ~!7>").hpf(500).gain("<.1!40 .22!24>").mask("<0!16 1!16 0!8 1!16 0!8>").room(.5)
).roomsize(3).orbit(2)
