// Submerge / deep techno / 141 bpm
// From PlasticMind's Impulse Tracker song: the bass that strikes in threes, the sonar, and the tune. The filter is how deep you are.
// 1 to 8: the surface, and then down. 9 to 32: the pressure builds. 33 to 40: the sea floor. 41 to 56: the breach. 57 to 64: down again.
setcpm(141/4)
faders({ kick: .66, drums: 1.9, bass: 1.6, lead: 1.8, pads: 1.5, fx: 2.5 })
master({ low: 1, mud: -2, bite: 1, air: 3, width: .4, drive: .2, punch: .45, loud: 1.5 })
evolve({ harmony: 0, notes: .1, thin: 0, rest: 0, bridge: 0, counter: 0, drums: .4, lead: .3, fx: .3 })
// The shape of the song: how loud each of its 64 bars is.
all(x => x.postgain("<.44 .45 .46 .47 .47 .47 .47 .47 .46!4 .46!4 .46!4 .48!8 .48 .47 .46 .45 .42!2 .43!2 .46 .49 .51 .53 .85!16 .62 .58 .54 .5 .47 .44 .42 .4>"))

// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
const hand = perlin.fast(5).range(.72, 1.12)

// Am, F, G, Em. Every second time, the Em turns into E, and leans back toward the start.
let chords = "<[a3,c4,e4,a4] [a3,c4,f4,a4] [g3,b3,d4,g4] [g3,b3,d4,e4] [a3,c4,e4,a4] [a3,c4,f4,a4] [g3,b3,d4,g4] [g#3,b3,d4,e4]>"
let roots = "<a1 f1 g1 e1>"

fx: stack(
  // One long breath in, and it stops where the next part starts.
  s("white").attack(1.6).release(.04).hpf(500).lpf(650).lpenv(3.5).lpattack(1.6).gain("<0!7 .08 0!15 .1 0!7 .1 0!7 .2 0!7 .1 0!7 .16 0!8>").pan(sway(1, .35)),
  // The sonar: two notes, a fifth apart, and a long way between them.
  note("<[a4@6 e5@3 a4@5 e5@2] [f4@6 c5@3 f4@5 c5@2] [g4@6 d5@3 g4@5 d5@2] [e4@6 b4@3 e4@5 b4@2]>").s("triangle").attack(.004).decay(.32).sustain(.05).release(.2)
    .lpf("<2600 2400 2100 1800 1500 1250 1000 850 750!8 850!8 1000!8 1100!4 1500!4 2200!16 1700 1500 1300 1100 950 850 1200 1900>").gain("<.4!4 .44!4 .4!8 .3!16 .5!8 .3!16 .4!4 .55!4>").pan(sway(3, .3)),
  // Light on the water: the chord, cut into sixteenths. It is only a flicker until the breach.
  note(chords).arp("<[3 0 1 2 3 1 2 3 0 1 2 3 1 2 3 1]!8 [0 1 2 3]*4!8>").s("sawtooth").decay(.12).sustain(.08).release(.05)
    .lpf("<0!16 350 390 440 500 570 650 740 840 950 1050 1150 1250 1350 1100 800 500 0!4 500 800 1300 2100 3200!8 4200!8 2600 1700 1100 700 450 300 0!2>".mul(sine.slow(3).range(.75, 1.25))).lpq("<2!32 5!8 2.5!24>")
    .gain("[.5 .3 .4 .32]*4").velocity("<0!16 .3!4 .45!4 .6!4 .7 .6 .4 .2 0!4 .3 .45 .6 .8 1!16 .8 .6 .45 .3 .2 .1 0!2>").pan(sway(2, "<.15!32 .4!32>")).mask("<0!16 1!16 0!4 1!26 0!2>"),
  // Bubbles.
  note(chords).arp(irand(4).segment(16)).add(note("<12 24>")).s("sine").attack(.004).decay(.05).sustain(0).gain(rand.range(0, .3)).degradeBy(.55).pan(rand).mask("<0!4 1!4 0!24 1!10 0!14 1!8>"),
  // Pressure in, before each new part.
  s("pink*16").lpf(saw.rangex(300, 5000).slow(4)).decay(.12).sustain(0).gain(saw.range(0, .24).slow(4)).pan(sway(2, .35)).mask("<0!12 1!4 0!20 1!4 0!24>")
).delay(.42).delaysync(3/16).delayfeedback(.5).room("<.6!8 .4!24 .9!8 .45!16 .7!8>").roomsize(6).orbit(6)

pads: stack(
  note(chords).s("supersaw").unison(3).detune("<.14!32 .2!8 .26!24>").spread(1).attack("<.4!32 .7!8 .12!16 .5!8>").decay(.6).sustain(.8).release(.35).hpf(140)
    .lpf("<2600 2200 1800 1450 1150 900 700 550 480!4 520!4 600!4 700!4 850!4 950 800 650 500 420!2 480!2 650 950 1500 2300 2600!8 3400!8 2200 1600 1150 850 650 520 900 1600>".mul(sine.slow(6).range(.85, 1.2)))
    .phaser("<.15!32 .3!8 .15!24>").phaserdepth("<.3!32 .7!8 .4!24>").gain("<.24!4 .26!4 .22!8 .24!8 .28!7 .22 .27!6 .34!2 .44!16 .34!4 .3!4>"),
  // A choir on the sea floor.
  note(chords).arp("[1,2,3]").add(note(rand.range(-.05, .05))).s("sawtooth").vowel("<o u a o>").attack(.8).release(.7).vib("4.2:.1").gain("<0!28 .05!2 .08!2 .14!6 .13 .11 .1!16 .08!4 0!4>").pan(sway(5, .25)).mask("<0!28 1!32 0!4>")
).room(.75).roomsize(8).orbit(5)

bass: stack(
  // Three, three, three, three, two, two. The ladder filter opens over sixteen bars.
  note(roots).struct("[x@3 x@3 x@3 x@3 x@2 x@2]").add(note("<0!16 [0 0 12 0 0 12]!16 0!8 [0 0 12 0 12 0]!24>")).s("sawtooth").ftype("ladder")
    .lpf("<0!8 110 120 130 145 160 175 190 210 230 255 280 310 340 370 400 440 480 520 560 600 640 500 340 200 0!4 140 230 370 530 700!8 900!8 560 420 310 230 170 130 0!2>").lpenv("<1!16 2!8 2.6!8 0!4 1!4 2.8!16 1.6!8>").lpq("<2!16 5!8 7!8 0!4 3!4 7!16 3!8>").lpdecay(.13)
    .decay(.22).sustain(.25).release(.05).velocity("<0!8 .3 .36 .42 .48 .54 .6 .66 .72 .8!12 .8 .7 .5 .3 0!4 .25 .42 .6 .78 1!16 .8 .68 .55 .42 .3 .18 0!2>").mask("<0!8 1!24 0!4 1!26 0!2>"),
  // The weight underneath.
  note(roots).s("sine").attack(.04).release(.2).velocity("<0!4 .2 .3 .4 .5 .5!24 .44!7 .3 .55!16 .5!4 .4 .3 .2 .1>").mask("<0!4 1!60>")
).orbit(3)

lead: stack(
  // The tune, from the sea floor.
  note(`<[e4@2 a4@14] [a4@6 c5@8 e5@2] [d5@14 b4@2] [~@4 b4@4 g4@4 b4@4] [e5@14 d5@2] [c5@12 a4@4] [b4@6 d5@6 g5@4] [e5@8 b4@4 g#4@4]>`)
    .layer(x => x.s("triangle").velocity("<1!40 .5!24>"), x => x.s("supersaw").unison(3).detune(.16).spread(.6).velocity("<.35!36 .5!4 1!24>"))
    .attack("<.12!40 .02!16 .1!8>").decay(.5).sustain(.6).release(.3).vib("5:.1")
    .lpf("<0!32 800 850 900 1000 1200 1500 1900 2400 3200!8 4200!8 1800 1200 800 500 0!4>").lpenv(.8).lpdecay(.3)
    .gain("<0!32 .16 .26 .36 .44 .5!2 .48 .48 .52 .56 .62!14 .5 .4 .28 .16 0!4>").mask("<0!32 1!28 0!4>"),
  // It answers itself, an octave down, in the second half of the breach.
  note("<[~@8 e4@8] [~@8 f4@8] [~@8 g4@4 d4@4] [~@8 e4@8]>").s("pulse").pw(.3).attack(.02).decay(.4).sustain(.4).release(.2).lpf(1800).gain(.3).pan(.3).mask("<0!48 1!8 0!8>")
).delay("<.45!40 .28!15 .6 .5!8>").delaysync(3/16).delayfeedback("<.5!40 .36!16 .5!8>").room("<.8!40 .4!16 .75!8>").roomsize(7).orbit(4)

// A heartbeat through the hull. It takes sixteen bars to become a kick.
kick: s("<~!8 [bd:1 ~ ~ ~]!4 [bd:1 ~ bd:1 ~]!4 bd:1*4!12 [bd:1 ~ bd:1 ~]!2 [bd:1 ~ ~ ~]!2 ~!4 [bd:1 ~ ~ ~]!2 [bd:1 ~ bd:1 ~]!2 bd:1*4!18 [bd:1 ~ bd:1 ~]!2 [bd:1 ~ ~ ~]!3 ~>").bank("RolandTR909")
  .lpf("<9000!8 120 130 145 160 180 210 250 300 380 500 700 1000 1500 2400 4000 6500 9000!4 3000 1000 400 180 9000!4 180 300 600 1400 9000!16 3500 1200 500 260 180 140 120 9000>")
  .gain("<0!8 .3 .34 .38 .42 .46 .5 .54 .58 .62 .66 .7 .74 .78 .8 .82 .84 .86!4 .7 .55 .42 .3 0!4 .3 .4 .5 .62 1!16 .8 .62 .48 .38 .3 .22 .15 0>")
  .pump("3:5:6", "<0!8 .15!4 .25!4 .35!4 .5!4 .6!4 .3!4 0!4 .2!2 .35!2 .78!16 .5!4 .2!4>").duckattack(.2).orbit(1)
hats: stack(stack(
  s("hh*16").gain("[.3 .12 .42 .2]*4").hpf(4000).lpf("<5000!24 8000!8 6000!8 13000!24>").velocity("<0!16 .1 .15 .2 .26 .32 .4 .48 .56 .64 .7 .76 .8 .6 .4 .2 .1 0!6 .15 .3 1!16 .75 .5 .3 .15 0!4>".mul(hand)).pan(sway(2, .18)).mask("<0!16 1!16 0!6 1!22 0!4>"),
  s("[~ oh:1]*4").clip(.5).gain(.4).velocity("<0!20 .15 .25 .4 .55 .7 .8 .9 1 .6 .3 0!8 .4 .7 1!16 .6 .3 0!6>").mask("<0!20 1!10 0!8 1!20 0!6>"),
  // The clap skips, the way it does in the file, and leaves a trail.
  s("<[~ cp ~ cp] [~ cp ~ [cp@3 cp]]>").gain(.5).velocity("<0!22 .25 .4 .55 .7 .85 1 .6 .3 0!8 .4 .7 1!16 .6 .3 0!6>").delay(.2).delaysync(3/16).room(.35).mask("<0!22 1!8 0!8 1!20 0!6>"),
  s("[~ ~ ~ rim ~ ~ rim ~ ~ ~ rim ~ ~ rim ~ ~]").gain(.2).velocity(hand).pan(sway(3, .4)).delay(.3).room(.4).mask("<0!12 1!18 0!18 1!10 0!6>"),
  s("sd*16").gain(saw.range(.02, .3).slow(4)).lpf(saw.rangex(600, 6000).slow(4)).mask("<0!36 1!4 0!24>"),
  s("cr").struct("<x ~!7>").gain(.26).room(.5).mask("<0!40 1!16 0!8>")
).bank("RolandTR909"),
  // What the hands leave behind: a thump, a real drum in the next room, and air.
  stack(note("g3").struct("~ x ~ x").s("sine").penv(14).pdecay(.03).decay(.13).sustain(0).gain(.4), s("gretsch:22").struct("~ x ~ x").hpf(260).gain(.42), s("white").struct("~ x ~ x").hpf(2400).decay(.2).sustain(0).gain(.1)).lpf("<0!22 2500 3500 5000 7000 9000 9000 6000 3000 0!8 4000 8000 14000!16 5000 2000 0!6>").room("<.35!40 .25!16 .5!8>")
    .velocity("<0!22 .25 .4 .55 .7 .85 1 .6 .3 0!8 .4 .7 1!16 .6 .3 0!6>").mask("<0!22 1!8 0!8 1!18 0!8>"),
  // Toms that cross the room at the end of a section.
  s("<0!15 1 0!15 1 0!7 2 0!7 1 0!7 3 0!8>".pick(["~", "~ ~ ~ [mt mt lt lt]", "~ ~ [ht ht ~ mt] [mt lt ~ lt]", "~ [~ ht ~ ht] [mt ~ mt lt] [lt lt lt lt]"])).bank("RolandTR909").speed(.85).gain(.46).room(.35).pan(saw.range(.2, .8)).velocity("<0!15 .3 0!15 .5 0!7 .8 0!7 .6 0!7 1 0!8>")
).roomsize(3).orbit(2)
