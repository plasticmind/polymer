// Low gravity / chiptune / 150 bpm
// A small ship, a bright gray desert, and nobody else for miles. An arpeggio like starlight, a bass that goes for a walk, and a lead that sings.
// The palette is an old console and a lot of empty sky: hollow waves, falling comets, and a radio that loses the signal.
// 1 to 8: starlight, and the bass sets off. 9 to 24: the tune. 25 to 32: the climb. 33 to 40: floating. 41 to 56: the tune again, in two voices. 57 to 64: home.
setcpm(150/4)
faders({ kick: 2.4, drums: 6, bass: 1.05, lead: 1.7, pads: 0.65, fx: 2.4 })
evolve({ harmony: 0, notes: 0, thin: 0, lead: .2, counter: 0 })

// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
// A singer adds vibrato to the notes that last, and leaves the quick ones alone.
const sing = (x) => x.withHap((h) => h.withValue((v) => ({ ...v, vib: 5.8, vibmod: h.duration.valueOf() > .4 ? .2 : h.duration.valueOf() > .3 ? .11 : 0 })))

// Two eight-bar parts. The tune: F, G, Em, Am, Dm, G, C, and an E7 that pulls back to F. The climb: Dm, Em, F, G, Dm, Em, B flat, and G.
let part1 = "<[a3,c4,e4,g4] [b3,d4,g4,a4] [b3,d4,e4,g4] [a3,c4,e4,g4] [a3,c4,d4,f4] [b3,d4,g4,a4] [g3,c4,d4,e4] [[g3,c4,d4,e4] [g#3,b3,d4,e4]]>"
let part2 = "<[a3,c4,d4,f4] [b3,d4,e4,g4] [c4,f4,g4,a4] [d4,g4,a4,b4] [a3,c4,d4,f4] [b3,d4,e4,g4] [bb3,d4,f4,a4] [[g3,c4,d4,f4] [g3,b3,d4,f4]]>"
const form = (one, two) => stack(one.mask("<1!24 0!8 1!32>"), two.mask("<0!24 1!8 0!32>"))
const chords = form(note(part1), note(part2))

// Starlight: four notes up through two octaves and back, sixteen to the bar. It wanders from one side of the sky to the other.
fx: chords.arp("<[0 1 2 3 0 1 2 3 3 2 1 0 3 2 1 0] [0 2 1 3 0 2 1 3 3 1 2 0 3 1 2 0]>").add(note("[0!4 12!8 0!4]"))
  .s("pulse").pw("<.125!8 .25!16 .125!8 .5!8 .25!16 .125!8>").attack(.002).decay(.08).sustain(.12).release(.04)
  .lpf("<1400!2 2000!2 2800!2 3800!2 3400!16 5200!8 1200!2 1700!2 2400!2 3400!2 4200!16 3000!2 2200!2 1500!2 1000!2>").gain("[.5 .32 .38 .32]*4").velocity("<.7!2 .85!2 1!4 .62!16 .8!8 .9!8 .62!16 .8!4 .6!4>")
  .pan(sway(4, "<.15!8 .3!16 .4!16 .3!16 .15!8>").add("<0 .05 -.05 0>*16")).delay("<.3!32 .5!8 .3!16 .45!8>").delaysync(3/16).delayfeedback("<.4!32 .6!8 .4!16 .55!8>").room(.3).roomsize(3).orbit(6)

// Comets: a note that falls out of the sky every few bars, and the radio that tries to follow it.
sky: stack(
  chords.arp("<[~ ~ ~ 3] ~ ~ [~ 2 ~ ~] ~ [3 ~ ~ ~] ~ ~>").add(note(12)).s("pulse").pw(.5).penv(14).pdecay(.5).decay(.55).sustain(0).lpf(3000).gain("<.3!8 .16!24 .4!8 .16!16 .34!8>").pan("<.1 .9 .3 .7>"),
  s("white").struct("<~ [x*8 ~] ~ ~ ~ ~ [~ x*12] ~>").bpf(perlin.fast(4).range(900, 3600)).bpq(5).crush(3).decay(.05).sustain(0).gain("<.3!8 .1!24 .5!8 .1!16 .35!8>").pan(rand)
).delay(.5).delaysync(3/16).delayfeedback(.6).room(.5).orbit(6)

// The lead: two pulse waves, a hair apart, with a warm octave underneath.
const one = `<[e5@3 c5 g5@4] [f5 e5 d5@2 b4@4] [d5@3 e5 g5@4] [e5@2 c5@2 a4@4] [a4@2 d5@2 f5@3 e5] [d5@3 g5 b5@4] [c6@6 b5 g5] [e5@4 g#5@2 b5@2]>`
const two = `<[a5@3 g5 f5@4] [g5@3 e5 b4@4] [a5@2 g5 f5 c5@4] [b5@2 a5 g5 d5@4] [f5@3 e5 d5@4] [g5@3 a5 b5@4] [d6@3 c6 bb5@4] [c6@4 b5@4]>`
lead: stack(
  sing(form(note(one), note(two))).mask("<0!8 1!24 0!8 1!16 0!8>").layer(
    x => x.s("pulse").pw(.25),
    x => x.add(note(.07)).s("pulse").pw(.5).velocity(.55),
    x => x.add(note(-12)).s("triangle").velocity(.5)
  ).attack(.006).decay(.3).sustain(.72).release(.1).lpf("<3600!24 4600!8 3600!8 4800!16 3000!8>").gain("<.4!24 .44!8 .4!8 .46!16 .4!8>"),
  // Floating: long notes, thin and far away. They come back to say goodbye.
  sing(note("<~!32 [e5@3 c5] [d5@4] [g5@2 e5@2] [c5@4] [d5@3 f5] [g5@4] [e5@2 g5@2] [g5@2 g#5@2] ~!16 [e5@3 c5] [d5@4] [e5@2 b4@2] [a4@4] [a4@2 d5@2] [d5@2 b4@2] [c5@4] ~>"))
    .s("pulse").pw(.5).attack(.04).decay(.4).sustain(.6).release(.3).lpf("<0!32 1500!4 2200!4 0!16 1700!4 1000!4>").gain("<0!32 .36!8 0!16 .32!4 .22!4>").mask("<0!32 1!8 0!16 1!8>"),
  // The second voice, a third or so below.
  sing(note("<~!48 [c5@4 e5@4] [d5@4 g4@4] [b4@4 e5@4] [c5@4 e4@4] [f4@4 a4@4] [b4@4 g5@4] [g5@6 g5@2] [c5@4 e5@4] ~!8>")).s("pulse").pw(.125).attack(.01).decay(.3).sustain(.6).release(.12).lpf(3000).gain(.26).pan(.72).mask("<0!48 1!8 0!8>")
).delay(.25).delaysync(3/8).delayfeedback(.35).room(.3).roomsize(3).orbit(4)

// The bass goes for a walk: up through the chord, over the top, and down again.
bass: form(note(`<[f2 a2 c3 f3 e3 c3 a2 f2] [g2 b2 d3 g3 f3 d3 b2 g2] [e2 g2 b2 e3 d3 b2 g2 e2] [a2 c3 e3 a3 g3 e3 c3 e3] [d2 f2 a2 d3 c3 a2 f2 d2] [g2 b2 d3 g3 a3 g3 d3 b2] [c3 b2 a2 g2 c3 d3 e3 g3] [c3 g2 e2 c2 e2 g#2 b2 e3]>`),
    note(`<[d2 a2 d3 f3 d3 a2 f2 d2] [e2 b2 e3 g3 d3 b2 g2 e2] [f2 c3 f3 a3 f3 c3 a2 f2] [g2 d3 g3 b3 g3 d3 b2 g2] [d2 a2 d3 f3 d3 a2 f2 d2] [e2 b2 e3 g3 d3 b2 g2 e2] [bb2 d3 f3 bb3 a3 f3 d3 bb2] [g2 g2 d3 d3 g2 a2 b2 d3]>`))
  .layer(x => x.s("triangle").gain(.8), x => x.s("sawtooth").lpf("<300!4 420!4 700!16 950!8 380!8 800!16 450!4 300!4>").lpenv(1.2).lpdecay(.08).gain(.3))
  .attack(.004).decay(.2).sustain(.55).release(.04).clip(.88).velocity("<0!2 .4!2 .65!2 .85!2 1!24 .7!8 1!16 .8!4 .5!4>").mask("<0!2 1!62>").orbit(3)

// A slow, hollow choir of pulse waves, so the old chip has a sky around it.
pads: stack(chords.arp("[0,2]").pan("<.12 .2>"), chords.arp("[1,3]").pan("<.88 .8>")).s("pulse").pw(sine.range(.1, .5).slow(6)).worn(slider(.2, 0, 1)).attack(.25).release(.3).hpf(220).lpf("<500!4 700!4 1000!16 1600!8 1300!4 2000!4 1400!16 1000!4 600!4>").gain("<.14!4 .2!4 .24!16 .32!8 .42!8 .28!16 .3!4 .2!4>")
  .room(.6).roomsize(5).orbit(5)

kick: s("<[bd ~ ~ bd ~ ~ bd ~]!24 [bd ~ bd ~ bd ~ bd ~]!8 [bd ~ ~ ~]!8 [bd ~ ~ bd ~ ~ bd ~]!24>").bank("RolandTR808").lpf("<200!5 400 900 2500 5000!24 400!4 700!2 1600 3500 5000!16 2000!2 900!2 400!2 200!2>")
  .gain("<0!4 .3 .45 .6 .75 .9!24 .4!4 .5!2 .65 .8 .95!16 .7!2 .5!2 .3!2 .15!2>").mask("<0!4 1!60>").pump("3:5:6", "<0!8 .3!24 .15!8 .35!16 .15!8>").duckattack(.12).orbit(1)

// The drums are white noise, cut into three lengths, the way the old machine did it.
hats: stack(
  s("white*16").hpf(7000).decay("[.02 .012 .035 .012]*4").sustain(0).gain("[.26 .12 .2 .12]*4").velocity("<0!2 .3!2 .5!2 .75!2 1!24 .4!4 .6!2 .8!2 1!16 .7!2 .5!2 .3!2 .1!2>").pan(sway(2, .15)).mask("<0!2 1!62>"),
  s("<[~ white ~ white]!7 [~ white ~ [white white*2]]>").hpf(1400).lpf("<900!4 1800!2 4000!2 9000!24 2500!4 5000!4 9000!16 4000!4 1500!4>").decay(.11).sustain(0).gain(.42).velocity("<0!4 .3 .45 .6 .8 1!24 .25!4 .4 .55 .7 .85 1!16 .7!2 .5!2 .3!2 .12!2>").mask("<0!4 1!60>"),
  s("white").struct("<x ~!7>").hpf(3500).decay(.9).sustain(0).gain(.14).mask("<0!8 1!24 0!8 1!16 0!8>")
).room(.12).roomsize(1.5).orbit(2)
