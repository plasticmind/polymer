// Slow shutter / hypnotic techno / 122 bpm
// One bass line for the whole ride, and it never sits still: the filter, the grit, and the accents move all the way through.
// The palette is worn tape: voices that wobble, drums with the top bits missing, and dust in every gap.
// 1 to 8: the line under water, and somebody breathing. 9 to 20: the drums walk in. 21 to 32: it climbs. 33 to 40: the clouds part. 41 to 56: the long run. 57 to 64: it sinks.
setcpm(122/4)
faders({ kick: .8, drums: 2.8, bass: 1.05, lead: 1.9, pads: 0.55, fx: 3.6 })
evolve({ harmony: 0, notes: .25, thin: .3 })

// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
// Every second sixteenth arrives a little late, like a tired hand on a real drum.
const loose = (x) => x.swingBy(.14, 8)

// D minor: Dm7, B flat, F, and Gm, two bars each. The bass line fits over all four, so the ground moves while it runs.
let chords = "<[f3,a3,c4,e4]!2 [f3,bb3,d4,f4]!2 [f3,a3,c4,g4]!2 [g3,bb3,d4,f4]!2>"

// The line: the same bar three times, and a turn on the fourth.
bass: stack(
  loose(note("<[d2 ~ d2 f2 ~ d2 ~ c3 d2 ~ a1 d2 ~ g2 ~ f2]!3 [d2 ~ d2 f2 ~ d2 ~ c3 d2 ~ d3 c3 ~ a2 g2 f2]>"))
    .s("supersaw").unison(2).detune("<.06!20 .1!12 .06!8 .16!16 .08!8>").ftype("ladder")
    .lpf("<150!2 170!2 200!2 230!2 260!2 300!2 350!2 410!2 480!2 550!2 650!2 760!2 880!2 1020!2 1180!2 1350!2 700 520 400 320 280 300 380 560 1000!4 1300!4 1650!4 2100!2 1700!2 1200 900 650 480 360 280 220 170>".mul(sine.slow(3).range(.75, 1.3)))
    .lpenv("<1!8 1.6!12 2.4!12 1.2!8 2.6!16 1.2!8>").lpdecay("<.1!20 .13!12 .1!8 .17!16 .1!8>").lpq("<2!8 4!12 7!12 3!8 8!8 6!8 3!8>")
    .distort("<.6!8 .9!12 1.4!12 .6!8 1.8!16 .7!8>:.5").decay(.16).sustain(.35).release(.05)
    .velocity("[1 .6 .7 .9 .6 .7 .6 1 .8 .6 .9 .7 .6 .9 .6 .8]").gain("<.5!4 .56!4 .6!24 .5!4 .54!4 .62!16 .56!4 .46!4>"),
  // The floor.
  note("<d1!2 bb0!2 f1!2 g1!2>").add(note(12)).struct("[~ x]*4").s("sine").decay(.18).sustain(.4).release(.06).gain("<0!12 .3!4 .45!4 .55!12 0!8 .6!16 .4!4 0!4>").mask("<0!12 1!20 0!8 1!20 0!4>")
).orbit(3)

// Breath, on the offbeat, and dust.
fx: stack(
  s("pink").struct("<[~ x ~ ~ ~ ~ x ~] [~ x ~ ~ ~ x ~ ~]>").attack(.09).decay(.2).sustain(0).vowel("<a e a o>").gain("<.5!8 .42!24 .5!8 .42!16 .5!8>").pan(sway(3, .3)),
  // A high pattern, three against four, that surfaces and goes under again.
  note(chords).arp("[0 1 2 3 2 1]*2").add(note(12)).s("sawtooth").attack(.004).decay(.1).sustain(.04).release(.06)
    .lpf("<0!16 500!4 700!4 1000!4 1500!4 1100!4 800!4 1500!4 2200!8 3200!4 1500!4 700!4>".mul(perlin.fast(2).range(.6, 1.5))).lpq("<1!16 4!16 2!8 6!16 2!8>")
    .gain("[.4 .22 .3]*4").velocity("<0!16 .4!4 .55!4 .7!4 .85!4 .5!8 .8!4 1!12 .6!4 .3!4>").pan(sway(2, "<.1!16 .25!16 .35!8 .45!16 .2!8>")).mask("<0!16 1!48>"),
  // Dust on the tape. It thickens when the drums go away.
  s("crackle*4").density("<.12!16 .05!16 .2!8 .04!16 .16!8>").hpf(900).gain("<.3!16 .16!16 .4!8 .14!16 .36!8>").pan(rand),
  // A scrap of the voices, caught and repeated, that jumps from ear to ear.
  note(chords).arp("[3 ~ 2 ~ ~ 1 ~ ~]").add(note(12)).s("sawtooth").vowel("<e a i o>").worn(.5).crush("<8 6 5 7>").attack(.01).decay(.12).sustain(0).hpf(500)
    .gain("<0!20 .2!4 .3!4 .4!4 .5!8 .36!16 .3!4 .14!4>").pan("<.08 .92 .25 .75>").mask("<0!20 [0 1] 1 0 [1 0]!41>"),
  // Air that lifts into each new part.
  s("white*16").hpf(saw.rangex(600, 7000).slow(4)).decay(.08).sustain(0).gain(saw.range(0, .18).slow(4)).mask("<0!16 1!4 0!8 1!4 0!4 1!4 0!24>")
).delay(.35).delaysync(3/16).delayfeedback("<.35!16 .5!16 .62!8 .5!16 .55!8>").room(.4).roomsize(4).orbit(6)

pads: stack(
  // Voices behind the machine. You hear them properly only when it stops.
  note(chords).s("sawtooth").vowel("<o!16 a!8 o!8 a!8 a!16 o!8>").attack(.5).release(.8).vib("4.3:.12").pan(sway(5, .2))
    .gain("<0!12 .08!4 .12!4 .16!4 .2!4 .26!4 .5!8 .32!16 .22!4 .12!4>").mask("<0!12 1!52>"),
  note(chords).add(note("<0!32 12!8 0!16 0!8>")).s("triangle").worn(slider(.4, 0, 1)).distort(".7:.5").attack(.35).release(.7).hpf(160).jux(x => x.late(1/48).add(note(.06)))
    .tremolo("<.6!16 2.03!16 .4!8 4.07!16 .6!8>").tremolodepth("<.25!16 .35!16 .3!8 .5!16 .25!8>")
    .lpf("<300!4 350!4 420!4 520!4 640!4 800!4 1000!4 1300!4 1800!4 2600!4 1800!4 2200!4 2800!4 3200!4 1400!2 1000!2 700!2 450!2>".mul(sine.slow(7).range(.8, 1.25)))
    .gain("<.2!8 .24!8 .28!8 .32!8 .46!8 .36!16 .3!4 .22!4>")
).room(.75).roomsize(6).roomlp(6000).orbit(5)

// Four notes that hang over the clouds, and come back in the long run.
lead: note(`<~!32 [a4@3 c5] [e5@3 d5] [d5@2 f5 d5] [bb4@4] [c5@3 a4] [g4@2 a4 c5] [d5@3 bb4] [g4@2 bb4@2]
  [a4@3 c5] [e5@3 d5] [d5@2 f5 d5] [bb4@4] [c5@3 a4] [g5@2 a4 c5] [d5@3 bb4] [g4@2 bb4@2] [a4@3 c5] [e5@3 d5] [d5@2 f5 d5] [bb4@4] [c5@3 a4] [g5@2 a4 c5] [d5@3 bb4] [g4@2 bb4@2] ~!8>`)
  .layer(x => x.s("triangle").worn(.3), x => x.s("pulse").pw(sine.range(.15, .45).slow(5)).worn(.45).velocity(.35).late(1/64).pan(.7)).attack(.12).decay(.6).sustain(.6).release(.5).vib("4.6:.12")
  .lpf("<0!32 900!2 1200!2 1600!2 2000!2 1500!8 2400!8 0!8>").gain("<0!32 .4!2 .5!6 .42!8 .55!8 0!8>").mask("<0!32 1!24 0!8>")
  .delay(.45).delaysync(3/8).delayfeedback(.5).room(.7).roomsize(5).orbit(4)

kick: stack(
  s("bd:1*4").bank("RolandTR909").lpf("<140!8 140!2 200!2 300!2 480!2 900!2 2000!2 6000!12 1200 500 260 180 140!4 9000!16 3000!2 900!2 300!2 160!2>")
    .gain("<0!8 .22!2 .32!2 .45!2 .6!2 .75!2 .88!2 1!12 .75 .55 .4 .28 .2!4 1!16 .8!2 .6!2 .4!2 .22!2>").mask("<0!8 1!28 0!4 1!24>")
).pump("3:4:5:6", "<0!8 .2!4 .35!4 .5!4 .65!12 .4!4 .2!4 .72!16 .45!4 .2!4>").duckattack(.19).orbit(1)

hats: stack(
  loose(s("hh*16")).bank("RolandTR909").gain("[.16 .3 .5 .24]*4").velocity("<0!12 .2!2 .35!2 .5!2 .65!2 .85!12 .4!2 .2!2 0!2 .2 .4 1!16 .7!2 .5!2 .3!2 .12!2>").crush("<5!20 7!12 4!8 9!16 5!8>").lpf(perlin.range(5000, 12000).slow(3)).pan(sway(2, .22)).mask("<0!12 1!24 0!2 1!26>"),
  loose(s("<[~ ~ ~ rim ~ ~ rim ~ ~ ~ rim ~ ~ rim ~ ~] [~ ~ ~ rim ~ ~ rim ~ ~ rim ~ ~ rim ~ ~ rim]>")).bank("RolandTR909").gain(.26).velocity("<0!12 .4!4 .7!4 1!12 .4!4 0!4 1!16 .6!4 .3!4>").pan(.68).mask("<0!12 1!24 0!4 1!24>"),
  s("[~ oh:1]*4").bank("RolandTR909").clip(.45).gain(.34).velocity("<0!20 .3!2 .5!2 .75!4 1!4 0!8 1!16 .5!2 .25!2 0!4>").mask("<0!20 1!12 0!8 1!20 0!4>"),
  s("~ cp ~ cp").bank("RolandTR909").gain(.34).velocity("<0!24 .4!4 .8!4 0!8 1!16 .5!2 .25!2 0!4>").mask("<0!24 1!8 0!8 1!20 0!4>"),
  s("cr").bank("RolandTR909").struct("<x ~!7>").gain(.24).mask("<0!40 1!16 0!8>")
).room(.18).roomsize(2).orbit(2)
