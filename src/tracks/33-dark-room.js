// Dark room / cinematic / 100 bpm
// A white wall, two very large machines, and somebody who isn't afraid of them. The bows never stop, and nothing ever quite resolves.
// The palette is electricity, rosin, and metal: a hum in the wires, the scrape of each bow, and steel that sings when something heavy lands.
// 1 to 8: the room. 9 to 32: the bows close in, one row at a time. 33 to 40: the wall lands, and hangs there. 41 to 56: the lines cross, higher and brighter. 57 to 64: they fold up, and stop.
setcpm(100/4)
faders({ kick: 1.2, drums: 1.6, bass: 1, lead: 2, pads: 1.2, fx: 2 })
evolve({ harmony: 0, notes: 0, thin: 0, counter: 0, bridge: 0, lead: .3 })

// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)
// Every stroke has the same weight, almost. A row of players is never a machine.
const bow = perlin.fast(7).range(.82, 1.08)
const strokes = (x) => x.add(note(rand.range(-.07, .07))).s("sawtooth").attack(.008).sustain(.25).release(.05).hpf(110)

// F sharp minor, two bars to a chord: F#m, C#, F#m, D, then Bm, F#m, D, and the C# that won't let go.
let chords = "<[f#3,a3,c#4,f#4]!2 [f3,g#3,c#4,f4]!2 [f#3,a3,c#4,f#4]!2 [f#3,a3,d4,f#4]!2 [f#3,b3,d4,f#4]!2 [f#3,a3,c#4,f#4]!2 [f#3,a3,d4,f#4]!2 [f3,g#3,c#4,f4]!2>"
let roots = "<f#1!2 f1!2 f#1!2 d2!2 b1!2 a1!2 d2!2 c#2!2>"

pads: stack(
  // The low row: sixteenths that never stop.
  strokes(note(chords).arp("<[0 1 2 1 0 1 2 1 0 1 2 1 0 2 1 2] [0 1 2 1 0 1 2 1 0 2 1 2 0 2 3 2]>")).decay(.12)
    .lpf("<0!4 260!4 340!4 460!4 600!4 800!4 1100!4 1700!4 380!4 600!4 1100!8 1600!8 700!4 300!4>".mul(sine.slow(6).range(.8, 1.25))).lpenv(1.3).lpdecay(.08)
    .gain(.5).velocity("<0!4 .16!2 .24!2 .3!4 .38!4 .46!4 .55!4 .68!4 .82!2 1!2 .3!4 .42!4 .6!8 .7!8 .4!4 .16!4>".mul(bow)).pan(sway(8, .12)).mask("<0!4 1!60>"),
  // The middle row, in groups of three, so the two rows keep crossing.
  strokes(note(chords).arp("<[3 2 1 3 2 1 3 2 1 3 2 1 3 2 3 2] [1 3 2 1 3 2 1 3 2 1 3 2 1 2 3 2]>")).decay(.09)
    .lpf("<0!16 700!4 1000!4 1500!4 2300!4 0!8 1600!4 2200!4 2800!8 1200!4 0!4>".mul(sine.slow(5).range(.8, 1.3))).lpenv(1.6).lpdecay(.07)
    .gain(.4).velocity("<0!16 .3!4 .42!4 .6!4 .8!2 1!2 0!8 .5!4 .7!4 .85!8 .4!4 0!4>".mul(bow)).pan(sway(3, .3)).mask("<0!16 1!16 0!8 1!20 0!4>"),
  // The high row draws the lines on the wall.
  strokes(note(chords).arp("<[3 1 2 3 1 2 3 1 3 1 2 3 1 2 3 2] [3 2 3 1 3 2 3 1 3 2 3 1 2 3 1 3]>").add(note("<12!8 24 12 24 12 12 24 12 24>"))).decay(.07).sustain(.12)
    .lpf("<0!40 2600!4 3600!4 4800!8 2000!8>").gain(.2).velocity("<0!40 .3!2 .5!2 .7!4 .9!8 .4!4 0!4>".mul(bow)).pan(sway(1.5, .42)).mask("<0!40 1!20 0!4>"),
  // The room itself: one dark chord that swells for sixteen bars.
  note(chords).s("supersaw").unison(3).detune("<.14!24 .26!16 .18!24>").spread(1).attack(1.2).release(1).hpf(120).lpf("<240!8 300!8 420!4 600!4 900!4 1500!4 500!4 750!4 900!8 1300!8 500!4 240!4>").lpattack(1).lpenv(.8)
    .gain("<.16!8 .18!8 .2!4 .25!4 .32!4 .42!4 .3!8 .22!8 .3!8 .24!4 .16!4>")
).room(.45).roomsize(5).orbit(5)

bass: stack(
  // Basses, held under everything. They drop an octave when the wall lands.
  note(roots).add(note("<12!32 0!8 12!16 0!8>")).s("sawtooth").attack(.25).release(.35).lpf("<140!8 180!8 240!8 320!4 480!4 260!8 340!16 160!8>").gain("<.24!8 .3!8 .36!8 .44!4 .54!4 .6!8 .42!16 .3!4 .18!4>"),
  note(roots).s("sine").attack(.1).release(.5).gain("<0!16 .2!8 .32!4 .44!4 .62!8 .36!16 .24!4 .14!4>").mask("<0!16 1!48>"),
  // Brass that growls up from under the floor before the wall lands, and again near the end.
  note(roots).add(note("0,12")).s("supersaw").unison(2).detune(.2).attack(1.6).release(.3).distort("1:.5").lpf("<0!24 260!4 420!2 700!2 0!16 300!4 600!4 0!8>").gain("<0!24 .18!4 .28!2 .4!2 0!16 .16!4 .28!4 0!8>").mask("<0!24 1!8 0!16 1!8 0!8>")
).orbit(3)

// One long line, far above the bows. It leans on the note that wants to resolve, and stays there.
lead: note(`<c#5 [c#5@2 f#5@2] f5 [f5@2 g#5@2] a5 f#5 [a5@2 f#5@2] d5 [d5@2 f#5@2] b4 c#5 [c#5@2 a4@2] d5 f#5 [f5@2 g#5@2] c#5>`)
  .layer(x => x.s("sawtooth").tremolo("<5.5!40 11!16 5.5!8>").tremolodepth("<.2!32 .5!24 .3!8>").pan(.4), x => x.add(note(-12)).s("sawtooth").worn(.2).velocity(.5).pan(.62))
  .attack(.4).decay(.6).sustain(.8).release(.6).vib("4.6:.1").lpf("<0!16 700!4 1000!4 1500!4 2100!4 900!8 1800!8 2600!8 900!8>").gain("<0!16 .16!4 .22!4 .32!4 .42!4 .24!8 .3!8 .42!8 .2!4 0!4>").mask("<0!16 1!44 0!4>")
  .delay(.3).delaysync(3/8).delayfeedback(.4).room(.7).roomsize(6).orbit(4)

fx: stack(
  // The wires: a hum on the root, with a flicker in it.
  note(roots).add(note(12)).s("square").lpf("<260!16 180!16 420!8 200!16 300!8>").tremolo("<6 6 12 6 6 3 12 24>").tremolodepth(.55).attack(.1).release(.1).gain("<.16!16 .08!16 .3!8 .08!16 .2!8>").pan("<.2 .8>/4"),
  // Rosin: the scrape of the bows, close to your ear.
  s("white*16").bpf(perlin.fast(5).range(1700, 4200)).bpq(2).attack(.004).decay(.045).sustain(0).gain(.2).velocity("<0!8 .12!8 .3!8 .7!8 0!8 .35!8 .8!8 .3!4 .1!4>".mul(bow)).pan(perlin.fast(3).range(.2, .8)),
  // Steel: struck once when the wall lands, tuned to the chord, and left to sing.
  s("pink").struct("<x ~!7>").attack(.002).decay(.09).sustain(0).bpf("<740 1109>/8").bpq(40).gain("<.8!16 1.4!16 3!8 1.6!24>").pan("<.2 .8>/8").room(.9),
  // The motors: a joint turns, slows, and stops.
  note(roots).add(note(24)).struct("<[x ~ ~ ~] ~ [~ ~ x ~] ~>").s("sawtooth").penv("<-7 5 -12 7>").pattack("<.5 .35 .7 .4>").attack(.08).decay(.7).sustain(0).bpf("<500 800 650 1000>").bpq(2).gain("<.4!16 .28!16 .5!8 .24!16 .4!8>").pan("<.1 .9 .25 .75>"),
  // Air pulled in, and cut off, as the wall comes near.
  s("pink*16").hpf(saw.rangex(300, 4000).slow(4)).decay(.12).sustain(0).gain(saw.range(0, .35).slow(4)).pan(sway(4, .4)).mask("<0!12 1!4 0!12 1!4 0!6 1!2 0!24>"),
  s("pink").attack(1.6).release(1.4).lpf(perlin.range(200, 800).slow(3)).gain("<.1 .06>").pan("<.3 .7>")
).delay(.35).delaysync(3/16).delayfeedback(.45).room(.6).roomsize(5).orbit(6)

// There is no beat. There is only weight: one enormous hit when something lands, and a slow heart under the rest.
kick: stack(
  s("bd").bank("RolandTR808").struct("<x ~!7 x ~!7 x ~!7 x ~!3 x ~ x ~ x ~!3 x ~!3 x ~!7 x ~!3 x ~ x ~ x ~!7>").decay(1.4).distort("<0!32 .8!8 .4!24>:.6").gain("<.3!8 .4!8 .5!8 .6!8 1!8 .7!16 .5!8>"),
  s("<[bd ~ ~ ~ ~ ~ ~ ~] [bd ~ ~ ~ ~ ~ bd ~]>").bank("RolandTR808").lpf("<0!16 90!4 120!4 160!4 240!4 0!8 200!4 320!4 600!8 160!8>").gain("<0!16 .3!4 .4!4 .5!4 .62!4 0!8 .5!4 .6!4 .7!8 .3!4 0!4>").mask("<0!16 1!16 0!8 1!20 0!4>")
).pump("3:5:6", "<.1!16 .2!16 .5!8 .25!24>").duckattack(.4).orbit(1)

hats: stack(
  // Relays: a dry tick for every stroke of the bow. You notice when it stops.
  s("rim*16").bank("RolandTR808").speed("[1.6 1.3 1.45 1.3]*4").hpf(1800).decay(.03).sustain(0).gain(.16).velocity("<.12!4 .18!4 .25!8 .35!8 .5!4 .7!4 0!8 .45!4 .6!4 .8!8 .4!4 .15!4>".mul(bow)).pan(perlin.fast(6).range(.15, .85)).mask("<1!32 0!8 1!24>"),
  s("hh*16").bank("RolandTR909").hpf(6500).decay(.02).sustain(0).crush("<6 8 5 8>").gain(.13).velocity("<0!40 .4!4 .6!4 1!8 .4!4 0!4>".mul(bow)).pan(sway(1, .3)).mask("<0!40 1!20 0!4>"),
  // Low skins that roll into the landing.
  s("<~!3 [~ ~ ~ lt ~ lt lt lt]>").bank("RolandTR909").speed(.65).lpf("<0!16 300!8 700!8 0!8 500!8 900!8 0!8>").gain("<0!16 .3!8 .5!8 0!8 .4!8 .55!8 0!8>").mask("<0!16 1!16 0!8 1!16 0!8>").room(.6),
  // The landing.
  s("<~!32 cr ~!7 ~!8 cr ~!7 ~!8>").bank("RolandTR909").speed(.55).hpf(200).lpf(5000).gain(.3).room(.8)
).room(.25).roomsize(4).orbit(2)
