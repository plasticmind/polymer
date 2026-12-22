// Shallow water / ambient / 66 bpm
// Sunlight on a sandy floor. Bars 1 to 8: the light. 9 to 16: a horn sings. 17 to 24: the water opens. 25 to 32: the song again, and the tide goes out.
// Everything rolls in threes, the bass walks down one step at a time, and the whole wash breathes with a slow drum.
setcpm(66/4)
faders({ kick: 1.6, drums: 2.2, bass: .8, lead: 1.25, pads: .75, fx: 1.9 })
evolve({ harmony: 0, notes: 0, thin: .3, lead: .5 })

let chords = `<[eb3,bb3,eb4,g4,bb4] [d3,bb3,d4,f4,bb4] [c3,g3,eb4,g4,bb4] [ab2,eb3,c4,eb4,g4]
  [g3,bb3,eb4,g4,bb4] [ab3,c4,eb4,ab4,c5] [f3,c4,eb4,ab4,c5] [[bb2,f3,bb3,eb4,f4] [bb2,f3,bb3,d4,f4]]
  [eb3,bb3,eb4,g4,bb4] [d3,bb3,d4,f4,bb4] [c3,g3,eb4,g4,bb4] [ab2,eb3,c4,eb4,g4]
  [g3,bb3,eb4,g4,bb4] [ab3,c4,eb4,ab4,c5] [f3,c4,eb4,ab4,c5] [[bb2,f3,bb3,eb4,f4] [bb2,f3,bb3,d4,f4]]
  [ab3,c4,eb4,ab4,c5] [bb3,d4,f4,bb4,d5] [g3,bb3,d4,g4,bb4] [c3,g3,eb4,g4,c5]
  [ab3,c4,eb4,ab4,c5] [f3,c4,f4,ab4,c5] [bb2,f3,bb3,eb4,f4] [bb2,f3,bb3,d4,f4]
  [eb3,bb3,eb4,g4,bb4] [d3,bb3,d4,f4,bb4] [c3,g3,eb4,g4,bb4] [ab2,eb3,c4,eb4,g4]
  [g3,bb3,eb4,g4,bb4] [ab3,c4,eb4,ab4,c5] [f3,c4,eb4,ab4,c5] [[bb2,f3,bb3,eb4,f4] [bb2,f3,bb3,d4,f4]]>`

// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)

// The pads carry this one. Every chord blooms: its notes roll in from low to high, each from its own place in the room,
// and the filter opens after them, the way a big analog synth answers a slow hand.
const voice = (i, late, pan) => note(chords).arp(i).late(late).pan(pan)
pads: stack(
  // The glow: four players, never quite in tune with each other.
  stack(voice("1", 0, .3), voice("2", .035, .78), voice("3", .07, .14), voice("4", .105, .9))
    .add(note(perlin.fast(3).range(-.05, .05))).s("supersaw").unison(2).detune("<.14!8 .18!8 .24!8 .18!8>").spread(.35)
    .attack(.75).decay(1.2).sustain(.8).release(1.5).hpf(210).vib(".35:.07")
    .lpf("<420!4 520!4 650!4 800!4 1100!8 850!4 620!2 480!2>").lpattack(1.3).lpenv("<1.1!4 1.3!4 1.6!8 1.9!8 1.5!4 1.2!4>").lpdecay(1.6).lpsustain(.45).lpq("<1!8 1.6!8 2.4!8 1.4!8>")
    .gain("<.24!4 .32!4 .44!8 .56!8 .46!4 .36!2 .28!2>"),
  // Strings behind them, from wall to wall. They swell late in each chord, and hand over to the next.
  note(chords).arp("[2,3,4]").s("supersaw").unison(4).detune("<.2!8 .28!8 .38!8 .28!8>").spread(1).attack(1.9).release(1.7).hpf(260)
    .lpf(perlin.range(2200, 4800).slow(5)).gain("<.14!4 .22!4 .3!8 .42!8 .34!4 .26!2 .18!2>"),
  // One voice moves inside the chord while the others hold.
  note(chords).arp("<[2 3@2] [3@2 2] [4 3@2] [3 2@2]>").add(note(12)).s("sawtooth").attack(.45).release(1.1).vib("4.4:.1").lpf("<900!8 1300!8 2100!8 1200!8>").lpattack(.6).lpenv(.8)
    .gain("<0!4 .1!4 .15!8 .22!8 .16!4 .1!4>").pan(sway(5, "<.1!8 .2!8 .36!8 .2!8>")).mask("<0!4 1!28>"),
  // A choir that moves from "oo" to "ah" as the water opens.
  note(chords).arp("[3,4]").add(note("<12!16 0!8 12!8>")).s("sawtooth").bpf("<500!8 700!8 1000!8 650!8>").bpq(1.2).attack(1.4).release(1.3).vib("4.2:.12")
    .gain("<0!4 .1!4 .16!8 .24!8 .16!4 .1!4>").pan(sway(7, "<.05!8 .12!8 .25!8 .12!8>")).mask("<0!4 1!28>")
).room("<.7!8 .8!8 .95!8 .8!8>").roomsize(6).roomlp(5500).orbit(5)

// The light: soft plucks, twelve to a bar, in a new shape every eight bars. Each one has a twin, out of tune and on the other side,
// that strays further as the water opens.
fx: stack(
  note(chords).arp(`<[0 1 2 3 4 3 2 3 4 3 2 1]!8 [0 2 1 3 2 4 3 2 4 3 1 2]!8 [4 3 2 4 3 1 3 2 0 2 3 4]!8 [0 1 2 3 4 3 2 3 4 3 2 1]!8>`).add(note(12)).s("triangle").attack(.006).decay(.4).sustain(.08).release(.25)
    .lpf(perlin.range(1800, 3600).slow(4)).gain("[.6 .4 .46 .54 .42 .46]*2").pan(sway(2, "<.08!8 .2!8 .4!8 .2!8>"))
    .superimpose(x => x.add(note("<.05!8 .08!8 .13!8 .08!8>")).late(.012).pan(sway(2, "<-.08!8 -.2!8 -.4!8 -.2!8>")).velocity(.7)),
  note(chords).arp("[~ 4 ~ ~ 3 ~ ~ 2 ~ ~ 3 ~]").add(note(12)).s("supersaw").unison(2).detune(.2).attack(.02).decay(.35).sustain(0).release(.2)
    .lpf(sine.slow(3).range(700, 2800)).lpq("<1!8 2.5!8 4.5!8 2.5!4 1!4>").gain(.22).velocity("<0!4 .4!4 .8!8 1!12 .6!4>").spread(1),
  // Water on sand, in and out.
  s("pink").attack(1.6).release(1.8).lpf(perlin.range(500, 1800).slow(3)).gain("<.1 .06>").pan("<.3 .7>")
).delay(.45).delaysync(1/4).delayfeedback("<.35!8 .45!8 .55!8 .45!8>").room(.7).roomsize(3).roomlp(4500).orbit(6)

lead: stack(
  // The horn: a slow synth brass that opens as each note blooms, with a softer one an octave below.
  note(`<~!8
  [bb4@6 eb5@3 g5@3] [f5@9 d5@3] [eb5@6 g5@3 bb5@3] [g5@6 eb5@3 c5@3] [eb5@6 g5@3 bb5@3] [c6@6 ab5@3 eb5@3] [ab5@6 f5@3 c5@3] [eb5@6 d5@3 f5@3]
  [c6@9 ab5@3] [d6@6 bb5@3 f5@3] [bb5@6 d6@3 g5@3] [c6@6 g5@3 eb5@3] [ab5@6 c6@3 eb6@3] [c6@6 ab5@3 f5@3] [f5@6 eb5@3 bb4@3] [d5@9 f5@3]
  [bb4@6 eb5@3 g5@3] [f5@9 d5@3] [eb5@6 g5@3 bb5@3] [g5@6 eb5@3 c5@3] [eb5@6 g5@3 bb5@3] [c6@6 ab5@3 eb5@3] [ab5@6 f5@3 c5@3] [eb5@6 d5@6]>`).layer(
    x => x.s("supersaw").unison(3).detune("<.12!16 .24!8 .18!8>").spread(.6).gain("<0!8 .4!2 .48!2 .55!4 .62!8 .56!4 .46!2 .36!2>"),
    x => x.add(note(-12)).s("sawtooth").gain("<0!8 .14!4 .2!4 .28!8 .22!4 .14!4>")
  ).attack(.14).decay(.5).sustain(.75).release(.6).vib("4.5:.1")
    .lpf("<700!8 1000!4 1300!4 1900!4 2300!4 1700!4 1200!2 900!2>").lpattack(.35).lpenv(1).lpdecay(.6).lpsustain(.5),
  // A second horn answers in long notes when the water opens, and stays for the last song.
  note(`<~!16 [c5@6 eb5@6] [f5@6 d5@6] [d5@6 bb4@6] [eb5@6 c5@6] [c5@6 ab4@6] [ab4@6 c5@6] [bb4@6 f5@6] [bb4@6 f4@6]
    [g4@6 bb4@6] [d5@6 bb4@6] [g4@6 eb5@6] [eb5@6 g4@6] [bb4@6 eb5@6] [ab4@6 c5@6] [c5@6 ab4@6] [bb4@12]>`)
    .s("supersaw").unison(2).detune(.25).spread(.9).attack(.5).release(.9).lpf("<0!16 1500!8 1200!4 800!4>").gain("<0!16 .26!8 .2!4 .13!4>").mask("<0!16 1!16>")
).delay(.3).delaysync(1/4).delayfeedback(.4).room(.75).roomsize(4).roomlp(4000).orbit(4)

let low = note(`<eb2 d2 c2 ab1 g1 ab1 f1 bb1 eb2 d2 c2 ab1 g1 ab1 f1 bb1
  ab1 bb1 g1 c2 ab1 f1 bb1 bb1 eb2 d2 c2 ab1 g1 ab1 f1 bb1>`)
bass: stack(
  low.struct("<x!16 [x@9 x@3]!12 x!4>").s("sine").attack(.1).release(.7).gain("<0!4 .4!4 .55!20 .42!4>"),
  // Warmth, where small speakers can hear it.
  low.add(note("[0,12]")).s("sawtooth").attack(.4).release(.8).lpf("<260!8 340!8 480!8 340!4 260!4>").gain("<0!4 .2!4 .28!20 .18!4>")
).mask("<0!4 1!28>").orbit(3)

// A slow drum under the surface. Everything ducks around it, so the chords swell back like small waves.
kick: s("<[bd ~ ~ ~] [bd ~ ~ [~ ~ bd]]>").bank("LinnDrum").lpf(260).attack(.01).gain("<0!8 .2!2 .3!2 .42!4 .55!8 .45!4 .3!2 .18!2>").mask("<0!8 1!24>")
  .pump("3:4:5:6", "<0!8 .2!4 .32!4 .45!8 .35!4 .2!4>").duckattack(.9).orbit(1)
hats: stack(
  s("hh*12").gain("[.3 .1 .18]*4").velocity("<0!12 .25!2 .4!2 .65!8 .4!2 .2!2 0!4>").pan(sway(2, .3)).mask("<0!12 1!16 0!4>"),
  s("~ ~ rim ~").gain(.16).mask("<0!16 1!8 0!8>")
).bank("LinnDrum").lpf(5000).room(.4).roomsize(3).orbit(2)
