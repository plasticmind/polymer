// Quicksilver / demoscene electro / 144 bpm
// From PlasticMind's Scream Tracker 3 song of 1999: one restless riff of four notes, and a bass that never sits still.
// 1 to 12: the riff, melting. 13 to 32: it finds a body. 33 to 44: it slows to half, and thinks. 45 to 60: liquid. 61 to 64: it pools.
setcpm(144/4)
faders({ kick: .7, drums: 2.3, bass: 1.6, lead: 2, pads: 1.5, fx: 2.2 })
master({ low: 1, mud: -1.5, bite: .5, air: 2, width: .35, drive: .15, punch: .35, loud: 1.5 })
evolve({ harmony: 0, notes: .1, thin: 0, rest: 0, bridge: 0, counter: 0, drums: .4, lead: .3, fx: .4 })
// The shape of the song: how loud each of its 64 bars is.
all(x => x.postgain("<.54!8 .56!4 .56!4 .56!8 .58!8 .54!4 .54!4 .56 .6 .64 .68 .9!16 .68 .6 .52 .46>"))

const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
const hand = perlin.fast(6).range(.7, 1.12)

// Cm, A flat, Fm, and E flat over G, two bars each, with a Gm at the very end. The riff stays, so every chord gives the same four notes a new meaning.
let chords = "<[g3,bb3,c4,eb4]!2 [ab3,c4,eb4,g4]!2 [ab3,c4,eb4,f4]!2 [g3,bb3,eb4,g4] [[g3,bb3,eb4,g4] [g3,bb3,d4,f4]]>"
let roots = "<c2!2 ab1!2 f1!2 g1!2>"
const riff = note("<[eb5 d5 bb4@2 c5@2 eb5 d5 bb4@2 c5@2 eb5 d5 bb4@2] [c5@4 eb5@4 bb4@3 c5@3 eb5 d5]>")

lead: stack(
  // The riff. The file repeats it two steps later and then four, each time at half the volume. Here, each echo is a different metal.
  stack(riff.s("pulse").pw(sine.range(.18, .45).slow(5)), riff.s("sawtooth").late(2/16).velocity(.45).pan(.78), riff.add(note(-12)).s("triangle").late(4/16).velocity(.5).pan(.2))
    .attack(.004).decay(.16).sustain("<.2!32 .1!12 .35!20>").release(.07)
    .lpf("<450 520 600 700 820 960 1120 1300 1500 1700 1900 2100 2200!8 2500!8 2000 1500 1100 800 0!8 700 1000 1500 2300 3200!8 4400!8 1800 1100 700 480>".mul(perlin.slow(2).range(.75, 1.3))).lpq("<4!12 2!20 1!8 3!4 2!20>")
    .gain("<.4!4 .46!4 .5!4 .46!16 .38 .3 .2 .1 0!8 .2 .3 .38 .46 .56!16 .46 .4 .34 .3>").velocity(hand).mask("<1!32 0!8 1!24>"),
  // The answer: long notes, when the drums slow down. In the last part it sings over the riff.
  note("<[g4@12 f4@4] [eb4@6 g4@10] [c5@12 bb4@4] [g4@6 c5@10] [c5@8 bb4@4 ab4@4] [f4@6 ab4@10] [bb4@8 eb5@8] [g5@6 f5@2 d5@8]>").s("supersaw").unison(3).detune(.16).spread(.6)
    .attack("<.12!44 .03!20>").decay(.5).sustain(.65).release(.3).vib("5.2:.12")
    .lpf("<0!30 600 800 1000!4 1300!4 1700 2100 2600 3000 2800!8 3800!8 1500 900 600 400>").gain("<0!30 .12 .24 .42!8 .4 .36 .32 .3 .44!16 .3 .2 .12 .06>").mask("<0!30 1!34>")
).delay(.22).delaysync(3/16).delayfeedback(.35).room("<.3!32 .7!12 .35!20>").roomsize(5).orbit(4)

fx: stack(
  // One long breath in, and it stops where the next part starts.
  s("white").attack(1.55).release(.04).hpf(500).lpf(650).lpenv(3.5).lpattack(1.55).gain("<0!11 .08 0!19 .1 0!11 .2 0!7 .1 0!7 .16 0!4>").pan(sway(1, .35)),
  // Drops: the chord falls in quick sixteenths, and splashes from wall to wall.
  note(chords).arp("<[3 2 1 0 3 2 1 0 3 2 1 3 2 1 3 2] [3 1 2 0 3 1 2 0 3 1 3 2 3 1 2 0]>").add(note(12)).s("triangle").attack(.003).decay(.09).sustain(0).release(.04).lpf(perlin.fast(2).range(1200, 4600))
    .gain("[.5 .28 .38 .3]*4").velocity("<0!16 .3 .38 .46 .54 .6!8 .5 .4 .3 .2 .4!8 .5 .6 .7 .8 .8!16 .5 .3 .15 0>".mul(hand)).pan(perlin.fast(4).range(.05, .95)).mask("<0!16 1!47 0>"),
  // The stab, on the off beats.
  note(chords).struct("<[~ ~ ~ x ~ ~ x ~ ~ ~ x ~ ~ ~ ~ ~] [~ ~ ~ x ~ ~ x ~ ~ x ~ ~ x ~ x ~]>").s("supersaw").unison(3).detune(.2).spread(.8).decay(.14).sustain(0).release(.06).lpf("<0!20 700 850 1000 1200 1400!8 0!12 2200!8 3200!8 1000!4>").lpq(2).gain("<0!20 .2 .26 .32 .38 .42!5 .3 .2 .1 0!12 .24 .32 .4 .46 .5!12 .3 .2 .1 0>").mask("<0!20 1!12 0!12 1!19 0>"),
  s("white*16").hpf(saw.rangex(800, 7000).slow(4)).decay(.07).sustain(0).gain(saw.range(0, .13).slow(4)).mask("<0!8 1!4 0!28 1!4 0!20>")
).delay(.34).delaysync(3/16).delayfeedback(.45).room(.4).roomsize(4).orbit(6)

pads: stack(
  note(chords).s("supersaw").unison(3).detune("<.14!32 .24!12 .18!20>").spread(1).attack("<.3!32 .6!12 .08!16 .4!4>").decay(.5).sustain(.75).release(.3).hpf(180)
    .lpf("<350!4 420!4 520!4 650!4 800!8 1000!8 900!4 1100!4 1500 2000 2700 3400 3000!8 3800!8 1600 1000 700 450>".mul(sine.slow(5).range(.8, 1.25))).phaser(.2).phaserdepth("<.3!32 .7!12 .4!20>")
    .gain("<0!4 .08 .1 .12 .14 .18!4 .22!4 .26!8 .28!8 .38!8 .4!4 .4!16 .34 .28 .2 .12>").pan(sway(6, .12)).mask("<0!4 1!60>"),
  // Glass that hums.
  note(chords).arp("<[2,3]!7 [[2,3] [2,3]]>").add(note(12)).s("sawtooth").attack(.8).release(.6).vib("4.6:.08").lpf(perlin.range(900, 2600).slow(4)).gain("<0!32 .06 .1 .14!6 .16!4 .1!16 .08 .06 .03 0>").pan(sway(5, .3)).mask("<0!32 1!31 0>")
).room(.6).roomsize(6).orbit(5)

bass: stack(
  // The bass from the file, with its skips and its jump to the third, on whichever chord is under it.
  note(`<[c2@4 c2@2 eb2@4 c2@4 c2@2] [c2@3 c3 c2@2 c2@2 c2@2 g2@2 bb1@2 bb1@2] [ab1@4 ab1@2 c2@4 ab1@4 ab1@2] [ab1@3 ab2 ab1@2 ab1@2 ab1@2 eb2@2 g1@2 g1@2]
    [f1@4 f1@2 ab1@4 f1@4 f1@2] [f1@3 f2 f1@2 f1@2 f1@2 c2@2 eb1@2 eb1@2] [g1@4 g1@2 bb1@4 g1@4 g1@2] [g1@3 g2 g1@2 g1@2 g1@2 d2@2 f1@2 g1@2]>`).s("sawtooth").ftype("ladder")
    .lpf("<0!12 160 190 220 260 300 340 390 440 500 560 620 680 720!4 600 460 320 200 0!8 170 270 410 590 800!8 1050!8 500 320 200 140>").lpenv("<1!16 2!16 0!8 1!4 2.6!16 1!4>").lpq("<2!16 5!16 0!8 2!4 6!16 2!4>").lpdecay(.11).decay(.2).sustain(.35).release(.05)
    .velocity("<0!12 .35 .42 .5 .56 .62 .68 .74 .8 .8!8 .7 .55 .4 .22 0!8 .25 .42 .6 .78 1!16 .7 .5 .3 .15>").mask("<0!12 1!20 0!8 1!24>"),
  note(roots).s("sine").attack(.05).release(.3).velocity("<0!28 .2 .3 .4 .5 .62!10 .4 .2 .4!16 .3 .24 .18 .1>").mask("<0!28 1!36>")
).orbit(3)

// An electro beat that skips. It fades up through the metal, halves, and comes back at full speed.
kick: s("<0!12 1!4 2!4 3!12 4!8 1!2 5!2 3!16 1!3 0>".pick(["~", "bd:1 ~ ~ ~", "bd:1 ~ ~ ~ ~ ~ bd:1 ~ ~ ~ ~ ~ ~ ~ ~ ~",
  "<[bd:1 ~ ~ ~ ~ ~ bd:1 ~ ~ ~ bd:1 ~ ~ ~ ~ ~] [bd:1 ~ ~ ~ ~ ~ bd:1 ~ ~ bd:1 bd:1 ~ ~ ~ ~ bd:1]>", "bd:1 ~ ~ ~ ~ ~ ~ ~ ~ ~ bd:1 ~ ~ ~ ~ ~", "bd:1*4"])).bank("RolandTR909")
  .lpf("<9000!12 140 170 200 240 300 380 500 680 950 1400 2200 3600 6000 9000!3 5000 1800 700 300 260!8 350 600 1100 2200 9000!16 1200 400 200 9000>")
  .gain("<0!12 .3 .35 .4 .45 .5 .55 .6 .65 .7 .74 .78 .82 .86!4 .75 .6 .48 .4 .44!8 .4 .46 .54 .64 1!16 .6 .4 .24 0>")
  .pump("3:5:6", "<0!12 .15!4 .3!4 .45!8 .3!4 .35!8 .3!2 .45!2 .7!16 .3!4>").duckattack(.18).orbit(1)
hats: stack(stack(
  s("~ sd:1 ~ sd:1").gain(.6).room(.2).lpf("<0!18 1200 1700 2400 3400 5000 7000 9000!8 0!10 1800 4000 9000!16 2500 1000 0!2>").velocity("<0!18 .2 .3 .42 .55 .7 .85 1!4 .8 .6 .4 .2 0!10 .4 .7 1!16 .5 .25 0!2>").mask("<0!18 1!14 0!10 1!20 0!2>"),
  // Half time: one snare in the bar, in a big room.
  s("~ ~ sd:1 ~").gain(.6).lpf("<0!32 1500 2200 3000!6 0!24>").room(.7).velocity("<0!32 .5 .7 .85!6 0!24>").mask("<0!32 1!8 0!24>"),
  s("<[~ ~ ~ ~ ~ ~ ~ sd ~ sd ~ ~ ~ ~ ~ ~] [~ ~ ~ ~ ~ ~ ~ sd ~ ~ ~ sd ~ ~ sd sd]>").gain(.14).lpf(4000).velocity(hand).mask("<0!24 1!6 0!14 1!16 0!4>"),
  s("<[hh hh ~ hh hh ~ hh hh]*2 [hh hh ~ hh hh ~ hh [hh hh]]*2>").gain("[.42 .16 .3 .2]*4").velocity("<0!14 .08 .14 .2 .28 .36 .44 .52 .6 .68 .76 .84 .9 .9 .9 .6 .4 .25 .15 .3!8 .2 .3 .45 .6 1!16 .6 .35 .15 0>".mul(hand)).pan(sway(2, .22)).mask("<0!14 1!49 0>"),
  s("[~ oh:1]*4").clip(.4).gain(.34).velocity("<0!24 .4 .6 .8 1 .5 .25 0!12 .4 .7 1!16 .4 0!3>").mask("<0!24 1!6 0!12 1!19 0!3>"),
  s("sd*16").gain(saw.range(.02, .28).slow(4)).lpf(saw.rangex(700, 6000).slow(4)).mask("<0!40 1!4 0!20>"),
  s("cr").struct("<x ~!7>").gain(.26).mask("<0!44 [1 0 0 0] 0!7 [1 0 0 0] 0!11>")
).bank("RolandTR909"),
  // Toms that cross the room at the end of a section.
  s("<0!31 1 0!11 2 0!7 1 0!7 3 0!4>".pick(["~", "~ ~ ~ [mt mt lt lt]", "~ ~ [ht ht ~ mt] [mt lt ~ lt]", "~ [~ ht ~ ht] [mt ~ mt lt] [lt lt lt lt]"])).bank("RolandTR909").speed(.85).gain(.46).room(.35).pan(saw.range(.2, .8)).velocity("<0!31 .5 0!11 .8 0!7 .6 0!7 1 0!4>")
).roomsize(3).orbit(2)
