// Arrivals / cinematic minimal / 96 bpm
// A station at the hour when the light comes in low. Everyone is hurrying, and one person has stopped to look up.
// 1 to 8: a piano. 9 to 16: strings, and a pulse you feel more than hear. 17 to 32: the crowd. 33 to 40: the light. 41 to 56: all of it. 57 to 64: the piano again.
setcpm(96/4)
faders({ kick: 1.1, drums: 3, bass: .85, lead: 1.05, pads: .9, fx: 2.8 })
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
  // The tune, in long notes that swell. It waits a while before it speaks.
  note("<[f#5@6 e5@2] [e5@6 a4@2] [d5@4 f#5@4] [b4@6 d5@2] [a5@6 f#5@2] [g5@4 e5@4] [d5@6 b4@2] [d5@4 c#5@4]>").s("supersaw").unison(3).detune(.16).spread(.7).attack(.35).decay(.5).sustain(.8).release(.6).vib("4.6:.1")
    .lpf("<0!24 900!4 1200!4 1500!4 2000!4 1900!8 2600!8 1100!4 700!4>").gain("<0!24 .16!2 .22!2 .28!4 .4!8 .36!8 .44!8 .28!4 .14!4>").mask("<0!24 1!40>")
).delay(.28).delaysync(3/16).delayfeedback(.42).room(.6).roomsize(5).orbit(4)

pads: stack(
  // Strings that lean into the end of every bar.
  note(chords).s("supersaw").unison(4).detune("<.14!16 .2!16 .3!8 .24!16 .16!8>").spread(1).attack(.7).release(.9).hpf(170)
    .lpf("<450!8 600!4 800!4 1000!8 1300!8 2000!4 2600!4 1900!8 2600!8 1200!4 600!4>".mul(sine.slow(7).range(.85, 1.2))).lpattack(.8).lpenv(.8).gain("<.08!4 .14!4 .22!4 .28!4 .32!8 .36!8 .46!8 .4!16 .3!4 .18!4>"),
  // High strings for the light.
  note(chords).arp("[1,2,3]").add(note(12)).s("supersaw").unison(3).detune(.28).spread(1).attack(.9).release(1.1).lpf(perlin.range(1800, 4200).slow(5)).pan(sway(7, .25))
    .gain("<0!24 .05!4 .09!4 .16!4 .22!4 .14!8 .22!8 .12!4 .05!4>").mask("<0!24 1!40>")
).room(.75).roomsize(6).orbit(5)

bass: stack(
  note(roots).s("sine").attack(.08).release(.5).gain("<0!8 .3!4 .42!4 .5!40 .4!4 .2!4>").mask("<0!8 1!56>"),
  // The pulse: eighth notes on a muted string.
  note(roots).struct("x*8").add(note("12")).s("sawtooth").lpf("<200!12 260!4 340!8 460!8 300!8 560!8 700!8 380!4 220!4>").lpenv(1.4).lpdecay(.09).decay(.13).sustain(.15).release(.06).gain("[.5 .34 .4 .34]*2").velocity("<0!8 .4!4 .7!4 1!16 .6!8 1!16 .6!4 .3!4>").mask("<0!8 1!56>")
).orbit(3)

fx: stack(
  // The crowd: quick, quiet notes that cross the hall.
  note(chords).arp("<[0 1 2 3 1 2 3 2]*2!8 [3 2 1 2 0 2 1 3]*2!8>").add(note("<12 12 24 12>")).s("triangle").attack(.003).decay(.09).sustain(0).release(.04).lpf(perlin.fast(2).range(1500, 5000))
    .gain("[.4 .22 .3 .22]*4").velocity("<0!16 .35!4 .55!4 .75!8 .35!8 .8!8 1!8 .5!4 .2!4>").pan(perlin.fast(4).range(.05, .95)).mask("<0!16 1!48>"),
  // Dust in the light.
  s("pink").attack(1.2).release(1.4).lpf(perlin.range(700, 2400).slow(3)).gain("<.05!32 .09!8 .05!24>").pan("<.3 .7>")
).delay(.4).delaysync(3/16).delayfeedback(.5).room(.55).roomsize(4).orbit(6)

kick: s("<[bd ~ bd ~]!3 [bd ~ bd [~ bd]]>").bank("LinnDrum").lpf("<140!8 160!4 240!4 500!4 1100!4 2400!8 500!2 260!2 180!4 3500!16 1200!2 500!2 240!2 150!2>").attack(.004)
  .gain("<0!8 .25!4 .4!4 .6!4 .75!4 .9!8 .55!2 .4!2 .3!4 1!16 .75!2 .5!2 .32!2 .16!2>").mask("<0!8 1!56>")
  .pump("3:5", "<0!8 .15!8 .3!8 .4!8 .2!8 .45!16 .25!4 .1!4>").duckattack(.3).orbit(1)

hats: stack(
  s("sh*16").bank("RolandTR808").gain("[.3 .14 .22 .16]*4").velocity("<0!12 .3!4 .5!4 .8!12 .4!2 .2!2 0!2 .3!2 1!16 .6!2 .4!2 .2!2 0!2>").pan(sway(2, .25)).mask("<0!12 1!24 0!2 1!24 0!2>"),
  s("<[~ ~ ~ rim ~ ~ rim ~] [~ ~ rim ~ ~ rim ~ ~]>").bank("LinnDrum").gain(.24).velocity("<0!16 .4!4 .7!4 1!8 .3!4 0!4 1!16 .5!4 0!4>").pan(.35).mask("<0!16 1!20 0!4 1!20 0!4>"),
  s("~ sd ~ sd").bank("LinnDrum").lpf("<1200!24 2200!8 0!8 3500!16 1200!8>").gain("<0!20 .1!4 .2!4 .26!4 0!8 .32!16 .18!2 .1!2 0!4>").mask("<0!20 1!12 0!8 1!20 0!4>")
).room(.3).roomsize(2.5).orbit(2)
