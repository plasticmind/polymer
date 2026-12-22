// Tall grass / progressive house / 126 bpm
// Late sun, a warm wind, and something out there that you can't quite see.
// 1 to 8: plucks behind glass. 9 to 28: the beat walks in, and the filter takes its time. 29 to 36: the tune, with the drums gone.
// 37 to 40: the climb. 41 to 56: open sky. 57 to 64: the sun goes down.
setcpm(126/4)
faders({ kick: .72, drums: 2.4, bass: 2.1, lead: 2.2, pads: 1.4, fx: 2.3 })
evolve({ harmony: 0, notes: .2, lead: .4 })

// F, C over E, two bars of B flat, Dm, C, B flat, and a C that waits. The high C rings through all of them.
let chords = "<[a3,c4,f4,c5] [g3,c4,e4,c5] [bb3,d4,f4,c5] [bb3,d4,f4,c5] [a3,d4,f4,c5] [g3,c4,e4,c5] [bb3,d4,f4,c5] [[g3,c4,f4,c5] [g3,c4,e4,c5]]>"

// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)

// The pluck. Its shape changes with each section, and so do its filter, resonance, chorus, and width.
fx: stack(
  note(chords).arp(`<[0 ~ 1 2 ~ 0 2 ~ 1 ~ 2 0 ~ 1 2 ~]!12 [0 3 1 2 3 0 2 3 1 3 2 0 3 1 2 3]!16
      [0 ~ 1 ~ 2 ~ 3 ~ 2 ~ 1 ~ 2 ~ 3 ~]!8 [0 1 2 3]*4!2 [3 2 1 3 2 1 3 2]*2!2
      [0 3 1 3 2 3 0 2 3 1 3 2 1 3 2 3]!16 [0 3 1 2 3 0 2 3 1 3 2 0 3 1 2 3]!4 [0 ~ 1 2 ~ 0 2 ~ 1 ~ 2 0 ~ 1 2 ~]!4>`)
    .add(note("<0!20 [0 0 0 0 0 0 12 0]*2!8 0!12 [0 0 12 0 0 12 0 0]*2!16 0!8>"))
    .s("supersaw").unison(3).detune("<.06!8 .1!8 .16!12 .3!8 .24!4 .2!16 .12!8>").spread("<.2!8 .4!8 .6!12 .9!24 .6!12>")
    .attack(.003).decay("<.13!8 .15!8 .17!12 .26!8 .2!4 .18!16 .15!8>").sustain(.08).release(.09)
    .lpf("<480!2 540!2 620!2 700!2 800!4 950!4 1150!4 1400!4 1650!4 1300 1050 850 750 800!2 900 1000 1300 1800 2500 3400 4200!16 3200 2400 1800 1400 1100 850 680 560>".mul(sine.slow(3).range(.8, 1.3)))
    .lpq("<1!8 1.5!4 2!4 3!4 4!4 5!4 2!8 3 4.5 6 7 2.5!8 3.5!8 5 4 3 2 1.5!4>")
    .lpenv("<1!8 1.4!8 2!12 1!8 1.5!4 2!16 1.2!8>").lpdecay(.12).pan(sway(1.5, "<0!4 .06!4 .12!8 .2!12 .34!8 .28!4 .36!16 .2!4 .08!4>")).gain("[.62 .42 .5 .46]*4"),
  // The same notes an octave up, a sixteenth late, once the sky opens.
  note(chords).arp("[3 1 2 3 0 2 3 1]*2").add(note(12)).s("triangle").attack(.004).decay(.14).sustain(0).late(1/32)
    .gain("[.3 .18]*8").velocity("<0!20 .3!4 .5!4 .4!8 .5 .6 .7 .8 1!16 .8 .6 .4 .2 0!4>").pan(sway(3, "<.2!28 .45!28 .25!8>")).mask("<0!20 1!40 0!4>"),
  // Wind in the grass.
  s("pink").attack(.8).release(1).hpf(900).lpf(perlin.range(1500, 5000).slow(3)).gain("<.05 .03>").pan("<.3 .7>").mask("<1!12 0!14 1!14 0!18 1!6>"),
  s("white*16").hpf(saw.rangex(700, 7000).slow(4)).decay(.08).sustain(0).gain(saw.range(0, .15).slow(4)).mask("<0!36 1!4 0!24>")
).delay(.35).delaysync(3/16).delayfeedback(.45).room(.4).roomsize(5).orbit(6)

pads: stack(
  note(chords).s("supersaw").unison(4).detune("<.14!8 .2!20 .36!12 .28!16 .18!8>").spread(1).attack(.3).release(.4)
    .lpf("<420!4 500!4 600!8 750!8 900!4 1100!4 1300!4 1500 1900 2400 2800 3200!16 2400 1800 1400 1100 850 700 580 480>")
    .phaser("<.1!28 .2!12 .14!24>").phaserdepth("<0!8 .2!8 .35!12 .6!8 .5!4 .3!16 .2!8>").pan(sway(7, .12))
    .gain("<.14!4 .18!4 .2!8 .24!8 .28!4 .32!2 .36!10 .42!16 .38!2 .33!2 .26!2 .2!2>"),
  // Voices over the tune.
  note(chords).arp("[1,2,3]").add(note(12)).s("sawtooth").vowel("<o a>/4").attack(.6).release(.5).vib("4.5:.1").gain("<0!28 .06 .1!3 .13!8 .1!16 .08!4 .04!4>").mask("<0!28 1!36>")
).room(.6).roomsize(5).orbit(5)

lead: note("<[a5@3 c6@5] [g5@3 e5@5] [f5@3 d5@2 f5@3] [bb5@3 f5@5] [a5@3 f5@2 d5@3] [g5@3 e5@5] [d5@3 f5@2 bb5@3] [f5@4 e5@2 g5@2]>")
  .layer(x => x, x => x.add(note(-12)).velocity(.45))
  .s("supersaw").unison(3).detune(.2).spread(.5).attack("<.06!40 .015!16 .05!8>").decay(.3).sustain(.6).release(.25).vib("5:.08")
  .lpf("<0!28 900!2 1100!2 1400!4 1500 1700 2000 2400 3000!16 2400 1900 1500 1100 0!4>")
  .gain("<0!28 .4!2 .46!2 .52!4 .5 .48 .46 .46 .58!16 .5 .42 .32 .2 0!4>")
  .delay(.4).delaysync(3/16).delayfeedback(.4).room(.45).roomsize(5).mask("<0!28 1!32 0!4>").orbit(4)

let roots = "<f1 e1 bb1 bb1 d2 c2 bb1 c2>"
bass: stack(
  note(roots).struct("[x ~ x ~ ~ x x ~]*2").add(note("[0 0 12 0 0 0 0 12]")).s("sawtooth")
    .lpf("<0!12 220 260 300 340 390 440 490 540 580 620 650 680 520 380 280 200 0!10 320 480 850!16 650 480 340 240 0!4>")
    .lpq("<1!16 1.5!4 2.5!4 3.5!4 1!8 2 3 4 5 2!16 3!2 2!2 1!4>").lpenv("<1!16 1.6!12 1!8 1.6!4 2!16 1!8>").lpdecay(.1).decay(.16).sustain(.35).release(.06)
    .gain("<0!12 .45 .5 .55 .6 .65 .7 .75 .8!5 .7 .58 .45 .3 0!10 .35 .5 .85!16 .7 .55 .42 .3 0!4>").mask("<0!12 1!16 0!10 1!22 0!4>"),
  // One long note under the tune, where the drums used to be.
  note(roots).s("triangle").attack(.1).release(.4).lpf(400).gain("<0!26 .2 .32 .42!8 .36 .28 0!18 .12 .2 .28 .28 .24 .18 .1 0>").mask("<0!26 1!12 0!18 1!7 0>")
).orbit(3)

// The beat fades up through a wall, and leaves the same way. Everything ducks around it, deepest under the open sky.
kick: s("<~!8 bd:3*4!20 ~!8 bd:3*4!3 [bd:3 bd:3 bd:3 ~] bd:3*4!20 [bd:3 ~ ~ ~]!3 ~>").bank("RolandTR909")
  .lpf("<9000!8 180 210 250 300 380 480 650 900 1400 2400 4500 9000!5 4000 1500 600 260 9000!8 240 420 800 1500 9000!16 4500 1800 700 320 220!4>")
  .gain("<0!8 .25 .3 .35 .4 .46 .52 .58 .64 .7 .74 .78 .82!5 .7 .55 .42 .3 0!8 .34 .44 .54 .62 1!16 .85 .68 .5 .38 .28 .22 .16 0>")
  .pump("3:4:5:6", "<0!8 .15 .2 .25 .3 .36 .42 .48 .54 .6!8 .5 .4 .3 .2 0!8 .3 .4 .5 .6 .78!16 .65 .5 .4 .3 .2 .15 .1 0>").duckattack(.22).orbit(1)
hats: stack(
  s("hh*16").pan(sway(2, .18)).gain("[.12 .3 .42 .22]*4").velocity("<0!12 .2 .28 .36 .44 .52 .6 .68 .76 .84 .9 1 1 .75 .5 .3 .14 0!7 .08 .14 .2 .28 .36 1!16 .8 .6 .42 .28 .16 .08 0!2>").mask("<0!12 1!16 0!7 1!27 0!2>"),
  s("[~ oh:1]*4").gain(.4).velocity("<0!18 .25 .4 .55 .7 .85 1 .8 .5 .25 0!13 1!16 .7 .45 .2 0!5>").clip(.5).mask("<0!18 1!9 0!13 1!19 0!5>"),
  s("~ cp ~ cp").gain(.45).velocity("<0!16 .3 .45 .6 .75 1!4 .75 .5 .25 0!13 1!16 .7 .45 .2 0!5>").room(.35).mask("<0!16 1!11 0!13 1!19 0!5>"),
  s("~ ~ [~ rim] ~").gain(.25).pan("<.2 .8>").room(.5).mask("<0!24 1!12 0!28>"),
  s("sd*16").gain(saw.range(.02, .32).slow(4)).lpf(5000).mask("<0!36 1!4 0!24>"),
  s("cr").struct("<x ~!7>").gain(.28).mask("<0!40 1!16 0!8>")
).bank("RolandTR909").orbit(2)
