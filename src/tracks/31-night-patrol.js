// Night patrol / dark synthwave / 104 bpm
// Something large is moving through the city. Strings circle, a bass marches, and the brass gives the order.
// The palette is a police chase on videotape: hollow pulse waves, radio chatter, and a drum room with the door shut.
// 1 to 8: strings in the distance. 9 to 16: the engine fades up. 17 to 32: the march. 33 to 40: it passes overhead. 41 to 56: the whole fleet. 57 to 64: tail lights.
setcpm(104/4)
faders({ kick: .8, drums: 1.8, bass: 1.05, lead: 2, pads: 1.3, fx: 2.7 })
evolve({ harmony: 0, notes: 0, thin: .2, lead: .4 })

// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)

// C minor: Cm, Cm over B flat, A flat, Fm, then Cm, E flat, D flat, and the G that turns it around.
let chords = "<[g3,c4,eb4,g4] [g3,bb3,eb4,g4] [ab3,c4,eb4,ab4] [ab3,c4,f4,ab4] [g3,c4,eb4,g4] [g3,bb3,eb4,g4] [ab3,db4,f4,ab4] [g3,b3,d4,g4]>"
let roots = "<c2 bb1 ab1 f1 c2 eb2 db2 g1>"

pads: stack(
  // The strings that circle, from the first bar to the last.
  note(chords).arp("<[0 1 2 1 3 1 2 1]*2!4 [0 2 1 2 3 2 1 2]*2!4>").s("pulse").pw(sine.range(.12, .46).slow(7)).worn(slider(.18, 0, 1)).jux(x => x.add(note(.07)).late(1/96)).attack(.012).decay(.12).sustain(.22).release(.07)
    .lpf("<600!2 750!2 950!2 1200!2 1400!4 1700!4 2000!8 2400!8 1500!4 2200!4 3200!8 4000!8 2200!2 1500!2 1000!2 650!2>".mul(sine.slow(5).range(.8, 1.25))).lpq("<1!16 1.6!16 2.4!8 1.6!16 1!8>")
    .gain("[.5 .3 .36 .3 .44 .3 .36 .32]*2").velocity("<.6!4 .75!4 .85!8 .8!16 1!8 .85!16 .75!4 .55!4>").pan(sway(4, "<.1!16 .2!16 .4!8 .25!16 .1!8>")),
  // Long chords, wide and dark.
  note(chords).s("supersaw").unison(3).detune(.24).spread(1).attack(.3).release(.45).hpf(180)
    .lpf("<350!4 450!4 600!4 800!4 1000!8 1300!8 900!4 1400!4 1700!8 2200!8 1100!4 550!4>").phaser(.1).phaserdepth("<0!16 .3!16 .5!8 .3!16 .2!8>")
    .gain("<.22!4 .26!4 .3!8 .32!16 .42!8 .36!16 .3!4 .22!4>")
).room(.6).roomsize(6).orbit(5)

bass: stack(
  // Under the engine: one long note that opens.
  note(roots).s("sawtooth").attack(.2).release(.3).lpf("<120!4 150!4 200!4 260!4 0!16 200!4 300!4 0!16 260!4 150!4>").gain("<.16!4 .24!4 .4!8 0!16 .42!8 0!16 .4!4 .22!4>").mask("<1!16 0!16 1!8 0!16 1!8>"),
  // The march.
  note(roots).struct("x*16").add(note("[0 0 12 0 0 12 0 0 0 0 12 0 0 12 0 12]")).s("supersaw").unison(2).detune(.1).ftype("ladder")
    .lpf("<0!8 200!2 260!2 340!2 450!2 600!4 750!4 900!4 1100!4 0!4 300!2 500!2 1000!4 1300!4 1600!4 1900!4 900!2 600!2 350!2 200!2>").lpenv("<1.2!16 2!16 1.4!8 2.4!16 1.2!8>").lpdecay(.1).lpq("<2!16 3.5!16 3!8 5!16 2!8>")
    .distort("<.6!16 1.1!16 .8!8 1.4!16 .6!8>:.5").decay(.12).sustain(.3).release(.04).gain("[.62 .44 .52 .44]*4").velocity("<0!8 .4!2 .55!2 .7!2 .85!2 1!16 0!4 .5!2 .75!2 1!16 .8!2 .6!2 .4!2 .2!2>").mask("<0!8 1!24 0!4 1!28>")
).orbit(3)

lead: stack(
  // The order: slow brass in octaves, that opens as each note is held.
  note(`<[c5@3 eb5] [bb4@2 g4@2] [c5@3 eb5] [f5@2 ab5 f5] [g5@3 eb5] [bb5@2 g5@2] [ab5 f5@2 db5] [d5@2 b4 d5]>`).add(note("0,-12"))
    .s("supersaw").unison(3).detune("<.12!32 .16!8 .2!24>").spread(.6).attack(.05).decay(.4).sustain(.7).release(.25)
    .lpf("<0!16 700!4 900!4 1200!4 1500!4 0!8 1500!4 1900!4 2300!8 0!8>").lpattack(.18).lpenv(1.3).lpdecay(.5).lpsustain(.5).gain("<0!16 .34!2 .42!2 .48!12 0!8 .5!8 .56!8 0!8>").mask("<0!16 1!16 0!8 1!16 0!8>"),
  // A thin, lonely version, while the lights pass overhead and after they are gone.
  note(`<[c5@3 eb5] [bb4@2 g4@2] [c5@3 eb5] [f5@2 ab5 f5] [g5@3 eb5] [bb5@2 g5@2] [ab5 f5@2 db5] [d5@2 b4 d5]>`)
    .s("pulse").pw(sine.range(.25, .5).slow(3)).attack(.08).decay(.4).sustain(.6).release(.4).vib("5:.12").lpf("<0!32 1000!4 1500!4 0!16 1300!4 800!4>").gain("<0!32 .34!4 .42!4 0!16 .34!4 .2!4>").mask("<0!32 1!8 0!16 1!8>"),
  // The fleet: a second line that climbs over the first.
  note("<[g5@4] [g5@2 bb5@2] [ab5@4] [c6@2 ab5@2] [g5@4] [bb5@2 eb6@2] [f6@2 db6@2] [d6@2 b5@2]>").s("supersaw").unison(3).detune(.22).spread(.9).attack(.15).release(.4).lpf("<0!48 2600!8 0!8>").gain("<0!48 .26!2 .32!6 0!8>").mask("<0!48 1!8 0!8>")
).delay(.3).delaysync(3/8).delayfeedback(.45).room(.55).roomsize(5).orbit(4)

fx: stack(
  // Searchlights: an arpeggio that sweeps from wall to wall.
  note(chords).arp("<[3 2 1 0]*4!4 [0 2 1 3]*4!4>").add(note(12)).s("sawtooth").crush("<16!16 8!16 5!8 10!16 6!8>").decay(.09).sustain(.04).release(.05)
    .lpf("<0!16 700!4 1000!4 1400!4 1900!4 1200!4 2000!4 2400!8 3400!8 1400!4 700!4>".mul(sine.slow(2).range(.6, 1.5))).lpq("<1!16 3!16 5!8 4!16 2!8>").gain("[.4 .22 .3 .22]*4").velocity("<0!16 .45!4 .65!4 .8!8 1!8 .9!16 .6!4 .3!4>")
    .pan(sway(1, "<.1!16 .3!16 .45!24 .25!8>")).mask("<0!16 1!48>"),
  // Radio chatter: broken words on a bad channel. Someone answers from the other side.
  note(chords).arp("<[~ 2 [3 3] ~ ~ 1 ~ ~] ~ [~ ~ ~ [2 2 2] ~ 3 1 ~] ~>").add(note(12)).s("square").vowel("<i e a e>").crush("<4 5 3 4>").decay(.07).sustain(.1).release(.02).hpf(900).lpf(3600)
    .gain("<.12!16 .2!16 .34!8 .2!16 .3!8>").pan("<.06 .5 .94 .5>").room(.2),
  // Sirens, very far away. They rise and fall behind the buildings.
  note("<g4 ~ ~ ~ eb4 ~ ~ ~>").s("triangle").penv("<5 -4>").pattack(1.6).attack(.7).decay(1).sustain(.4).release(1.4).tremolo(5).tremolodepth(.4).lpf(1100).gain("<.16!16 .08!16 .24!8 .08!16 .2!8>").pan(sway(6, .45)),
  // Machinery: a low growl at the start of each phrase, that rises out of nothing.
  note("<c2 ~!3>").s("sawtooth").attack(.8).release(1.2).distort("2:.35").lpf(sine.rangex(160, 700).slow(4)).lpq(5).gain("<.1!8 .16!8 .2!16 .24!8 .22!16 .16!8>"),
  s("white*16").hpf(saw.rangex(600, 7000).slow(4)).decay(.08).sustain(0).gain(saw.range(0, .16).slow(4)).mask("<0!12 1!4 0!20 1!4 0!24>")
).delay(.3).delaysync(3/16).delayfeedback(.45).room(.4).roomsize(4).orbit(6)

kick: s("bd:1*4").bank("RolandTR909").lpf("<140!8 140!2 220!2 380!2 700!2 6000!16 700 350 200 140 180 300 600 1400 9000!16 3000!2 900!2 300!2 150!2>")
  .gain("<0!8 .25!2 .38!2 .52!2 .68!2 1!16 .7 .5 .32 .2 .28 .42 .58 .75 1!16 .8!2 .6!2 .4!2 .22!2>").mask("<0!8 1!56>")
  .pump("3:4:5:6", "<0!8 .2!4 .4!4 .55!16 .3!4 .4!4 .62!16 .4!4 .2!4>").duckattack(.2).orbit(1)

hats: stack(
  // The big snare, with a gate on its reverb. It starts far away.
  s("~ [sd:2,cp] ~ [sd:2,cp]").bank("LinnDrum").lpf("<500!12 900!2 2200!2 9000!16 1500!2 700!2 900!2 3000!2 9000!16 3000!4 900!4>").gain("<0!10 .2!2 .32!2 .46!2 .62!16 .3!2 .14!2 .24!2 .45!2 .66!16 .45!2 .32!2 .2!2 .1!2>").mask("<0!10 1!54>").room(.35),
  // The hats, played by a hand and not a clock: a firm stroke, a light answer, and a short burst before the turn.
  // They start as a dark tick, and open up as the march goes on.
  s("<[hh:0 hh:1 hh:2 hh:1]*4!3 [[hh:0 hh:1 hh:2 hh:1]*3 [hh:0 hh:1 [hh:2 hh:1 hh:2] hh:1]]>").bank("RolandTR909").swingBy(.12, 8)
    .hpf(5200).lpf("<6500!10 7500!2 9000!4 11000!8 13000!8 7000!4 9000!4 14000!16 9000!4 6500!4>".mul(perlin.range(.85, 1.15).slow(2)))
    .decay("<[.05 .018 .034 .022]*4 [.034 .018 .06 .022]*4>").sustain(0).gain("<[.4 .1 .24 .13]*4 [.32 .1 .34 .15]*4>".mul(perlin.range(.8, 1.15).fast(4)))
    .velocity("<0!8 .2!2 .35!2 .5!2 .7!2 .9!8 1!8 .5!2 .25!2 .35!2 .7!2 1!16 .7!2 .5!2 .3!2 .12!2>").pan(perlin.range(.36, .64).fast(2)).mask("<0!8 1!56>").room(.05),
  // The open hat breathes out between the kicks. It gets longer as the fleet comes in.
  s("[~ oh]*4").bank("RolandTR909").hpf(3800).lpf("<8000!32 7000!8 11000!16 7000!8>").attack(.004).decay("<.09!24 .13!16 .19!16 .1!8>").sustain(0)
    .gain("[.2 .15 .22 .17]").velocity("<0!24 .3!2 .5!2 .7!4 0!8 1!16 .4!2 .2!2 0!4>").pan(.58).mask("<0!24 1!8 0!8 1!20 0!4>").room(.12),
  // A shaker on the other side, so the machine has some air around it.
  s("[~ sh]*8").bank("RolandTR808").swingBy(.12, 8).gain("[.14 .16]*4").velocity("<0!16 .3!4 .5!4 .7!8 .3!8 .8!16 .4!4 0!4>").pan(sway(8, .3)).mask("<0!16 1!44 0!4>").room(.1),
  // Toms that roll down into each new part.
  s("<~!7 [~ ~ [ht ht mt mt] [lt lt lt lt]]>").bank("LinnDrum").gain(.5).velocity("<0!16 1!16 .6!8 1!16 0!8>").pan("<.3 .7>").mask("<0!16 1!40 0!8>").room(.35),
  s("cr").bank("LinnDrum").struct("<x ~!7>").gain(.24).mask("<0!16 1!16 0!8 1!16 0!8>").room(.35)
).roomsize(1.6).orbit(2)
