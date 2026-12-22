// Plasticmind overture / demoscene metal / 125 bpm
// From PlasticMind's Scream Tracker song of 1999: the chimes in threes, the two-part riff, the falls, and the electric guitars that it always had in mind.
// 1 to 12: chimes in the dark, and an amp warming up. 13 to 28: the riff, and the guitars behind a door. 29 to 40: the falls, and one guitar alone. 41 to 56: both guitars, wide open. 57 to 64: chimes.
setcpm(125/4)
faders({ kick: .85, drums: 1.6, bass: 1.6, lead: .85, pads: 1.1, fx: 3.2 })
master({ low: 1.5, mud: -2, bite: 1, air: 3, width: .35, drive: .3, punch: .55, loud: 2 })
evolve({ harmony: 0, notes: 0, thin: 0, rest: 0, bridge: 0, counter: 0, drums: .4, lead: .3, fx: .3 })
// The shape of the song: how loud each of its 64 bars is.
all(x => x.postgain("<.24 .24 .24 .25 .25 .26 .26 .27 .28 .29 .3 .32 .34!4 .38!4 .42!4 .46 .46 .45 .44 .36!4 .4!4 .43 .47 .5 .52 .85!16 .42 .4 .37 .34 .31 .28 .25 .23>"))

const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
const hand = perlin.fast(5).range(.72, 1.12)

// Gm F, E flat F, Gm F, Cm B flat, and a second time that climbs home through Dm. Every chord holds a G or an F, so the chimes belong to all of them.
let chords = `<[[g3,bb3,d4,g4] [f3,a3,c4,f4]] [[g3,bb3,eb4,g4] [f3,a3,c4,f4]] [[g3,bb3,d4,g4] [f3,a3,c4,f4]] [[g3,c4,eb4,g4] [f3,bb3,d4,f4]]
  [[g3,bb3,d4,g4] [f3,a3,c4,f4]] [[g3,bb3,eb4,g4] [f3,bb3,d4,f4]] [[g3,c4,eb4,g4] [f3,a3,d4,f4]] [[g3,bb3,eb4,g4] [f3,a3,c4,f4]]>`
let roots = "<[g1 f1] [eb1 f1] [g1 f1] [c2 bb1] [g1 f1] [eb1 bb1] [c2 d2] [eb1 f1]>"
let power = "<[g2 f2] [eb2 f2] [g2 f2] [c3 bb2] [g2 f2] [eb2 bb2] [c3 d3] [eb3 f3]>"
const theme = `<[d5@6 bb4@2 c5@6 a4@2] [bb4@6 g4@2 a4@5 c5@3] [d5@6 g5@2 f5@6 c5@2] [eb5@6 c5@2 d5@6 f5@2]
  [g5@6 d5@2 f5@6 c5@2] [eb5@6 bb4@2 d5@4 f5@4] [g5@6 eb5@2 f5@6 a5@2] [bb5@6 g5@2 a5@4 c6@4]>`
const under = `<[bb4@6 g4@2 a4@6 f4@2] [g4@6 eb4@2 f4@5 a4@3] [bb4@6 d5@2 c5@6 a4@2] [c5@6 g4@2 bb4@6 d5@2]
  [d5@6 bb4@2 c5@6 a4@2] [bb4@6 g4@2 bb4@4 d5@4] [eb5@6 c5@2 d5@6 f5@2] [g5@6 eb5@2 f5@4 a5@4]>`
// Two takes of the same part, one on each side, a hair apart. That is how a guitar gets wide.
const twice = (x, w) => stack(x.add(note(-.04)).pan(.5 - w), x.add(note(.04)).late(.006).pan(.5 + w))
const guitar = (x) => x.s("sawtooth").amped(.75).penv(-.8).pdecay(.05).attack(.004).decay(.8).sustain(.75).release(.1).vib("5.3:.13")

fx: stack(
  // The chimes: f, g, and a rest, against the beat. The second pair answers three steps later, so it always lands on the same note.
  note("<[f4 g4 ~ f4 g4 ~ f4 g4 ~ f4 g4 ~ d5 ~ c5 ~] [f4 g4 ~ f4 g4 ~ f4 g4 ~ f4 g4 ~ c5 ~ d5 ~]>").layer(x => x.pan(.28), x => x.add(note(12)).late(3/16).velocity(.45).pan(.78))
    .layer(x => x.s("triangle"), x => x.s("sawtooth").velocity(.3)).attack(.003).decay("<.2!12 .16!16 .24!36>").sustain(.05).release(.1)
    .lpf("<900 1000 1150 1300 1500 1700 1900 2200 2500 2800 3100 3400 3000!4 2400!4 1900!4 1500!4 0!28 2600 2400 2200 2000 1800 1600 1300 1000>".mul(sine.slow(3).range(.8, 1.25))).lpq("<2!12 1!44 2!8>")
    .gain("<.3 .38 .46 .52 .56!8 .5!4 .42!4 .34!4 .24 .16 .1 .05 0!28 .3 .42 .5 .54 .5!4>").velocity(hand).mask("<1!28 0!28 1!8>").delay(.4),
  // The falls: each chord runs down in threes. One side fades as the other rises. Only the start of each chord goes to the echo, so no echo outlives its chord.
  stack(
    note(chords).arp("[3 2 1 3 2 1 3 2]*2").gain("[1 .83 .67 .5 .33 .5 .67 .83]*2").pan(.12),
    note(chords).arp("[3 2 1 3 2 1 3 2]*2").gain("[.33 .5 .67 .83 1 .83 .67 .5]*2").pan(.88).add(note("<0!40 12!24>"))
  ).add(note(12)).s("triangle").attack(.003).decay(.15).sustain(.06).release(.08).delay("[.32!4 0!4]*2")
    .lpf("<0!20 900 1100 1300 1500 1700 1900 2100 2300 2600!4 3000!4 3400 3900 4400 5000 3600!8 4600!8 3000 2200 1500 900 0!4>")
    .velocity("<0!20 .1 .14 .18 .22 .26 .3 .36 .44 .56!4 .6!4 .6!4 .4!16 .34 .24 .14 .06 0!4>").mask("<0!20 1!40 0!4>"),
  // The amp, humming one long note before each entrance.
  note("d5").s("sawtooth").amped(1).attack(1.6).release(.3).tremolo(6.4).tremolodepth(.35).lpf("<0!10 900 1600 0!26 1200 2400 0!24>").gain("<0!10 .05 .1 0!26 .06 .12 0!24>").pan(sway(1, .3)).mask("<0!10 1!2 0!26 1!2 0!24>"),
  // A breath in, one bar long, that stops where the next part starts.
  s("white").attack(1.8).release(.04).hpf(500).lpf(700).lpenv(3.6).lpattack(1.8).gain("<0!11 .1 0!15 .14 0!11 .22 0!15 .18 0!8>").pan(sway(1, .3)).mask("<0!11 1 0!15 1 0!11 1 0!15 1 0!8>")
).delaysync(3/16).delayfeedback(.36).room("<.6!12 .4!16 .75!12 .35!16 .65!8>").roomsize(6).orbit(6)

lead: stack(
  // The first guitar. You hear it through a door, then alone in the room, and then through everything.
  twice(guitar(note(theme)).lpf("<0!16 600 700 850 1000 1200!4 1300 1100 900 700 1900 2100 2300 2500 2700!4 2900 3200 3500 3900 4300!8 5000!8 3000 1800 1100 700 0!4>").lpenv(.5).lpdecay(.12)
    .gain("<0!16 .1 .13 .16 .2 .24!4 .24 .2 .16 .1 .34!4 .38!4 .42 .46 .5 .54 .62!16 .5 .34 .2 .1 0!4>"), .24).mask("<0!16 1!44 0!4>"),
  // The second one, in thirds under it.
  twice(guitar(note(under)).lpf("<0!36 1500 2000 2600 3200 3600!8 4400!8 2200 1200 0!6>").gain("<0!36 .12 .2 .28 .36 .44!16 .3 .15 0!6>"), .42).mask("<0!36 1!22 0!6>")
).delay("<0!16 .2!12 .42!12 .22!15 .5 .45!8>").delaysync(3/8).delayfeedback(.34).room("<.7!28 .6!12 .3!16 .8!8>").roomsize(5).orbit(4)

pads: stack(
  note(chords).s("supersaw").unison(4).detune("<.12!28 .18!12 .16!24>").spread(1).attack("<.3!28 .25!12 .05!16 .3!8>").decay(.4).sustain(.8).release(.16).hpf("<160!28 200!12 320!16 180!8>")
    .lpf("<0!4 400 460 540 640 760!4 900!4 1050!4 1200!4 1300!4 1100!4 1300!4 1700 2300 3000 3800 3400!16 2200 1600 1150 850 650 500 400 320>".mul(sine.slow(6).range(.85, 1.2))).phaser(.14).phaserdepth("<.2!28 .5!12 .25!24>")
    .gain("<0!4 .08 .12 .16 .2 .24!8 .26!8 .3!4 .34!8 .36!4 .3!16 .34 .3 .26 .22 .18 .14 .1 .05>").mask("<0!4 1!60>"),
  // The rhythm guitars: the heel of the hand on the strings, except where a chord begins.
  twice(note(power).struct("[x ~ x x ~ x x ~ x x ~ x x ~ x x]").fifths().amped(.6).attack(.003).decay("[.2 .06 .07 .06 .06 .07 .06 .06]*2").sustain(0).release(.03)
    .lpf("<0!16 500 580 660 760 860!4 900 800 650 480 0!8 700 1000 1500 2200 2600!8 3200!8 1200 500 0!6>").lpenv(1.4).lpdecay(.05)
    .gain("<0!16 .14 .2 .26 .32 .38!4 .38 .32 .24 .14 0!8 .2 .32 .46 .58 .62!16 .4 .2 0!6>").velocity("[1 .5 .7 .75 .5 .7 .75 .5 1 .7 .5 .7 .75 .5 .75 .85]"), .42).mask("<0!16 1!12 0!8 1!22 0!6>"),
  // And the chords left ringing, once the door is open.
  twice(note(power).fifths().amped(.5).attack(.004).decay(.7).sustain(.45).release(.08).lpf("<0!40 2400!8 3000!8 1400 0!7>").gain("<0!40 .3!8 .36!8 .2 0!7>"), .3).mask("<0!40 1!17 0!7>")
).room("<.6!28 .75!12 .25!16 .6!8>").roomsize(6).orbit(5)

bass: stack(
  note(roots).s("triangle").attack(.06).release(.2).velocity("<0!6 .2 .3 .42!4 .3!4 .2!12 .4!8 .3 .24 .18 .1 .25!16 .35!4 .3 .22 .14 0>").mask("<0!6 1!57 0>"),
  // The two-part riff, and then the gallop.
  note(roots).struct("<[x@4 x@2 x x@2 x x@2 x@4]!28 [x ~ x x ~ x x ~ x x ~ x x x x x]!36>").add(note("<[0 12 0 0 12 0 0]!28 [0 0 12 0 0 12 0 0 12 0 12]!36>")).s("sawtooth").ftype("ladder").drive(1.3)
    .lpf("<0!12 160 185 215 250 290 330 380 430 490 550 610 660 560 420 300 200 0!8 200 320 480 700 850!8 1050!8 500 330 220 0!5>").lpenv(2).lpq("<3!28 1!12 4!24>").lpdecay(.12).decay(.22).sustain(.4).release(.05)
    .velocity("<0!12 .35 .42 .5 .56 .62 .68 .74 .8!5 .7 .55 .4 .22 0!8 .3 .5 .7 .88 1!16 .7 .45 .22 0!5>").mask("<0!12 1!16 0!8 1!23 0!5>")
).orbit(3)

// The beat from the file trips in threes over the bar line. In the finale it runs, and every fourth bar it stumbles on purpose.
kick: s(`<~!12 [bd:1 ~ ~ ~]!4 [bd:1 ~ ~ bd:1 ~ ~ bd:1 ~ ~ ~ bd:1 ~ ~ ~ ~ ~]!11 [bd:1 ~ ~ ~] ~!8 [bd:1 ~ ~ ~]!2 [bd:1 ~ bd:1 ~] [bd:1 bd:1 bd:1 ~]
  [bd:1*4]!3 [bd:1 bd:1 [~ bd:1] [bd:1 ~ ~ bd:1]] [bd:1*4]!3 [bd:1 bd:1 bd:1 ~] [bd:1*4]!3 [bd:1 [~ bd:1] bd:1 [bd:1 ~ ~ bd:1]] [bd:1*4]!3 [bd:1 bd:1 ~ ~] [bd:1 ~ bd:1 ~]!2 [bd:1 ~ ~ ~]!2 ~!4>`).bank("RolandTR909")
  .lpf("<0!12 130 150 175 200 240 300 380 500 700 1000 1500 2400 4000 5000 2400 700 0!8 220 500 1300 4000 9000!16 2800 900 350 200 0!4>")
  .gain("<0!12 .3 .35 .4 .45 .5 .54 .58 .62 .66 .7 .74 .78 .82 .82 .7 .5 0!8 .4 .55 .7 .85 1!16 .74 .54 .38 .24 0!4>").mask("<0!12 1!16 0!8 1!24 0!4>")
  .pump("3:5:6", "<0!12 .15!4 .3!4 .45!8 0!8 .2!2 .35!2 .6!16 .35!4 0!4>").duckattack(.17).orbit(1)

// One snare from four things struck together: a drum, a drum that somebody hit too hard, a low thump, and air.
const crack = (r) => stack(s("sd:3").bank("RolandTR909").struct(r).gain(.62), s("gretsch:22").struct(r).hpf(220).gain(.5),
  note("g3").struct(r).s("sine").penv(14).pdecay(.03).decay(.12).sustain(0).gain(.4), s("white").struct(r).hpf(2200).decay(.16).sustain(0).gain(.1))
hats: stack(
  crack("<[~ ~ ~ ~ x ~ ~ ~ ~ ~ ~ ~ x ~ ~ ~]!64>").lpf("<0!16 1400 1800 2400 3200 4200 5400 7000 9000!4 3500 0!10 2500 6000 14000!16 3000 1200 0!6>").room("<.5!28 .25!28 .6!8>")
    .velocity("<0!16 .14 .2 .28 .38 .5 .62 .74 .84 .9 .9 .8 .5 0!10 .45 .75 1!16 .55 .28 0!6>").mask("<0!16 1!12 0!10 1!20 0!6>"),
  // The soft strokes that the file puts between them.
  s("gretsch:21").struct("<[~ ~ ~ ~ ~ ~ ~ x ~ x ~ ~ ~ ~ x ~] [~ ~ x ~ ~ ~ ~ x ~ x ~ ~ ~ ~ x x]>").hpf(200).gain(.3).velocity(hand).pan(.42).mask("<0!20 1!7 0!13 1!16 0!8>"),
  s("<[hh:0 hh:1 hh:2 hh:1]*4 [[hh:0 hh:1 hh:2 hh:1]*3 [hh:0 hh:1*2 hh:2 hh:1]]>").bank("RolandTR909").hpf(5500).decay("[.05 .02 .035 .06]*4").sustain(0).gain("[.46 .16 .34 .22]*4")
    .velocity("<0!12 .1 .16 .22 .3 .38 .46 .54 .62 .7 .78 .85 .9 .9 .8 .55 .28 0!8 .25 .45 .7 .9 1!16 .6 .35 .15 0!5>".mul(hand)).pan(sway(2, .22)).mask("<0!12 1!16 0!8 1!23 0!5>"),
  s("[~ oh:1]*4").bank("RolandTR909").clip(.45).gain(.34).velocity("<0!20 .25 .45 .65 .85 1 .9 .6 .3 0!10 .4 .7 1!16 .5 .2 0!6>").pan(.6).mask("<0!20 1!8 0!10 1!20 0!6>"),
  // A ride over the last eight bars.
  s("rd*4").bank("RolandTR909").hpf(3000).gain("[.2 .13]*2").pan(.32).mask("<0!48 1!8 0!8>"),
  // Toms that roll from one side to the other before each new part.
  s("<0!15 1 0!11 1 0!19 2 0!7 1 0!8>".pick(["~", "~ ~ [ht ht mt mt] [mt lt lt lt]", "~ [ht ~ ht ht] [mt mt lt mt] [lt lt lt lt]"])).bank("RolandTR909").speed(.85).gain(.5).room(.35).pan(saw.range(.2, .8)).velocity("<0!15 .35 0!11 .5 0!19 1 0!7 .9 0!8>"),
  s("gretsch:20*16").hpf(250).gain(saw.range(.04, .4).slow(4)).lpf(saw.rangex(900, 9000).slow(4)).pan(sway(1, .15)).mask("<0!36 1!4 0!24>"),
  s("cr").struct("<x ~!7>").bank("RolandTR909").hpf(400).gain("<.1!40 .28!16 .16!8>").room(.5).mask("<0!16 1!12 0!12 1!20 0!4>")
).roomsize(3).orbit(2)
