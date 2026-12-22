// Emerald hill / dream pop waltz / 125 bpm
// From PlasticMind's "Within This Emerald Hill": a strummed synth, a tune that keeps coming home, and now a drummer with brushes in one pocket and sticks in the other. A bar is four beats of three.
// 1 to 12: the tune, across the valley. 13 to 32: up the path, with brushes, and then sticks. 33 to 40: a hollow, out of the wind. 41 to 56: the top of the hill. 57 to 64: home.
setcpm(125/4)
faders({ kick: 1.25, drums: 1.55, bass: 1.45, lead: 2, pads: 1.8, fx: 1.4 })
master({ low: 2, mud: -2.5, bite: 1, air: 4, width: .4, drive: .25, punch: .45, loud: 2 })
evolve({ harmony: 0, notes: .1, thin: 0, rest: 0, bridge: 0, counter: 0, drums: .3, lead: .3, fx: .4 })
// The shape of the song: how loud each of its 64 bars is.
all(x => x.postgain("<.42 .42 .42 .4 .4!4 .4!4 .42!4 .44!4 .46!4 .47!4 .47 .46 .46 .45 .38!4 .41 .45 .48 .48 .85!16 .62 .58 .54 .5 .47 .45 .43 .42>"))

const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
const hand = perlin.fast(5).range(.7, 1.14)

// The hill is C, Gm, B flat, F. The hollow is Am, F, Dm, and a G that takes its time to open.
let hill = "<[g3,c4,d4,g4] [g3,bb3,d4,f4] [f3,bb3,d4,f4] [f3,a3,c4,g4] [g3,c4,e4,g4] [g3,bb3,d4,f4] [f3,bb3,d4,f4] [f3,a3,c4,f4]>"
let hollow = "<[g3,a3,c4,e4] [f3,a3,c4,e4] [f3,a3,c4,d4] [[g3,c4,d4,g4] [g3,b3,d4,g4]]>"
let chords = "<0!32 1!8 0!24>".pick([hill, hollow])
let roots = "<0!32 1!8 0!24>".pick(["<c2 g1 bb1 f1>", "<a1 f1 d2 g1>"])
const tune = `<[g5@10 f5 e5] [d5@6 bb4@3 f5@3] [d5@9 c5@3] [c5@3 g4@3 a4@6] [g5@6 c6@3 g5@3] [f5@6 d5@6] [d5@3 f5@3 bb5@6] [a5@6 g5@3 f5@3]>`
const under = `<[e5@10 d5 c5] [bb4@6 g4@3 d5@3] [bb4@9 a4@3] [a4@3 e4@3 f4@6] [e5@6 g5@3 e5@3] [d5@6 bb4@6] [bb4@3 d5@3 f5@6] [f5@6 e5@3 c5@3]>`

fx: stack(
  // The strum: a soft guitar, or something that remembers being one. The resonance leans in as the path climbs, and a chorus of two opens it out to the sides.
  note(chords).arp("<[0 2 3 1 2 3 0 2 3 2 1 2] [0 1 3 2 1 3 0 3 2 1 2 3]>").layer(x => x.s("sawtooth").pan(.36), x => x.s("sawtooth").add(note(.07)).late(.012).pan(.66), x => x.s("triangle").velocity(1.2)).late(rand.range(0, .005)).attack(.004).decay("<.3!32 .5!8 .26!16 .4!8>").sustain(.08).release(.2).hpf(150)
    .lpf("<900 1000 1150 1300 1450 1600 1750 1900 1900!4 1700!4 1900!4 2200!4 2500!4 2000 1600 1300 1100 1300!2 1600!2 2000 2600 3400 4400 3200!8 4200!8 2800 2400 2000 1700 1400 1200 1050 950>".mul(perlin.slow(2).range(.75, 1.35)))
    .lpq("<2!16 3!16 1!8 2!16 3!8>").lpenv("<1.4!32 1!8 1.8!16 1.4!8>").lpdecay(.12)
    .gain("[.62 .34 .4]*4").velocity("<.5 .6 .7 .8 .85!8 .8!8 .75!8 .7 .65 .6 .55 .55!4 .6 .65 .7 .75 .6!16 .75!4 .7 .6 .5 .42>".mul(hand)),
  // Wind chimes: every third step, from anywhere.
  note(chords).arp("<[3 ~ ~ 2 ~ ~ 3 ~ ~ 1 ~ ~] [~ ~ ~ 3 ~ ~ ~ ~ ~ 2 ~ ~]>").add(note(12)).s("triangle").attack(.005).decay(.35).sustain(0).lpf(3000).gain("<.06!4 .1!4 .14!4 .18!4 .2!16 .3!8 .22!16 .2!4 .14!4>").pan(perlin.fast(3).range(.08, .92)),
  // Grass, and a gust before each new part.
  s("pink").attack(.9).release(1).hpf(900).lpf(perlin.range(1600, 5000).slow(3)).gain("<.05!12 .03!4 .02!16 .07!8 .02!16 .05!8>").pan("<.25 .75>"),
  s("white").attack(1.8).release(.05).hpf(500).lpf(600).lpenv(3.4).lpattack(1.8).gain("<0!15 .08 0!15 .1 0!7 .2 0!15 .16 0!8>").pan(sway(1, .35)).mask("<0!15 1 0!15 1 0!7 1 0!15 1 0!8>")
).delay("<.4!16 .28!16 .45!8 .25!16 .42!8>").delaysync(1/4).delayfeedback(.42).room("<.7!12 .45!20 .8!8 .4!16 .7!8>").roomsize(6).orbit(6)

lead: stack(
  // The tune, from the first bar: far away, then close, then as wide as the sky. A breath of air, a clear voice, and a bright edge that arrives last.
  note(tune).layer(x => x.s("triangle").velocity("<.9!40 .6!16 .9!8>"), x => x.s("supersaw").unison(3).detune(.14).spread(.8).velocity("<.4!8 .45!8 .5!16 .4!8 .9!16 .5!8>"))
    .attack("<.09!16 .05!16 .03!24 .08!8>").decay(.5).sustain(.65).release("<.5!16 .3!40 .5!8>").vib("4.8:.11").tremolo(4).tremolodepth("<.3!8 .15!24 0!24 .3!8>")
    .hpf("<600!4 450!4 320!4 260!4 200!40 300!8>").lpf("<1500 1700 1900 2100 2300!4 2400!4 2000!4 2300!4 2600!4 3000!4 2400 1900 1500 1200 0!8 3600!8 4600!8 3000 2400 2000 1700 1500 1400 1300 1200>").lpenv(.6).lpdecay(.25)
    .gain("<.16 .2 .24 .28 .32!4 .34!4 .36!4 .4!12 .38 .33 .27 .2 0!8 .5!16 .44 .38 .32 .26 .2 .15 .1 .06>").pan(sway(6, .12)).mask("<1!32 0!8 1!24>"),
  // A second voice in sixths and thirds. It finds the first one at bar 9, and leaves the hollow with it.
  note(under).layer(x => x.s("pulse").pw(sine.range(.25, .45).slow(3)).add(note(.07)), x => x.s("triangle").velocity(.8)).attack(.04).decay(.4).sustain(.55).release(.3).vib("4.5:.09").hpf(260)
    .lpf("<0!8 1200!4 1400!4 1600!8 1900!4 1500!4 0!8 2400!16 1600!4 1100!4>").gain("<0!8 .08 .12 .15 .17 .18!12 .16 .14 .12 .1 .07 .04 0!2 0!8 .26!16 .2 .16 .12 .08 0!4>").pan(sway(6, -.28)).mask("<0!8 1!22 0!10 1!20 0!4>"),
  // In the hollow, a quieter tune, low and close.
  note("<[e4@6 g4@3 a4@3] [c5@9 a4@3] [f4@6 a4@3 c5@3] [c5@6 b4@6]>").layer(x => x.s("triangle"), x => x.s("sawtooth").velocity(.35)).attack(.06).decay(.6).sustain(.6).release(.4).vib("4.6:.12").lpf("<0!32 1500!4 1700 2000 2400 3000 0!24>").gain("<0!32 .28 .36 .42!4 .44 .46 0!24>").pan(.45).mask("<0!32 1!8 0!24>")
).delay("<.5!8 .36!8 .25!15 .6 .5!7 .6 .26!15 .6 .5!8>").delaysync(1/4).delayfeedback("<.5!16 .35!16 .5!8 .35!16 .5!8>").room("<.9!8 .7!8 .5!16 .8!8 .45!16 .85!8>").roomsize(7).orbit(4)

pads: stack(
  note(chords).s("supersaw").unison(3).detune("<.12!32 .2!8 .18!24>").spread(1).attack("<.7!32 .8!8 .12!16 .6!8>").decay(.6).sustain(.8).release(.4).hpf(180)
    .lpf("<500 560 640 720 800 880 960 1040 1100!8 1200!8 1400!4 1200 1000 850 750 900!2 1100!2 1500 2100 2900 3800 2600!8 3600!8 2000 1600 1300 1100 900 750 600 500>".mul(sine.slow(5).range(.8, 1.25))).phaser("<.12!32 .2!8 .15!24>").phaserdepth("<.35!32 .7!8 .4!24>")
    .gain("<.06 .08 .1 .12 .15 .18 .2 .22 .24!8 .26!16 .26!4 .28 .31 .34 .38 .42!16 .36 .32 .28 .24 .2 .15 .1 .06>"),
  // Breath.
  note(chords).arp("<[2,3]!7 [[2,3] [2,3]]>").add(note(12)).s("sawtooth").vowel("<a o>").attack(.7).release(.6).vib("4.5:.1").gain("<0!24 .03 .05 .07 .09 .1!4 .16!8 .12!16 .06!4 0!4>").pan(sway(6, .3)).mask("<0!24 1!36 0!4>")
).room("<.8!16 .65!16 .85!8 .55!16 .8!8>").roomsize(7).orbit(5)

bass: stack(
  note(roots).s("triangle").attack(.04).decay(.8).sustain(.6).release(.25).lpf(500).velocity("<0!6 .2 .28 .35 .42 .5 .56 .6!16 .5!4 .42!8 .5!16 .5 .45 .4 .34 .28 .2 .12 0>").mask("<0!6 1!57 0>"),
  // It learns to walk while the brushes are still out: root, fifth, and octave, on the threes.
  note(roots).struct("<[x@3 x@3 x@3 x@3]!24 [x@3 x@2 x x@3 x@2 x]!40>").add(note("<[0 7 12 7]!24 [0 12 0 7 12 0]!40>")).s("sawtooth").lpf("<0!10 180 200 220 250 280 310 350 390 440 490 540 600 660 700!5 600 480 360 260 0!4 260 380 540 760 900!8 1100!8 700 500 360 260 0!4>").lpenv(1.6).lpdecay(.12).lpq(2).decay(.24).sustain(.35).release(.08)
    .velocity("<0!10 .1 .15 .2 .25 .3 .35 .4 .45 .5 .55 .6 .64 .68 .7!5 .6 .48 .34 .2 0!4 .25 .42 .6 .78 .9!16 .6 .45 .3 .15 0!4>").mask("<0!10 1!22 0!4 1!24 0!4>")
).orbit(3)

// The feet. A two-bar step on the way up, and a four-bar one at the top.
kick: s(`<~!10 [bd ~ ~ ~]!4 [bd ~ [~ ~ bd] ~]!2 [bd ~ [~ ~ bd] ~] [bd ~ [bd ~ ~] ~] [bd ~ [~ ~ bd] ~] [[bd ~ bd] ~ [bd ~ ~] ~] [bd ~ [~ ~ bd] ~] [bd ~ [bd ~ bd] ~] [bd ~ [~ ~ bd] ~] [[bd ~ bd] ~ [bd ~ ~] [~ ~ bd]]
    [bd ~ [bd ~ bd] ~]!2 [[bd ~ bd] ~ bd ~] [bd ~ [~ ~ bd] ~] [bd ~ bd ~] [bd ~ [~ ~ bd] ~] [bd ~ ~ ~]!2 ~!4 [bd ~ ~ ~] [bd ~ bd ~] [bd ~ bd [~ ~ bd]] [bd bd bd ~]
    [bd ~ [bd ~ bd] ~] [[bd ~ bd] ~ [~ ~ bd] [~ ~ bd]] [bd [~ ~ bd] bd ~] [[bd ~ bd] ~ bd [~ bd bd]] [bd ~ [bd ~ bd] ~] [[bd ~ bd] ~ [~ ~ bd] [~ ~ bd]] [bd [~ ~ bd] bd ~] [[bd ~ bd] ~ bd ~]
    [bd ~ [bd ~ bd] [~ ~ bd]] [[bd ~ bd] ~ [~ ~ bd] [~ ~ bd]] [bd [~ ~ bd] [bd ~ bd] ~] [[bd ~ bd] ~ bd [~ bd bd]] [bd ~ [bd ~ bd] [~ ~ bd]] [[bd ~ bd] ~ [~ ~ bd] [~ ~ bd]] [bd [~ ~ bd] [bd ~ bd] ~] [bd ~ bd ~]
    [bd ~ [~ ~ bd] ~]!2 [bd ~ ~ ~]!4 ~!2>`).bank("LinnDrum")
  .lpf("<0!10 160 185 215 250 300 370 460 600 800 1100 1600 2400 4000 6000 9000!4 5000 2500 1000 500 0!4 500 1200 3000 7000 9000!16 4000 2200 1200 700 450 300 0!2>")
  .gain("<0!10 .26 .3 .34 .38 .42 .46 .5 .54 .58 .62 .66 .7 .74 .78 .82!4 .74 .64 .52 .4 0!4 .4 .55 .7 .85 1!16 .74 .62 .5 .4 .3 .2 0!2>").mask("<0!10 1!22 0!4 1!26 0!2>")
  .pump("5:6", "<0!10 .1!6 .2!8 .3!4 .2!4 0!4 .2!2 .35!2 .5!16 .25!4 .1!4>").duckattack(.22).orbit(1)

// The hands. Brushes first, and quiet strokes everywhere, because a drummer is never doing nothing.
const crack = (r) => stack(s("gretsch:20").struct(r).gain(.7), s("gretsch:22").struct(r).hpf(300).gain("<.2!40 .55!16 .2!8>"), s("sd:1").bank("LinnDrum").struct(r).gain(.4),
  note("f#3").struct(r).s("sine").penv(12).pdecay(.03).decay(.13).sustain(0).gain(.3), s("white").struct(r).hpf(2600).decay(.2).sustain(0).gain("<.03!40 .1!16 .03!8>"))
hats: stack(
  // Brushes: a circle on the skin, and a tap on two and four.
  s("gretsch:3*12").gain("[.4 .16 .26]*4").hpf(300).lpf("<3000!12 4500!8 6000!12 5000!8 7000!16 4000!8>").velocity("<0!6 .15 .25 .35 .45 .55 .65 .75!8 .6!4 .5!4 .5 .55 .6 .65 .6!4 .5!4 .3!16 .7!4 .5 .35 .2 0>".mul(hand)).pan(sway(2, .22)).mask("<0!6 1!57 0>"),
  s("~ gretsch:2 ~ gretsch:2").hpf(200).gain(.6).velocity("<0!8 .3 .4 .5 .6 .7!6 .6 .5 .35 .2 0!34 .8 .8 .75 .65 .5 .3 0!2>").room(.4).mask("<0!8 1!14 0!34 1!6 0!2>"),
  // Sticks: they take over from the brushes a little at a time.
  crack("~ x ~ x").lpf("<0!18 2200 2800 3600 4600 6000 8000 10000!6 7000 4000 0!6 5000 9000 14000!16 0!8>").velocity("<0!18 .16 .24 .34 .46 .58 .7 .8 .86 .9 .84 .74 .6 .44 .28 0!6 .5 .8 1!16 0!8>").room("<.4!32 .5!32>").mask("<0!18 1!14 0!6 1!18 0!8>"),
  s("gretsch:21").struct("<[~ ~ [~ ~ x] [~ x ~]] [[~ ~ x] ~ [~ x ~] [~ ~ x]] [~ [~ ~ x] ~ [~ x ~]] [[~ ~ x] ~ [~ x x] [~ x x]]>").hpf(220).gain(.42).velocity(hand).pan(.4).mask("<0!20 1!10 0!10 1!16 0!8>"),
  // The hats open and close with the foot, and the ride takes over at the very top.
  s("<[gretsch:4 gretsch:4 gretsch:4]*4 [[gretsch:4 gretsch:4 gretsch:4]*3 [gretsch:4 ~ gretsch:16]]>").hpf(1500).gain("[.62 .24 .4]*4").velocity("<0!14 .15 .22 .3 .38 .46 .54 .62 .7 .76 .8 .85!4 .7 .55 .4 .25 0!5 .4 .6 .85 1!8 .55!8 0!8>".mul(hand)).pan(.62).mask("<0!14 1!18 0!5 1!19 0!8>"),
  s("[gretsch:19 ~ gretsch:19]*4").gain("[.42 1 .26]*4").hpf(900).velocity(hand).pan(.3).mask("<0!48 1!8 0!8>"),
  s("gretsch:10").struct("~ x ~ x").gain(.3).mask("<0!10 1!54>"),
  s("tb*4").bank("LinnDrum").gain("[.08 .22]*2").pan(.74).velocity("<0!24 .4 .5 .6 .6 0!12 1!16 0!8>").mask("<0!24 1!4 0!12 1!16 0!8>"),
  // Toms: a low roll out of the hollow, and falls that turn each corner.
  s("gretsch:15").struct("<[x ~ ~ ~] [x ~ [x ~ x] ~] [x [~ ~ x] x [~ x x]] [x*3 x*3 x*3 ~]>").gain(.62).velocity("<0!36 .35 .5 .7 .9 0!24>").room(.45).pan(sway(1, .2)).mask("<0!36 1!4 0!24>"),
  s("<0!7 1 0!7 2 0!7 2 0!7 1 0!11 1 0!3 3 0!3 2 0!3 4 0!8>".pick(["~", "~ ~ ~ [~ gretsch:0 gretsch:1]", "~ ~ [~ ~ gretsch:0] [gretsch:0 gretsch:1 gretsch:1]", "~ ~ [gretsch:12 gretsch:12 gretsch:12] [gretsch:15 gretsch:15 gretsch:15]",
    "~ [~ ~ gretsch:9] [gretsch:12 gretsch:12 gretsch:15] [gretsch:15 gretsch:15 gretsch:22]"]))
    .gain(.75).room(.4).pan(saw.range(.25, .75)).velocity("<0!7 .3 0!7 .6 0!7 .7 0!7 .55 0!11 .6 0!3 1 0!3 .6 0!3 1 0!8>"),
  s("cr").bank("LinnDrum").hpf(400).gain("<0!16 .1 0!23 .26 0!7 .24 0!7 .2 0!7>").room(.6).mask("<0!16 1 0!23 1 0!7 1 0!7 1 0!7>")
).roomsize(4).orbit(2)
