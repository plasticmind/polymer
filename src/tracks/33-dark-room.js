// Dark room / cinematic glitch / 80 bpm
// A white wall, two very large machines, and somebody who isn't afraid of them. The motors are the drums.
// 1 to 8: the room, and one joint that moves. 9 to 16: the machines wake. 17 to 24: they find a rhythm. 25 to 32: the wall floats away. 33 to 44: everything turns at once. 45 to 48: they fold up, and stop.
setcpm(80/4)
faders({ kick: 1, drums: 2, bass: 1.2, lead: 1.3, pads: 1.1, fx: 1.7 })
evolve({ harmony: 0, notes: 0, thin: .2, lead: .3 })

// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)

// F sharp minor: F#m, F#m, D, D, then Bm, E, A, and C#m to lead back.
let chords = "<[f#3,a3,c#4,g#4]!2 [f#3,a3,d4,f#4]!2 [f#3,b3,d4,f#4] [g#3,b3,e4,g#4] [a3,c#4,e4,a4] [g#3,c#4,e4,g#4]>"
let roots = "<f#1!2 d2!2 b1 e2 a1 c#2>"

pads: stack(
  // The room: a wide, dark chord that opens very slowly.
  note(chords).s("supersaw").unison(4).detune("<.16!16 .22!8 .36!8 .26!12 .16!4>").spread(1).attack(1.1).release(1.4).hpf(140)
    .lpf("<260!4 320!4 400!4 520!4 700!4 950!4 1600!4 2400!4 1500!4 2100!4 2800!4 900 600 400 260>").lpattack(1.4).lpenv(1).lpq(1.5).gain("<.2!4 .24!4 .28!8 .32!8 .36!8 .38!12 .32 .28 .24 .2>"),
  // Chords played backward: each one is pulled in, and cut off as it arrives.
  note(chords).add(note(12)).struct("<~ [~ x] ~ [~ x]>").s("supersaw").unison(3).detune(.25).spread(1).attack(1.3).release(.04).lpf("<0!8 900!8 1400!8 2600!8 3200!12 1200!4>")
    .gain("<0!8 .16!8 .2!8 .26!8 .3!12 .14!4>").mask("<0!8 1!40>"),
  // A voice behind the wall.
  note(chords).arp("[2,3]").add(note("<0!24 12!8 0!16>")).s("sawtooth").vowel("<o!24 a!8 o!4 a!8 o!4>").attack(.9).release(1.2).vib("4.4:.12").pan(sway(5, .28)).gain("<0!12 .08!4 .14!8 .17!8 .2!12 .12!4>").mask("<0!12 1!36>")
).room(.85).roomsize(7).orbit(5)

fx: stack(
  // The motors: a note that slides into place, the way an arm does. One moves at first, and then both.
  note(chords).arp("<[3 ~ ~ ~] [~ ~ 1 ~] [~ 2 ~ ~] [~ ~ ~ 0]>").s("supersaw").unison(2).detune(.12).penv("<-12 7 -5 12>").pattack("<.32 .2 .42 .26>").attack(.02).decay(.42).sustain(.12).release(.06)
    .bpf("<700 1100 900 1500>").bpq(3).gain("<.6!16 .5!8 .3!8 .5!12 .6!4>").pan("<.12 .88 .25 .75>"),
  note(chords).arp("[~ 1 ~ 3 ~ ~ 2 ~]").add(note(12)).s("square").penv("<5 -7>").pattack(.08).decay(.12).sustain(0).release(.03).lpf(perlin.fast(2).range(900, 3800)).lpq(4).gain(.24).velocity("<0!8 .4!4 .6!4 1!8 .3!8 1!12 .5!2 0!2>").pan(perlin.fast(4).range(0, 1)).mask("<0!8 1!38 0!2>"),
  // Gears: sixteenths that open and close, in groups of three and five.
  note(chords).arp("[0 1 2 0 1 2 3 1 0 1 2 0 1 2 3 1]").s("sawtooth").decay(.07).sustain(.03).release(.03)
    .lpf("<0!16 400!2 550!2 750!2 1000!2 700!8 1300!4 1900!4 2800!4 900!2 500!2>".mul(sine.slow(1.5).range(.6, 1.6))).lpq("<1!16 4!8 2!8 6!12 2!4>").gain("[.6 .2 .2 .5 .2 .2 .5 .2 .55 .2 .2 .5 .2 .2 .2 .4]").velocity("<0!16 .5!2 .65!2 .8!2 1!2 .4!8 1!12 .6 .4 .2 0>").pan(sway(1, "<.1!24 .4!8 .3!16>")).mask("<0!16 1!31 0>"),
  s("pink").attack(1.6).release(1.8).lpf(perlin.range(200, 900).slow(3)).gain("<.12 .07>").pan("<.25 .75>")
).delay("<.45!24 .55!8 .35!16>").delaysync(3/16).delayfeedback("<.5!24 .65!8 .45!16>").room(.55).roomsize(5).orbit(6)

// Five long notes, over and over. They are a question at first, and an answer by the end.
lead: note(`<~!16 [c#5@3 f#5] [g#5@4] [a5@3 f#5] [d5@4] [f#5@3 d5] [e5@3 b4] [c#5@3 e5] [g#5@4]
  [c#5@3 f#5] [g#5@4] [a5@3 f#5] [d5@4] [f#5@3 d5] [e5@3 b4] [c#5@3 e5] [g#5@4]
  [c#5@2 f#5@2] [g#5@3 a5] [a5@2 f#5@2] [f#5@3 a5] [b5@3 f#5] [g#5@2 b5@2] [a5@2 e5@2] [g#5@4] [c#5@2 f#5@2] [g#5@3 a5] [a5@2 f#5@2] [f#5@4] ~!4>`)
  .layer(x => x.s("supersaw").unison(3).detune("<.14!24 .24!8 .2!16>").spread(.8), x => x.add(note(-12)).s("sawtooth").velocity("<0!24 .3!8 .6!16>"))
  .attack(.25).decay(.6).sustain(.7).release(.7).vib("4.5:.12").lpf("<0!16 700!4 1000!4 1900!8 1500!4 2200!4 2800!4 0!4>").lpattack(.3).lpenv(1).gain("<0!16 .22!4 .32!4 .42!8 .4!4 .48!8 0!4>").mask("<0!16 1!28 0!4>")
  .delay(.45).delaysync(3/8).delayfeedback(.5).room(.75).roomsize(6).orbit(4)

bass: stack(
  // The weight of the machines.
  note(roots).s("sine").attack(.12).release(.7).gain("<.3!4 .38!4 .48!16 .3!8 .58!12 .42 .34 .26 .18>"),
  note(roots).struct("<[x ~ ~ x ~ ~ x ~] [x ~ ~ x ~ x ~ ~]>").add(note(12)).s("supersaw").unison(2).detune(.14).ftype("ladder").lpf("<0!16 180!4 260!4 0!8 420!4 650!4 950!4 300!4>").lpenv(2).lpdecay(.18).lpq(4).distort("1.4:.45")
    .decay(.3).sustain(.3).release(.08).gain("<0!16 .3!4 .42!4 0!8 .5!4 .56!8 .3 .22 .14 0>").mask("<0!16 1!8 0!8 1!15 0>")
).orbit(3)

kick: stack(
  // A heartbeat in the walls, and then a real drum.
  s("<[bd ~ ~ ~ ~ ~ bd ~] [bd ~ ~ ~ ~ ~ ~ ~]>").bank("RolandTR808").lpf("<120!4 150!4 220!4 380!4 900!4 2500!4 700!2 300!2 140!2 400!2 6000!12 900 400 200 120>").gain("<.2!4 .3!4 .42!4 .55!4 .75!4 .9!4 .5!2 .3!2 .2!2 .5!2 1!12 .7 .5 .3 .15>"),
  s("~ ~ [~ bd] ~").bank("RolandTR808").gain("<0!32 .5!4 .7!8 0!4>").mask("<0!32 1!12 0!4>")
).pump("3:4:5:6", "<.1!8 .2!8 .35!8 .15!8 .5!12 .2!4>").duckattack(.45).orbit(1)

hats: stack(
  // Joints and relays: small clicks that never sit in the same place in the room.
  s("<[~ ~ ~ rim ~ ~ ~ ~] [~ ~ ~ ~ ~ rim ~ rim] [~ rim ~ ~ ~ ~ ~ ~] [~ ~ rim ~ ~ ~ rim*3 ~]>").bank("RolandTR808").speed(perlin.fast(3).range(.8, 1.7)).gain("<.2!8 .26!8 .32!8 .18!8 .32!12 .16!4>").pan(perlin.fast(5).range(0, 1)).room(.5),
  s("<[hh ~ hh hh ~ hh ~ hh ~ ~ hh ~ hh ~ hh*3 ~] [hh ~ ~ hh ~ hh hh ~ hh ~ hh*4 ~ ~ hh ~ hh]>").bank("RolandTR909").speed(1.3).gain(.24).velocity("<0!8 .15!2 .25!2 .4!2 .55!2 .8!8 .3!4 .15!2 .4!2 1!12 .6 .4 .2 0>").pan(perlin.fast(8).range(.05, .95)).mask("<0!8 1!39 0>"),
  // The slam, on three. It comes from another room, and moves closer.
  s("~ ~ [sd,cp] ~").bank("RolandTR808").speed(.75).lpf("<0!16 600!4 1500!4 0!8 3500!4 6000!8 900!4>").gain("<0!16 .2!4 .34!4 0!8 .5!4 .6!8 .34 .22 .12 0>").room(.6).mask("<0!16 1!8 0!8 1!15 0>"),
  // Air pulled in before each new part.
  s("cr").bank("RolandTR909").speed(-.6).struct("[~ x]").gain(.22).mask("<0!7 1 0!7 1 0!7 1 0!7 1 0!16>"),
  s("cr").bank("RolandTR909").speed(.7).struct("<x ~!3>").gain(.16).mask("<0!32 1!12 0!4>")
).room(.3).roomsize(3).orbit(2)
