// Sunset contemplation / downtempo / 107 bpm
// From PlasticMind's "Sunset's Contemplation": two guitars that answer each other three steps apart, a piano that wanders over the top, and now a beat.
// 1 to 12: the guitars, and two voices over them. 13 to 28: a slow beat, and the tide. 29 to 40: the piano, and the sun on the water. 41 to 56: gold. 57 to 64: blue.
setcpm(107/4)
faders({ kick: 1.35, drums: 1.2, bass: 1.9, lead: 1.45, pads: 1.6, fx: 1.15 })
master({ low: 2.5, mud: -2.5, bite: 1, air: 3.5, width: .4, drive: .25, punch: .6, loud: 2 })
evolve({ harmony: 0, notes: .1, thin: 0, rest: 0, bridge: 0, counter: 0, drums: .3, lead: .3, fx: .4 })
// The shape of the song: how loud each of its 64 bars is.
all(x => x.postgain("<.42 .42 .4 .4 .4!4 .42!4 .43!4 .44!4 .46!4 .46 .46 .46 .45 .4!4 .42!4 .44 .47 .5 .52 .85!16 .62 .58 .54 .5 .48 .46 .44 .42>"))

const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
const hand = perlin.fast(5).range(.7, 1.12)
const piano = (x) => x.s("triangle").fm(1.5).fmh(1).fmdecay(.12).fmsustain(.08).attack(.003).decay(.7).sustain(.14).release(.4)

// B flat, Dm, Gm, E flat. The second time it goes through F over A, and ends on an E flat that rises to F.
let chords = "<[f3,bb3,c4,f4] [f3,a3,c4,f4] [f3,bb3,d4,g4] [g3,bb3,eb4,f4] [f3,bb3,d4,f4] [f3,a3,c4,f4] [g3,bb3,d4,f4] [[g3,bb3,eb4,g4] [a3,c4,f4,a4]]>"
let roots = "<bb1 d2 g1 eb1 bb1 a1 g1 [eb1 f1]>"
// The figure from the file: four notes up, and then the top one is left to ring.
const guitar = note("<[bb2 f3 c4 f4@5] [d3 f3 c4 f4@5] [g2 d3 bb3 d4@2 bb3@3] [eb3 bb3 f4 g4@3 f4@2] [bb2 f3 d4 f4@5] [a2 f3 c4 f4@5] [g2 d3 bb3 f4@3 g4@2] [eb3 bb3 g4@2 f3 c4 f4@2]>")

fx: stack(
  // It plays, and plays again three steps later, and then six. Each echo is on the other side of the water.
  stack(guitar.pan(.4), guitar.late(3/16).velocity(.5).pan(.85), guitar.late(6/16).velocity(.32).pan(.12)).layer(x => x.s("sawtooth"), x => x.s("triangle").velocity(1.3)).attack(.004).decay(.5).sustain(.08).release(.3)
    .lpf("<700 780 870 960 1050 1150 1250 1350 1450!4 1500!8 1700!8 1400!8 1700!4 2100!8 2600!8 1900 1600 1350 1150 1000 880 780 700>".mul(perlin.slow(2).range(.8, 1.25))).lpenv(1.3).lpdecay(.14)
    .gain("<.4 .46 .52 .58 .6!8 .54!8 .48!8 .3!8 .42!20 .48 .5 .5 .46 .42 .38 .34 .3>").velocity(hand),
  // The weave, once the beat is moving: soft sixteenths between the echoes.
  note(chords).arp("<[0 1 ~ 2 0 ~ 3 1 0 2 ~ 1 3 ~ 2 1] [0 2 ~ 1 3 ~ 2 0 1 3 ~ 2 0 ~ 3 2]>").add(note(12)).s("triangle").attack(.004).decay(.14).sustain(0).lpf(perlin.range(1000, 3000).slow(2)).gain("[.36 .22 .28 .24]*4").velocity("<0!8 .08 .12 .16 .2 .24 .28 .32 .36 .4 .44 .5 .55 .6!6 .55 .45 .3!4 .3 .36 .42 .5 .58 .66 .74 .82 .85!16 .6 .4 .2 0!5>").pan(sway(3, .4)).mask("<0!8 1!51 0!5>"),
  // A breath in before each new part, and one long one before the gold.
  s("white").attack(2.1).release(.05).hpf(400).lpf(600).lpenv(3.4).lpattack(2.1).gain("<0!11 .08 0!15 .1 0!7 .1 0!3 .22 0!7 .1 0!7 .16 0!8>").pan(sway(1, .35)).mask("<0!11 1 0!15 1 0!7 1 0!3 1 0!7 1 0!7 1 0!8>"),
  // The tide: in for two bars, out for two.
  s("pink").attack(1).release(1.4).hpf(300).lpf(sine.rangex(500, 3000).slow(4)).gain(sine.range(.02, .11).slow(4)).pan(sway(8, .3)).velocity("<1!12 .5!16 1!8 .3!20 1!8>")
).delay(.22).delaysync(3/16).delayfeedback(.4).room("<.55!28 .8!8 .5!28>").roomsize(6).orbit(6)

const melody = `<[f5@12 eb5@2 d5@2] [c5@10 a4@6] [bb4@8 ~@4 c5@2 d5@2] [eb5@6 d5@2 bb4@8] [f5@6 bb5@8 a5@2] [c6@8 a5@4 f5@4] [bb5@6 a5@2 g5@4 d5@4] [g5@8 f5@4 c5@4]>`
const under = `<[d5@12 c5@2 bb4@2] [a4@10 f4@6] [g4@8 ~@4 a4@2 bb4@2] [g4@6 bb4@2 g4@8] [d5@6 f5@8 f5@2] [a5@8 f5@4 c5@4] [g5@6 f5@2 d5@4 bb4@4] [eb5@8 c5@4 a4@4]>`
lead: stack(
  // Two voices, a third or a sixth apart, one on each side of the guitars. They carry the tune until the piano takes it, and they come back in the gold.
  stack(note(melody).pan(sway(5, .16)), note(under).velocity(.8).pan(sway(5, -.3))).layer(x => x.s("supersaw").unison(3).detune(.13).spread(.8), x => x.s("triangle").velocity(.8)).attack("<.12!40 .03!16 .12!8>").decay(.5).sustain(.65).release(.4).vib("4.7:.1").hpf("<420!12 300!28 240!16 420!8>")
    .lpf("<0!2 1300 1500 1700 1900 2100 2300 2500!4 2700!4 3000!4 2600!4 2200 1800 1500 1200 0!8 1100 1500 2000 2700 3600!8 4600!8 2600 2000 1500 1100 900 700 0!2>").lpenv(.7).lpdecay(.3)
    .gain("<0!2 .08 .12 .16 .2 .23 .26 .28!4 .28!4 .26!4 .22!4 .18 .14 .1 .06 0!8 .1 .16 .22 .28 .34!16 .26 .2 .15 .1 .06 .03 0!2>").mask("<0!2 1!26 0!8 1!26 0!2>"),
  // The piano. It says the same thing, and listens.
  piano(note(melody)).lpf("<0!20 1200!4 1600!4 2200!8 2400!8 3000!12 2000 1600 1300 1100 950 850 750 700>").gain("<0!20 .24 .32 .4 .44 .46!4 .62!8 .56!20 .5 .46 .42 .36 .3 .24 .16 .08>").velocity(hand).pan(sway(7, .1)).mask("<0!20 1!44>"),
  // Its left hand, only when the drums are gone.
  piano(note(chords).arp("[0 2 1 3 2 1 0 ~]")).lpf(1300).gain("<0!28 .2 .28 .32!5 .24 0!28>").velocity(hand).pan(.4).mask("<0!28 1!8 0!28>"),
  // A long voice in the gold, like a flute with the sun behind it.
  note("<[f5@16] [f5@10 a5@6] [g5@16] [g5@8 bb5@8] [bb5@16] [a5@16] [g5@10 bb5@6] [bb5@8 a5@8]>").layer(x => x.s("triangle"), x => x.s("supersaw").unison(3).detune(.14).spread(.8).velocity(.5)).attack(.25).decay(.5).sustain(.75).release(.5).vib("4.6:.14").lpf("<0!40 1200!4 1700!4 2400!8 0!8>").gain("<0!40 .12 .16 .2 .24 .28!4 .34!7 .2 0!8>").mask("<0!40 1!16 0!8>")
).delay(.3).delaysync(3/16).delayfeedback(.42).room(.6).roomsize(6).orbit(4)

pads: stack(
  // Strings that breathe out as each chord changes.
  note(chords).s("supersaw").unison(3).detune("<.14!28 .2!8 .22!20 .16!8>").spread(1).attack("<.8!36 .35!20 .9!8>").decay(.8).sustain(.75).release(.5).hpf(160)
    .lpf("<0!6 380 430 480 540 600!2 680!4 780!4 900!8 750!4 850 950 1080 1240 1450 1750 2100 2500 2400!8 3000!8 1700 1300 1000 800 650 540 450 380>".mul(sine.slow(6).range(.82, 1.22))).lpattack(.5).lpenv(1)
    .gain("<0!6 .1 .14 .18 .22 .25!2 .28!8 .3!8 .34!4 .36!4 .38!4 .42!16 .36 .32 .28 .25 .22 .18 .13 .07>").pan(sway(8, .1)).mask("<0!6 1!58>"),
  note(chords).arp("<[1,3]!7 [[1,3] [1,3]]>").add(note(12)).add(note(rand.range(-.05, .05))).s("sawtooth").attack(.9).release(.8).tremolo(5.5).tremolodepth(.35).lpf(perlin.range(1200, 3400).slow(4)).gain("<0!24 .04 .06 .08 .1 .16!8 .12!20 .08!4 .04!4>").pan(sway(5, .3)).mask("<0!24 1!40>")
).room(.8).roomsize(8).orbit(5)

bass: stack(
  note(roots).s("triangle").attack(.05).decay(.9).sustain(.6).release(.3).lpf(450).velocity("<0!8 .3 .38 .46 .54 .5!16 .6!8 .5!20 .5 .44 .38 .32 .26 .2 .12 0>").mask("<0!8 1!55 0>"),
  note("<[0@6 0@4 12@2 7@4] [0@3 0@7 7@2 12@4] [0@6 0@4 12@2 7@4] [0@3 0@7 7@2 12@4] [0@6 0@4 12@2 7@4] [0@3 0@7 8@2 12@4] [0@6 0@4 12@2 7@4] [0@3 0@7 7@2 12@4]>").add(note(roots)).s("sawtooth").lpf("<0!14 220 250 280 320 360 400 440 480 520 560 540 440 340 240 0!8 420 520 620 720 760!8 950!8 560 400 280 200 0!4>").lpenv(1.6).lpdecay(.16).lpq(2).decay(.35).sustain(.35).release(.1)
    .velocity("<0!14 .3 .36 .42 .48 .54 .6 .66 .7 .7!3 .6 .4 .2 0!8 .5 .62 .74 .86 .9!16 .6 .45 .3 .15 0!4>").mask("<0!14 1!14 0!8 1!24 0!4>")
).orbit(3)

// A broken beat with a lazy hand, and a low drum that you feel in the floor. In the gold it never plays the same bar twice in a row.
kick: stack(
  s(`<~!12 [bd ~ ~ ~]!4 [bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~ ~ ~ ~]!3 [bd ~ ~ bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~] [bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~ ~ ~ ~]!3 [bd ~ ~ bd ~ ~ ~ ~ ~ ~ bd ~ bd ~ ~ ~] [bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~ ~ ~ ~]!2 [bd ~ ~ ~]!2 ~!8 [bd ~ ~ ~]!2 [bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~] [bd ~ ~ ~ ~ ~ bd ~ ~ ~ bd ~ ~ ~ ~ ~]
    [bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~ ~ ~ ~] [bd ~ ~ bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~] [bd ~ ~ ~ ~ ~ ~ bd ~ bd ~ ~ ~ ~ ~ bd] [bd ~ ~ ~ ~ ~ bd ~ ~ ~ bd ~ bd ~ ~ ~]
    [bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~ ~ ~ ~] [bd ~ ~ bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~] [bd ~ ~ ~ ~ ~ ~ bd ~ bd ~ ~ ~ ~ ~ bd] [bd ~ ~ ~ ~ ~ [bd bd] ~ ~ ~ bd ~ ~ ~ ~ ~]
    [bd ~ ~ bd ~ ~ ~ bd ~ ~ bd ~ ~ ~ ~ ~] [bd ~ ~ bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ bd] [bd ~ ~ ~ ~ ~ ~ bd ~ bd ~ ~ ~ bd ~ ~] [bd ~ ~ ~ ~ ~ bd ~ ~ ~ bd ~ bd ~ ~ ~]
    [bd ~ ~ bd ~ ~ ~ bd ~ ~ bd ~ ~ ~ ~ ~] [bd ~ ~ bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ bd] [bd ~ ~ ~ ~ ~ ~ bd ~ bd ~ ~ ~ bd ~ ~] [bd ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~ ~ ~ ~ ~]
    [bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~]!4 [bd ~ ~ ~]!2 ~!2>`).layer(x => x.bank("LinnDrum"), x => x.bank("RolandTR808").n(11).decay("<.2!40 .38!16 .2!8>").velocity("<.5!40 .85!16 .5!8>"))
).lpf("<0!12 150 175 200 230 270 330 410 520 680 900 1250 1800 2600 3200 1600 600 0!8 350 900 2400 6000 9000!16 4000 2000 1000 600 400 280 0!2>")
  .gain("<0!12 .34 .38 .42 .46 .5 .54 .58 .62 .66 .7 .74 .78 .8 .8 .62 .42 0!8 .4 .56 .72 .86 1!16 .78 .66 .54 .42 .32 .22 0!2>").mask("<0!12 1!16 0!8 1!26 0!2>")
  .pump("3:5:6", "<0!12 .1!4 .2!4 .34!8 0!8 .15 .25 .35 .45 .6!16 .3!4 .1!4>").duckattack(.28).orbit(1)

// The snare: a machine, a real one, a thump underneath, and hands that arrive a moment late on both sides, in a big bright room.
const crack = (r) => stack(s("sd:1").bank("LinnDrum").struct(r).gain(.6), s("gretsch:22").struct(r).hpf(240).gain(.5), note("e3").struct(r).s("sine").penv(12).pdecay(.04).decay(.18).sustain(0).gain(.45),
  s("realclaps:1").struct(r).late(.006).hpf(700).pan(.2).gain(.26), s("cp").bank("RolandTR808").struct(r).late(.011).hpf(800).pan(.8).gain(.24), s("white").struct(r).hpf(2200).decay(.28).sustain(0).gain(.1))
hats: stack(
  crack("~ x ~ x").late(.006).lpf("<0!14 1200 1500 1900 2400 3000 3800 4800 6000 7000 8000 9000 8000 5000 2500 0!8 3000 5000 8000 11000 15000!16 6000 3500 2000 1200 0!4>")
    .velocity("<0!14 .12 .18 .25 .33 .42 .5 .58 .66 .74 .8 .85 .8 .6 .35 0!8 .4 .55 .7 .85 1!16 .7 .5 .34 .2 0!4>").room("<.45!40 .4!16 .65!8>").mask("<0!14 1!14 0!8 1!24 0!4>"),
  // Quiet strokes, left hand only.
  s("gretsch:21").struct("<[~ ~ ~ x ~ ~ ~ x ~ x ~ ~ ~ ~ ~ x] [~ ~ x ~ ~ ~ ~ x ~ x ~ x ~ ~ x ~]>").swingBy(.12, 8).hpf(220).gain(.42).velocity(hand).pan(.38).mask("<0!18 1!9 0!11 1!18 0!8>"),
  // The hats stumble, hurry, and open. Every fourth bar one of them trips into a roll.
  s("<[hh:0 hh:1 hh:0 hh:1]*4 [hh:0 hh:1 hh:0 hh:1 hh:0 hh:1 hh:0 hh:1 hh:0 hh:1 hh:0 hh:1*2 hh:0 hh:1 hh:0 hh:1] [hh:0 hh:1 hh:0 hh:1]*4 [hh:0 hh:1 hh:0 hh:1 hh:0 hh:1 hh:0*3 hh:1 hh:0 hh:1 hh:0 hh:1 hh:0 hh:1*3 hh:0*4 ~]>").bank("LinnDrum").swingBy(.12, 8).hpf(4500).decay("[.06 .02 .04 .03]*4").sustain(0)
    .gain("[.5 .16 .36 .22]*4").velocity("<0!12 .12 .18 .24 .3 .36 .42 .48 .54 .6 .66 .72 .76 .78 .74 .55 .35 0!4 .1 .16 .22 .3 .45 .6 .75 .9 1!16 .7 .54 .4 .28 .16 0!3>".mul(hand)).pan(perlin.range(.22, .78).fast(2)).mask("<0!12 1!16 0!4 1!29 0!3>"),
  s("<[~ ~ ~ ~ ~ ~ oh ~ ~ ~ ~ ~ ~ ~ oh ~] [~ ~ ~ ~ ~ ~ oh ~ ~ ~ oh ~ ~ ~ ~ ~]>").bank("LinnDrum").hpf(3000).decay(.16).sustain(0).gain(.3).pan(.66).mask("<0!40 1!17 0!7>"),
  s("[~ ~ ~ rim ~ ~ rim ~ ~ ~ ~ rim ~ ~ ~ ~]").bank("LinnDrum").gain(.2).pan(sway(4, .4)).delay(.35).delaysync(3/16).room(.4).velocity(hand).mask("<0!16 1!12 0!4 1!24 0!8>"),
  // A shaker that leans on the off beats, close to your ear.
  s("sh*16").bank("RolandTR808").hpf(5000).gain("[.1 .2 .34 .2]*4").velocity("<0!32 .3 .4 .5 .6 .7 .8 .9 1 1!16 .6 .4 .2 0!5>".mul(hand)).pan("<.2 .3>").mask("<0!32 1!27 0!5>"),
  // Hand drums, low and wide, with a longer phrase in the gold.
  s("<[~ ~ ~ lt ~ ~ mt ~ ~ ~ lt ~ ~ mt ~ lt] [~ ~ ~ lt ~ ~ mt ~ ~ ~ lt ~ ~ mt ~ lt] [~ ~ ~ lt ~ ~ mt ~ ~ ~ lt ~ ~ mt ~ lt] [~ ~ ~ lt ~ mt ~ mt ~ ht ~ mt [lt lt] mt lt lt]>").bank("LinnDrum").speed(.85).lpf("<1500!40 4000!16 1500!8>").gain(.36).pan(perlin.range(.15, .85).fast(3)).room(.4).velocity("<0!20 .4 .55 .7 .8 .8 .7 .45 .2 0!10 .5 .75 1!17 .4 .2 0!5>".mul(hand)).mask("<0!20 1!8 0!10 1!21 0!5>"),
  s("cr").bank("LinnDrum").hpf(400).gain("<.12!40 .22!24>").room(.7).mask("<0!28 1 0!11 1 0!7 1 0!7 1 0!7>")
).roomsize(5).orbit(2)
