// Geranium dance / uplifting trance / 126 bpm
// From PlasticMind's Scream Tracker 3 song: the open fifths that start it, and the bright tune that skips in threes.
// 1 to 16: petals, and a pulse behind them. 17 to 28: the garden. 29 to 40: the tune, alone, and then the climb. 41 to 56: full sun. 57 to 64: petals again.
setcpm(126/4)
faders({ kick: .7, drums: 2.2, bass: 1.9, lead: 1.9, pads: 1.35, fx: 2.3 })
master({ low: 1.5, mud: -2, bite: 1, air: 3, width: .35, drive: .2, punch: .45, loud: 1.5 })
evolve({ harmony: 0, notes: .1, thin: 0, rest: 0, bridge: 0, counter: 0, drums: .4, lead: .3, fx: .3 })
// The shape of the song: how loud each of its 64 bars is.
all(x => x.postgain("<.52!4 .5!4 .48!4 .48!4 .48!4 .5!8 .48!2 .46!2 .42!2 .44!2 .46 .49 .52 .54 .85!16 .62 .58 .55 .52 .5 .48 .46 .44>"))

const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
const hand = perlin.fast(5).range(.75, 1.1)
const pluck = (x) => x.s("triangle").fm(.8).fmh(1).fmdecay(.1).fmsustain(.1).attack(.003).decay(.4).sustain(.12).release(.3)

// It opens on two wide chords, C sharp and B, and four bars lead from there into the garden. That is C sharp, Fm, B flat minor, F sharp, and then A flat to turn around.
let wide2 = "<[c#4,eb4,ab4,c#5] [b3,c#4,f#4,b4]>"
let sunny = `<[c#4,f4,ab4,c#5] [c4,f4,ab4,c5] [bb3,c#4,f4,bb4] [bb3,c#4,f#4,ab4]
  [c#4,f4,ab4,c#5] [c4,eb4,ab4,c5] [bb3,c#4,f4,bb4] [[bb3,c#4,f#4,bb4] [c4,eb4,ab4,c5]]>`
let chords = "<0!12 1!48 0!4>".pick([wide2, sunny])
let roots = "<0!12 1!48 0!4>".pick(["<c#2 b1>", "<c#2 f1 bb1 f#1 c#2 c2 bb1 [f#1 ab1]>"])
const tune = `<[ab4@3 c#5@3 c#5@3 c#5@3 f#5@2 f5@2] [ab5@3 ab5@3 ab5@3 ab5@3 f5@2 ab5@2] [f5@3 c#5@3 bb4@3 bb4@3 c#5@2 bb4@2] [ab4@3 f#4@3 ab4@3 eb4@3 f#4@2 ab4@2]
  [ab4@3 c#5@3 c#5@3 c#5@3 f5@2 c#5@2] [ab5@3 eb5@3 ab5@2 eb5@2 c5@2 bb4@2 ab4@2] [f5@3 c#5@3 bb4@2 c#5@2 eb5@2 f5@2 c#5@2] [f#5@3 f#5@3 f#5@2 eb5@2 c5@2 bb4@2 ab4@2]>`

fx: stack(
  // One long breath in, and it stops where the next part starts.
  s("white").attack(1.8).release(.04).hpf(500).lpf(650).lpenv(3.5).lpattack(1.8).gain("<0!7 .08 0!7 .08 0!11 .1 0!11 .2 0!7 .1 0!7 .16 0!8>").pan(sway(1, .35)),
  // The petals: a root, its fifth, and the note above, rolling upward and left to ring.
  pluck(note("<[c#4 ab4 eb5@4 c#4 ab4] [eb5@3 ab4@2 eb5@3] [b3 f#4 c#5@4 b3 f#4] [c#5@3 f#4@2 c#5@3]>")).lpf("<900 1000 1100 1250 1400 1600 1800 2000 2200!4 0!48 1300 1200 1050 950>")
    .gain("<.5!8 .42 .34 .25 .14 0!48 .2 .34 .46 .52>").velocity(hand).pan(sway(4, .22)).mask("<1!12 0!48 1!4>"),
  // The same roll, on the chords of the garden. It gets busier, brighter, and wider.
  note(chords).arp("<[0 2 3 ~ 0 2 3 ~]*2!16 [0 2 3 1 0 2 3 2]*2!12 [0 ~ 2 ~ 3 ~ 2 ~]*2!8 [0 1 2 3]*4!4 [0 2 3 1 0 2 3 2 3 1 2 3 0 2 3 1]!16 [0 2 3 ~ 0 2 3 ~]*2!8>").s("supersaw").unison(2).detune(.14).spread("<.3!16 .6!12 .3!12 .9!16 .5!8>").attack(.003).decay("<.12!28 .2!8 .14!28>").sustain(.08).release(.08)
    .lpf("<0!8 400 450 500 560 640 720 820 940 1080 1240 1420 1600 1800 2000 2200 2400 2500 2000 1500 1100 700!4 800!4 1000 1500 2200 3200 4000!16 2600 1800 1200 850 600 450 0!2>".mul(sine.slow(3).range(.8, 1.25))).lpq("<1.5!36 3 4 5 5 2!24>")
    .gain("[.6 .4 .5 .44]*4").velocity("<0!8 .3 .36 .42 .48 .54 .6 .66 .72 .8!8 .7 .6 .5 .4 .3!8 .5 .65 .8 .9 .8!16 .65 .52 .4 .28 .18 .1 0!2>").pan(sway(2, "<.15!28 .1!12 .35!16 .2!8>")).mask("<0!8 1!54 0!2>"),
  s("white*16").hpf(saw.rangex(900, 7000).slow(4)).decay(.08).sustain(0).gain(saw.range(0, .13).slow(4)).mask("<0!12 1!4 0!20 1!4 0!24>")
).delay(.38).delaysync(3/16).delayfeedback(.45).room(.45).roomsize(5).orbit(6)

pads: stack(
  note(chords).s("supersaw").unison(4).detune("<.12!16 .16!12 .22!12 .2!24>").spread(1).attack("<.6!16 .2!12 .5!12 .06!16 .5!8>").decay(.5).sustain(.8).release(.35).hpf(170)
    .lpf("<450 480 520 570 630 700 780 870 950!4 1050!4 1150!4 1350!4 1550!4 1200!4 1000!4 1300 1800 2500 3400 3600!16 2400 1800 1400 1050 800 650 550 480>".mul(sine.slow(5).range(.85, 1.2)))
    .gain("<.1 .13 .16 .19 .22!4 .26!8 .28!12 .36!8 .38!4 .44!16 .36 .32 .28 .25 .22 .18 .14 .11>").pan(sway(7, .1)),
  // Sun through the leaves: high strings that shimmer.
  note(chords).arp("<[1,3]!7 [[1,3] [1,3]]>").add(note(12)).s("sawtooth").tremolo("<6!28 8!12 9!24>").tremolodepth(.45).attack(.5).release(.4).lpf(perlin.range(1500, 4000).slow(3)).gain("<0!20 .05!4 .08!4 .13!8 .16!4 .14!16 .08!4 0!4>").pan(sway(5, .3)).mask("<0!20 1!40 0!4>")
).room(.7).roomsize(7).orbit(5)

lead: stack(
  // The tune, first on something soft.
  pluck(note(tune).add(note("0,-12"))).lpf("<0!28 1300!2 1600!2 2000!4 2400!2 2800!2 0!24>").gain("<0!28 .3 .4 .5 .56!5 .5 .44 .36 .28 0!24>").velocity(hand).mask("<0!28 1!12 0!24>"),
  // Then on everything.
  note(tune).s("supersaw").unison(5).detune(.15).spread(.7).attack(.008).decay(.3).sustain("<.35!40 .5!24>").release(.14)
    .lpf("<0!32 600 750 950 1200 1600 2200 3000 4000 4600!8 6200!8 2800 1700 1000 600 0!4>").lpenv(.8).lpdecay(.15)
    .gain("<0!32 .08 .12 .17 .22 .28 .34 .4 .46 .62!16 .48 .36 .24 .12 0!4>").mask("<0!32 1!28 0!4>"),
  // A second voice that runs around it.
  note(sunny).arp("[3 2 1 2 3 2 1 0]*2").add(note(12)).s("pulse").pw(.3).decay(.11).sustain(.1).release(.05).lpf(perlin.range(1400, 3600).fast(.5)).gain("[.26 .16]*8").pan(sway(1.5, .4)).mask("<0!48 1!8 0!8>")
).delay("<.42!36 .3!4 .24!15 .55 .45!8>").delaysync(3/16).delayfeedback("<.48!36 .34!20 .48!8>").room("<.65!36 .4!20 .65!8>").roomsize(5).orbit(4)

bass: stack(
  note(roots).struct("[~ x x x]*4").add(note("<[0 0 0 12]*4!16 [0 0 12 0]*4!48>")).s("sawtooth").lpf("<0!8 160 175 190 210 235 260 290 330 380 430 490 560 640 720 800 850 850!4 600 400 260 180 0!4 210 340 510 730 950!8 1200!8 750 500 340 240 170 0!3>").lpenv(2).lpdecay(.09).lpq(3)
    .decay(.13).sustain(.3).velocity("<0!8 .3 .35 .4 .45 .5 .55 .6 .65 .7!12 .55 .4 .25 .12 0!4 .25 .42 .6 .78 1!16 .75 .58 .42 .28 .14 0!3>").mask("<0!8 1!24 0!4 1!25 0!3>"),
  note(roots).attack(.08).release(.3).s("triangle").lpf(420).velocity("<0!4 .2!4 .3!8 0!8 .2 .3 .4 .5 .6!8 .5 .4 .3 .2 0!16 .2 .3 .35 .35 .35 .3 .25 .2>").mask("<0!4 1!12 0!8 1!16 0!16 1!8>")
).orbit(3)

// Steps in the hall, and then they are dancing.
kick: s("<~!8 [bd:1 ~ ~ ~]!4 [bd:1 ~ bd:1 ~]!4 bd:1*4!12 [bd:1 ~ bd:1 ~]!2 [bd:1 ~ ~ ~]!2 ~!4 bd:1*4!4 bd:1*4!18 [bd:1 ~ bd:1 ~]!2 [bd:1 ~ ~ ~]!3 ~>").bank("RolandTR909")
  .lpf("<9000!8 130 145 160 180 200 230 270 320 400 520 700 950 1400 2200 3600 6000 9000!4 2600 900 380 200 9000!4 200 350 700 1500 9000!16 3500 1200 500 280 200 160 140 9000>")
  .gain("<0!8 .28 .32 .36 .4 .44 .48 .52 .56 .6 .64 .68 .72 .76 .8 .82 .84 .84!4 .66 .5 .38 .28 0!4 .26 .36 .46 .58 1!16 .78 .6 .46 .36 .28 .2 .14 0>")
  .pump("3:5:6", "<0!8 .1!4 .2!4 .3!4 .45!4 .55!4 .3!4 0!4 .2 .3 .4 .5 .75!16 .45!4 .2!4>").orbit(1)
hats: stack(stack(
  s("hh*16").gain("[.14 .3 .5 .3]*4").velocity("<0!14 .08 .12 .18 .24 .3 .38 .46 .54 .62 .7 .76 .8 .8 .8 .55 .35 .2 .1 0!4 .1 .2 .35 .5 1!16 .75 .5 .3 .15 0!4>".mul(hand)).pan(sway(2, .18)).mask("<0!14 1!18 0!4 1!24 0!4>"),
  s("[~ oh:1]*4").clip(.5).gain(.42).velocity("<0!18 .15 .25 .35 .5 .65 .8 .9 1 1 1 .6 .3 0!8 .4 .7 1!16 .6 .3 0!6>").mask("<0!18 1!12 0!8 1!20 0!6>"),
  s("~ cp ~ cp").gain(.5).room(.3).velocity("<0!20 .2 .35 .5 .65 .8 .9 1 1 .6 .3 0!8 .4 .7 1!16 .6 .3 0!6>").mask("<0!20 1!10 0!8 1!20 0!6>"),
  s("hh:2*16").hpf(7000).decay(.03).sustain(0).gain("[.1 .2 .14 .24]*4").pan(.7).velocity("<0!24 .4 .6 .8 1 .6 .3 0!18 1!10 .5 .25 0!4>").mask("<0!24 1!6 0!18 1!12 0!4>"),
  s("<sd*4 sd*8 sd*16 [sd*16@3 ~]>").gain("<.08 .13 .2 .27>").lpf("<1200 2200 3800 6000>").mask("<0!36 1!4 0!24>"),
  s("cr").struct("<x ~!7>").gain(.28).room(.4).mask("<0!40 1!16 0!8>")
).bank("RolandTR909"),
  // What the hands leave behind: a thump, a real drum in the next room, and air.
  stack(note("g#3").struct("~ x ~ x").s("sine").penv(14).pdecay(.03).decay(.13).sustain(0).gain(.4), s("gretsch:22").struct("~ x ~ x").hpf(260).gain(.42), s("white").struct("~ x ~ x").hpf(2400).decay(.2).sustain(0).gain(.1)).lpf("<0!20 2500 3300 4400 6000 8000 9000!3 6000 3000 0!8 4000 8000 14000!16 5000 2000 0!6>").room("<.35!40 .25!16 .5!8>")
    .velocity("<0!20 .2 .35 .5 .65 .8 .9 1 1 .6 .3 0!8 .4 .7 1!16 .6 .3 0!6>").mask("<0!20 1!10 0!8 1!18 0!8>"),
  // Toms that cross the room at the end of a section.
  s("<0!15 1 0!11 1 0!11 2 0!7 1 0!7 3 0!8>".pick(["~", "~ ~ ~ [mt mt lt lt]", "~ ~ [ht ht ~ mt] [mt lt ~ lt]", "~ [~ ht ~ ht] [mt ~ mt lt] [lt lt lt lt]"])).bank("RolandTR909").speed(.85).gain(.46).room(.35).pan(saw.range(.2, .8)).velocity("<0!15 .3 0!11 .4 0!11 .8 0!7 .6 0!7 1 0!8>")
).roomsize(3).orbit(2)
