// Transcendency / cinematic synth score / 113 bpm
// From PlasticMind's Impulse Tracker song: the organ, the snare that marches behind it, and the tune that climbs. This one stays in C minor and climbs by getting bigger.
// 1 to 12: an organ in an empty hall, and light through the high windows. 13 to 28: the pulse. 29 to 36: the tune by itself. 37 to 44: the stairs. 45 to 60: the roof comes off. 57: it starts to settle. 61 to 64: the hall.
setcpm(113/4)
faders({ kick: .72, drums: 1.3, bass: 2, lead: 1.6, pads: 1.6, fx: 3.1 })
master({ low: 1, mud: -3, bite: 1.5, air: 4, width: .4, drive: .2, punch: .5, loud: 2 })
evolve({ harmony: 0, notes: 0, thin: 0, rest: 0, bridge: 0, counter: 0, drums: .3, lead: .3, fx: .4 })
// The shape of the song: how loud each of its 64 bars is.
all(x => x.postgain("<.42 .38 .37 .37 .38 .38 .4 .4 .42!4 .42!4 .44!4 .46!4 .47!2 .46 .44 .36!4 .38!4 .4 .42 .44 .46 .48 .5 .51 .52 .85!12 .68 .62 .55 .49 .45 .42 .4 .38>"))

const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
const hand = perlin.fast(5).range(.72, 1.12)
const organ = (x) => x.add(note("0,12")).s("triangle").fm(.4).fmh(2).attack(.02).release(.3)

// Cm, B flat, Gm, A flat, and then Cm, B flat, E flat over G, A flat to B flat.
let chords = "<[c3,g3,c4,eb4] [bb2,f3,bb3,d4] [g2,g3,bb3,d4] [ab2,ab3,c4,eb4] [c3,g3,c4,eb4] [bb2,f3,bb3,d4] [g2,g3,bb3,eb4] [[ab2,ab3,c4,eb4] [bb2,bb3,d4,f4]]>"
let roots = "<c2 bb1 g1 ab1 c2 bb1 g1 [ab1 bb1]>"
const tune = `<[c5@12 bb4@2 eb4@2] [~@2 f4@8 g4@2 ab4@2 bb4@2] [g4@8 f4@4 g4@2 d4@2] [~@4 eb4@4 g4@2 ab4@2 c5@4]
  [bb4 c5@11 eb5@2 d5@2] [~@2 d5@6 bb4@4 f5@4] [g5@8 f5@4 eb5@4] [c5@6 eb5@2 d5@6 f5@2]>`

pads: stack(
  // The organ holds the chord, and its top voice turns the corner into the next bar.
  organ(note(chords)).hpf(170).phaser(.12).phaserdepth(.35).lpf("<1500 1700 1900 2100 2300 2500 2700 2900 3000!4 2600!4 2000!4 0!16 0!24 1500 1800 2100 1700>").gain("<.08 .09 .1 .11 .12!8 .11 .1 .09 .075 .06 .045 .03 .015 0!40 .06 .08 .1 .09>").velocity("<1 1 .78 .95>").mask("<1!20 0!40 1!4>"),
  organ(note("<[~@6 bb3 c4] [~@6 c4 bb3] [~@6 bb3 c4] [~@5 eb4 d4 bb3]>")).hpf(300).lpf(2600).gain("<0!4 .05!4 .07!8 .04!4 0!40 .04 .06 .07 .06>").pan(.65).mask("<0!4 1!16 0!40 1!4>"),
  // Strings take over from it, and widen until they are the hall.
  note(chords).s("supersaw").unison(4).detune("<.12!28 .16!8 .2!8 .26!20>").spread(1).attack("<.6!28 .8!8 .3!8 .08!16 .6!4>").decay(.6).sustain(.8).release(.35).hpf("<220!28 180!16 160!16 220!4>")
    .lpf("<0!10 600 680 760 850 940 1040 1150 1260 1380 1500 1620 1740 1860 1980 2050 1900 1600 1300 1000!4 850!4 1000 1200 1450 1750 2100 2600 3200 4000 3000!8 4200!8 1800 1100 700 450>".mul(sine.slow(7).range(.85, 1.2)))
    .gain("<0!10 .06 .1 .14 .17 .2 .22 .25!8 .28!4 .3!8 .32 .33 .34 .35 .36 .37 .38 .34 .46!12 .43 .4 .36 .32 .27 .2 .13 .07>").mask("<0!10 1!54>"),
  // A choir, at the top of the stairs.
  note(chords).arp("<[1,2,3]!7 [[1,2,3] [1,2,3]]>").add(note(12)).s("sawtooth").vowel("<a o>/2").attack(.5).release(.5).vib("4.4:.1").gain("<0!36 .03 .05 .07 .09 .11 .13 .15 .16 .15!16 .08 .04 0!2>").pan(sway(5, .2)).mask("<0!36 1!26 0!2>")
).room("<.95!12 .7!16 .85!8 .7!24 .95!4>").roomsize(9).orbit(5)

lead: stack(
  // The tune, early: a thin, bright voice high in the hall, and an answer from each wall.
  note(tune).layer(x => x, x => x.late(3/16).velocity(.4).pan(.14), x => x.late(6/16).velocity(.22).pan(.86)).s("pulse").pw(sine.range(.16, .36).slow(5)).attack(.03).decay(.5).sustain(.5).release(.3).vib("4.8:.09").hpf(480)
    .lpf("<0!4 2000 2200 2400 2600 2800!4 3200!4 3600!4 4000!4 3200 2400 1700 1200 0!36>").lpenv(.8).lpdecay(.2).gain("<0!4 .08 .11 .14 .16 .18!4 .2!4 .22!4 .22!4 .18 .13 .09 .05 0!36>").mask("<0!4 1!24 0!36>"),
  note(tune)
    // A thin, close voice, and then a wide one behind it.
    .layer(x => x.s("triangle").worn(.12).velocity("<1!44 .5!20>"), x => x.s("supersaw").unison(4).detune(.16).spread(.7).velocity("<.18!28 .3!8 .45!8 1!20>"))
    .attack("<.1!44 .03!20>").decay(.5).sustain(.7).release(.35).vib("5:.12")
    .lpf("<0!20 700!4 800!4 1000!4 1300!4 1500!4 2000!4 3400!8 4800!8 1500 900 600 400>").gain("<0!20 .1 .14 .18 .22 .26!4 .3 .38 .44 .48!5 .46!8 .6!12 .54 .48 .4 .32 .24 .18 .1 .05>").mask("<0!20 1!44>"),
  // In the second half of the climb, a voice above it.
  note("<[g5@16] [f5@16] [d5@8 g5@8] [ab5@10 g5@2 eb5@4] [g5@16] [bb5@16] [bb5@8 g5@8] [ab5@8 bb5@8]>").s("supersaw").unison(3).detune(.12).spread(.9).attack(.2).release(.4).lpf(2600).gain(.24).mask("<0!52 1!8 0!4>")
).delay(.32).delaysync(3/16).delayfeedback(.45).room(.6).roomsize(7).orbit(4)

fx: stack(
  // The staircase: the chord in threes, over a beat in four. It starts high and thin, like dust in a sunbeam, and comes down to meet the drums.
  note(chords).arp("<[1 2 3 1 2 3 1 2 3 1 2 3 1 2 3 2]!2 [3 2 1 3 2 1 3 2 1 3 2 1 3 2 3 1]!2>").add(note("<12!36 [0,12]!24 12!4>")).s("sawtooth").decay(.13).sustain(.1).release(.06)
    .lpf("<0!4 1100 1250 1400 1600 1800 2000 2200 2400 2550 2700 2850 3000 3100 3200 3300 3400 3500!4 3000 2300 1600 1100 0!4 500 650 800 1000 1200 1450 1750 2100 2500 3000 3500 4000 3600!16 1200 700 400 0>".mul(sine.slow(3).range(.75, 1.3))).lpq("<2!36 3!4 5!4 2!20>")
    .gain("[.5 .32 .4 .34]*4").velocity("<0!4 .1 .14 .18 .22 .25 .28 .3 .32 .34 .36 .39 .42 .45 .48 .5 .52 .54!4 .46 .36 .26 .16 0!4 .2 .26 .32 .38 .46 .54 .62 .7 .78 .84 .9 .9 .8!12 .7 .62 .54 .48 .4 .28 .12 0>").hpf("<500!16 380!12 300!36>").pan(sway(3, "<.32!28 .2!8 .38!28>")).mask("<0!4 1!24 0!4 1!31 0>"),
  // Lights in the high windows.
  note(chords).arp("<[3 ~ ~ 2 ~ ~ 1 ~] [~ 2 ~ ~ 3 ~ ~ ~]>").add(note(12)).s("sine").attack(.01).decay(.6).sustain(0).release(.3).gain("<.1!4 .16!8 .2!16 .24!8 .16!24 .2!4>").pan(sway(5, .38)),
  s("pink*16").hpf(saw.rangex(500, 6000).slow(4)).decay(.1).sustain(0).gain(saw.range(0, .22).slow(4)).pan(sway(2, .35)).mask("<0!8 1!4 0!12 1!4 0!12 1!4 0!20>")
).delay(.38).delaysync(3/16).delayfeedback(.48).room(.55).roomsize(6).orbit(6)

bass: stack(
  note(roots).s("triangle").attack(.08).release(.4).lpf(400).velocity("<0!8 .2 .28 .36 .44 .4!16 .55!8 .5!4 .44 .38 .3 .15 .35!16 .45 .36 .26 .14>").mask("<0!8 1!56>"),
  // Eighth notes, and an octave that jumps where the kick doesn't.
  note(roots).struct("x*16").add(note("[0 0 0 0 12 0 0 0 0 12 0 0 12 0 0 12]")).s("sawtooth").lpf("<0!12 150 170 195 225 260 300 340 380 430 480 530 580 560 420 300 200 0!8 180 220 270 330 400 480 580 700 850!8 1100!4 800 560 380 250 0!4>").lpenv("<1.2!28 0!8 1.6!8 2!20>").lpdecay(.08).lpq(2)
    .decay(.11).sustain(.2).release(.04).gain("[.9 .5 .62 .5]*4").velocity("<0!12 .4 .46 .52 .58 .64 .7 .76 .8 .8!5 .65 .45 .25 0!8 .3 .36 .42 .5 .58 .66 .76 .5 .84 .92 1!10 .8 .6 .4 .22 0!4>").mask("<0!12 1!16 0!8 1!24 0!4>")
).orbit(3)

// The kick from the file lands on 1, 4, 8, 11, and 15. The snare marches first, from another room, and later it leads.
kick: s("<~!12 [bd:1 ~ ~ ~]!4 [bd:1@3 bd:1@4 bd:1@3 bd:1@4 bd:1@2]!10 [bd:1 ~ ~ ~]!2 ~!8 [bd:1 ~ ~ ~]!2 [bd:1 ~ bd:1 ~]!2 bd:1*4!3 [bd:1 ~ ~ ~] [bd:1@3 bd:1@4 bd:1@3 bd:1@4 bd:1@2]!16 [bd:1 ~ ~ ~] ~!3>").bank("RolandTR909")
  .lpf("<9000!12 120 140 160 185 220 270 340 430 560 750 1000 1400 2000 2600 700 260 9000!8 160 200 270 380 550 850 1500 300 7000!12 3500 1500 600 300 200 9000!3>")
  .gain("<0!12 .32 .36 .4 .44 .48 .52 .56 .6 .64 .68 .72 .76 .78 .78 .5 .32 0!8 .3 .34 .4 .46 .5 .56 .62 .4 1!12 .8 .62 .46 .32 .2 0!3>")
  .pump("3:5:6", "<0!12 .15!4 .3!4 .42!8 0!8 .15!2 .25!2 .4!4 .66!12 .5 .4 .3 .2 .2!4>").duckattack(.24).orbit(1)

// The snare is five things struck together: a drum in the room, one hit too hard, a low thump, hands, and the air that they move.
const crack = (r) => stack(s("gretsch:20").struct(r).gain(.6), s("sd:4").bank("RolandTR909").struct(r).gain(.55), s("gretsch:22").struct(r).hpf(260).gain(.45),
  note("f#3").struct(r).s("sine").penv(14).pdecay(.035).decay(.16).sustain(0).gain(.42), s("cp").bank("RolandTR909").struct(r).late(.005).hpf(800).gain(.22), s("white").struct(r).hpf(2400).decay(.24).sustain(0).gain(.12))
hats: stack(
  // The march. Accents with the right hand, ghosts with the left, and a roll that swells at the end of every four bars. Two drummers, one by each wall.
  s("<[gretsch:20 ~ ~ gretsch:21 ~ gretsch:21 ~ gretsch:21 gretsch:20 gretsch:21 gretsch:20 ~ gretsch:20 gretsch:22 ~ gretsch:21] [gretsch:22 ~ ~ gretsch:21 ~ ~ gretsch:21 gretsch:21 gretsch:20 ~ gretsch:21 ~ gretsch:9 ~ gretsch:21 gretsch:21] [gretsch:20 ~ ~ gretsch:21 ~ gretsch:21 ~ gretsch:21 gretsch:20 gretsch:21 gretsch:20 ~ gretsch:20 gretsch:22 ~ gretsch:21] [gretsch:22 ~ ~ gretsch:21 gretsch:9 ~ gretsch:21 gretsch:21 gretsch:20 [gretsch:21 gretsch:21] [gretsch:21 gretsch:21] [gretsch:21 gretsch:21] [gretsch:20 gretsch:21] [gretsch:20 gretsch:21] [gretsch:20 gretsch:20] gretsch:22]>")
    .layer(x => x.pan(.24), x => x.late(.009).velocity(.7).speed(.94).pan(.78)).hpf(190).lpf("<3200!4 3800!4 4600!4 5200!4 0!20 3500 4200 5000 6000 7000 8500 10000 12000 0!20>").gain(.5)
    .velocity("<.16 .24 .32 .4 .46!8 .4 .32 .22 .12 0!20 .2 .28 .36 .46 .56 .68 .82 .95 0!20>".mul(hand)).room("<.75!16 .5!48>").mask("<1!16 0!20 1!8 0!20>"),
  crack("~ x ~ x").lpf("<0!16 1800 2300 3000 3800 4800 6000 7500 9000 9000 7000 4000 0!17 14000!12 7000 3500 1800 900 0!4>").velocity("<0!16 .14 .22 .32 .42 .54 .66 .78 .86 .8 .6 .35 0!17 1!12 .85 .65 .45 .25 0!4>").room("<.4!28 .32!28 .55!8>").mask("<0!16 1!11 0!17 1!16 0!4>"),
  // Ghosts between the beats, and a different last bar each time.
  s("gretsch:21").struct("<[~ ~ ~ x ~ ~ ~ x ~ x ~ ~ ~ ~ x ~] [~ ~ x ~ ~ ~ ~ x ~ x ~ ~ ~ ~ x ~] [~ ~ ~ x ~ ~ ~ x ~ x ~ ~ ~ ~ x ~] [~ ~ x ~ ~ x ~ x ~ x ~ x ~ ~ x*2 x*2]>").hpf(220).gain(.4).velocity(hand).pan(.4).mask("<0!20 1!7 0!17 1!15 0!5>"),
  s("<[hh:0 hh:1 hh:2 hh:1]*4 [[hh:0 hh:1 hh:2 hh:1]*3 [hh:0 hh:1*2 hh:2 hh:1*3]]>").bank("RolandTR909").swingBy(.08, 8).gain("[.42 .14 .3 .2]*4").hpf(5000).decay("[.05 .02 .035 .06]*4").sustain(0)
    .velocity("<0!14 .12 .2 .28 .36 .44 .52 .6 .68 .74 .78 .7 .55 .4 .2 0!12 .2 .35 .5 .7 1!12 .8 .6 .4 .24 .12 0!3>".mul(hand)).pan(perlin.range(.25, .75).fast(2)).mask("<0!14 1!14 0!12 1!21 0!3>"),
  s("<[~ ~ ~ ~ ~ ~ oh:1 ~] [~ ~ oh:1 ~ ~ ~ oh:1 ~]>").bank("RolandTR909").hpf(4000).clip(.5).gain(.26).pan(.64).mask("<0!44 1!14 0!6>"),
  // Toms that roll into each new part, from left to right.
  s("<~!3 [~ ~ ~ ~ lt lt mt mt lt mt ht mt lt lt mt lt]>").bank("RolandTR909").speed(.8).lpf("<900!28 2000!16 6000!20>").gain(.5).pan(saw.range(.15, .85)).room(.45).velocity("<0!12 .3!4 .45!4 .6!4 .45!4 0!8 .5!4 .8!4 1!12 .6!4 0!4>").mask("<0!12 1!16 0!8 1!24 0!4>"),
  s("cr").bank("RolandTR909").gain("<.26!56 .16!8>").hpf(300).room(.6).mask("<0!44 1 0!7 1 0!7 1 0!3>")
).roomsize(5).orbit(2)
