// Shallow water / ambient / 66 bpm
// Sunlight on a sandy floor. Bars 1 to 8: the light. 9 to 16: a horn sings. 17 to 24: the water opens. 25 to 32: the song again, and the tide goes out.
// Everything rolls in threes, and the bass walks down one step at a time.
setcpm(66/4)
faders({ kick: 1.5, drums: 2.2, bass: .85, lead: 1.3, pads: .8, fx: 1.6 })
evolve({ form: 32, harmony: 0, key: 0, notes: 0, thin: .3, lead: .5 })

let chords = `<[eb3,bb3,eb4,g4,bb4] [d3,bb3,d4,f4,bb4] [c3,g3,eb4,g4,bb4] [ab2,eb3,c4,eb4,g4]
  [g3,bb3,eb4,g4,bb4] [ab3,c4,eb4,ab4,c5] [f3,c4,eb4,ab4,c5] [[bb2,f3,bb3,eb4,f4] [bb2,f3,bb3,d4,f4]]
  [eb3,bb3,eb4,g4,bb4] [d3,bb3,d4,f4,bb4] [c3,g3,eb4,g4,bb4] [ab2,eb3,c4,eb4,g4]
  [g3,bb3,eb4,g4,bb4] [ab3,c4,eb4,ab4,c5] [f3,c4,eb4,ab4,c5] [[bb2,f3,bb3,eb4,f4] [bb2,f3,bb3,d4,f4]]
  [ab3,c4,eb4,ab4,c5] [bb3,d4,f4,bb4,d5] [g3,bb3,d4,g4,bb4] [c3,g3,eb4,g4,c5]
  [ab3,c4,eb4,ab4,c5] [f3,c4,f4,ab4,c5] [bb2,f3,bb3,eb4,f4] [bb2,f3,bb3,d4,f4]
  [eb3,bb3,eb4,g4,bb4] [d3,bb3,d4,f4,bb4] [c3,g3,eb4,g4,bb4] [ab2,eb3,c4,eb4,g4]
  [g3,bb3,eb4,g4,bb4] [ab3,c4,eb4,ab4,c5] [f3,c4,eb4,ab4,c5] [[bb2,f3,bb3,eb4,f4] [bb2,f3,bb3,d4,f4]]>`

// The light: soft plucks that climb and fall, twelve to a bar, brighter as the clouds pass.
fx: stack(
  note(chords).arp("[0 1 2 3 4 3 2 3 4 3 2 1]").add(note(12)).s("triangle").attack(.004).decay(.3).sustain(.05).release(.12)
    .lpf(perlin.range(1300, 2800).slow(4)).gain("[.6 .4 .46 .54 .42 .46]*2").pan(sine.slow(2).range(.25, .75)),
  note(chords).arp("[~ 4 ~ ~ 3 ~ ~ 2 ~ ~ 3 ~]").add(note(12)).s("sawtooth").attack(.01).decay(.25).sustain(0).release(.1)
    .lpf(1500).gain(.24).velocity("<0!8 .4!2 .7!2 1!16 .7!2 .4!2>").pan(.3),
  // Water on sand, in and out.
  s("pink").attack(1.6).release(1.8).lpf(perlin.range(500, 1500).slow(3)).gain("<.09 .05>").pan("<.35 .65>")
).delay(.3).delaysync(1/4).delayfeedback(.4).room(.5).roomsize(5).roomlp(4000).orbit(6)

// The horn: a slow synth brass that opens as each note blooms.
lead: note(`<~!8
  [bb4@6 eb5@3 g5@3] [f5@9 d5@3] [eb5@6 g5@3 bb5@3] [g5@6 eb5@3 c5@3] [eb5@6 g5@3 bb5@3] [c6@6 ab5@3 eb5@3] [ab5@6 f5@3 c5@3] [eb5@6 d5@3 f5@3]
  [c6@9 ab5@3] [d6@6 bb5@3 f5@3] [bb5@6 d6@3 g5@3] [c6@6 g5@3 eb5@3] [ab5@6 c6@3 eb6@3] [c6@6 ab5@3 f5@3] [f5@6 eb5@3 bb4@3] [d5@9 f5@3]
  [bb4@6 eb5@3 g5@3] [f5@9 d5@3] [eb5@6 g5@3 bb5@3] [g5@6 eb5@3 c5@3] [eb5@6 g5@3 bb5@3] [c6@6 ab5@3 eb5@3] [ab5@6 f5@3 c5@3] [eb5@6 d5@6]>`)
  .s("supersaw").unison(3).detune(.18).spread(.4).attack(.12).decay(.5).sustain(.7).release(.35).vib("4.5:.1")
  .lpf("<700!8 900!4 1100!4 1500!4 1800!4 1400!4 1000!2 800!2>").lpattack(.35).lpenv(1).lpdecay(.6).lpsustain(.5)
  .gain("<0!8 .4!2 .48!2 .55!4 .62!8 .56!4 .46!2 .36!2>").delay(.25).delaysync(1/4).delayfeedback(.3).room(.5).roomsize(5).roomlp(3500).orbit(4)

pads: stack(
  note(chords).s("supersaw").unison(5).detune(.18).spread(.8).attack(1).release(1.4)
    .lpf("<450!4 600!4 800!4 1000!4 1500!8 1100!4 750!2 550!2>").gain("<.2!4 .28!4 .36!8 .44!8 .38!4 .3!2 .22!2>"),
  // Voices, an octave up, when the water opens.
  note(chords).add(note(12)).s("triangle").attack(1.2).release(1.4).vib("4:.08").gain(.1).mask("<0!16 1!12 0!4>")
).room(.6).roomsize(7).orbit(5)

bass: note(`<eb2 d2 c2 ab1 g1 ab1 f1 bb1 eb2 d2 c2 ab1 g1 ab1 f1 bb1
  ab1 bb1 g1 c2 ab1 f1 bb1 bb1 eb2 d2 c2 ab1 g1 ab1 f1 bb1>`)
  .struct("<x!16 [x@9 x@3]!12 x!4>").s("triangle").attack(.08).release(.5).lpf(420).gain("<0!4 .4!4 .6!20 .45!4>").mask("<0!4 1!28>").orbit(3)

// A slow drum under the surface, and a shaker like small waves.
kick: s("<[bd ~ ~ ~] [bd ~ ~ [~ ~ bd]]>").bank("LinnDrum").lpf(500).gain("<0!12 .3!2 .42!2 .6!8 .5!4 0!4>").mask("<0!12 1!16 0!4>").orbit(1)
hats: stack(
  s("hh*12").gain("[.3 .1 .18]*4").velocity("<0!12 .3!2 .5!2 .9!8 .6!2 .3!2 0!4>").mask("<0!12 1!16 0!4>"),
  s("~ ~ rim ~").gain(.22).room(.5).mask("<0!16 1!8 0!8>")
).bank("LinnDrum").lpf(6000).room(.3).orbit(2)
