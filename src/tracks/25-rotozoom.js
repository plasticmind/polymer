// Rotozoom / demoscene breakbeat / 110 bpm
// A demo from 1993, rebuilt for a very large screen: layered drums, a bass that growls and ducks, and strings under neon.
// Bars 1 to 8: strings, and a stab far away. 9 to 16: the break fades up through a filter. 17 to 24: the groove. 25 to 40: the tune. 41 to 48: it all falls back.
setcpm(110/4)
faders({ kick: 1, drums: 2, bass: 2.2, lead: 1.9, pads: 1.1, fx: 1.7 })
evolve({ harmony: 0, notes: .4 })

// Pan from side to side: a slow swing, as wide as you say, from 0 to .5.
const sway = (bars, width) => sine.range(-1, 1).slow(bars).mul(width).add(.5)

// E minor: Em, Em, C, D, then Em, G, Am, and the B that turns it around.
let chords = `<[g3,b3,e4,g4]!2 [g3,c4,e4,g4] [f#3,a3,d4,f#4]
  [g3,b3,e4,g4] [g3,b3,d4,g4] [a3,c4,e4,a4] [f#3,b3,d#4,f#4]>`

pads: stack(
  // Strings that hold the chord, and open up a little every two bars.
  note(chords).add(note("<0!3 12>/4")).s("supersaw").unison(4).detune("<.14!16 .22!24 .16!8>").spread(1).attack(.25).release(.6)
    .lpf("<500!2 700!2 950!2 1250!2 1500!4 1900!4 2600!8 3200!16 1700!4 900!4>").phaser(.12).phaserdepth("<0!8 .3!32 .2!8>").gain(.42),
  // Short bows, sixteenths on two strings, that dig in on the accents.
  note(chords).arp("[2,3]").struct("x*16").s("sawtooth").attack(.012).decay(.09).sustain(.1).release(.05).hpf(300)
    .lpf("<0!12 900 1100 1400 1700 2200!8 2900!16 1600!4 0!4>").gain("[.5 .2 .24 .42 .2 .24 .46 .2]*2").velocity("<0!12 .2 .3 .4 .5 .6!8 .7!16 .5 .4 .28 .15 0!4>")
    .pan(sway(4, .25)).mask("<0!12 1!32 0!4>")
).room(.55).roomsize(5).orbit(5)

fx: stack(
  // The stab. It starts muffled and far away, and comes closer. The filter snaps shut on every hit.
  note(chords).struct("<[x ~ ~ x ~ ~ x ~] [x ~ ~ x ~ x ~ ~]>").s("supersaw").unison(3).detune(.2).spread("<.4!8 .7!8 1!32>")
    .lpf("<350!4 450!4 600!2 800!2 1000!2 1300!2 1500!24 900!4 500!4>").lpenv("<1!8 1.8!8 2.6!24 1.4!8>").lpdecay(.13).lpq("<1!8 2!8 3.5!24 1.5!8>").ftype("ladder")
    .decay(.2).sustain(.12).release(.06).gain("<0!4 .24!4 .3!2 .36!2 .44!2 .52!2 .62!24 .42!4 .24!4>").mask("<0!4 1!44>"),
  // Neon: an arpeggio that lights up slowly and runs along the walls.
  note(chords).arp("<[0 1 2 3 2 1 2 3]*2!16 [0 2 1 3 2 0 3 1]*2!8 [3 1 2 0 3 2 1 2]*2!16 [0 1 2 3 2 1 2 3]*2!8>").add(note(12)).s("sawtooth").decay(.1).sustain(.05).release(.05)
    .lpf("<0!8 500!2 700!2 950!2 1300!2 1700!4 2300!4 2900!8 3600!8 1800!2 1200!2 800!2 500!2>".mul(sine.slow(3).range(.7, 1.4))).lpq("<1!8 3!8 5!8 4!16 2!8>")
    .gain("[.36 .2 .26 .2]*4").velocity("<0!8 .5!4 .7!4 .9!8 1!16 .8!4 .5!4>").pan(sway(1.5, "<.1!16 .3!8 .42!16 .2!8>")).mask("<0!8 1!40>"),
  // The hit: the chord in two octaves, over a low growl.
  stack(note(chords).add(note("0,12")).s("supersaw").unison(3).detune(.18).spread(1).lpf(3800).lpenv(-1.5).lpdecay(.3).decay(.5).sustain(0).gain(.22),
    note("<e1 e1 c2 d2 e1 g1 a1 b1>").s("sawtooth").distort("2:.4").lpf(500).decay(.7).sustain(0).gain(.3))
    .struct("<x ~!3 [~!3 [~ x]] ~!2 [~ ~ x x]>").room(.6).mask("<0!16 1!24 0!8>"),
  // Noise that climbs into the groove, and into the tune.
  s("white*16").hpf(saw.rangex(700, 6000).slow(4)).decay(.09).sustain(0).gain(saw.range(0, .16).slow(4)).mask("<0!12 1!4 0!4 1!4 0!24>")
).delay(.28).delaysync(3/16).delayfeedback(.42).room(.35).roomsize(4).orbit(6)

// The tune slides into each note. A second oscillator beats against the first, and the pair spreads as the tune goes on.
lead: note(`<[b5@4 ~ g5 e5@2] [g5@3 a5 b5@4] [c6@3 b5 g5@2 e5@2] [a5@4 f#5@2 d5@2]
  [e6@3 d6 b5@2 g5@2] [d6@3 b5@3 g5@2] [c6@3 b5 a5@2 e5@2] [f#5@3 b5@3 d#6@2]>`).layer(
    x => x.s("supersaw").unison(3).detune("<.1!32 .2!16>").spread("<.3!32 .8!16>"),
    x => x.add(note(-12)).s("pulse").pw(sine.range(.2, .5).slow(4)).velocity(.5)
  ).penv(-3).pattack(.06).vib("5.5:.16").attack(.008).decay(.25).sustain(.65).release(.18)
  .lpf("<0!24 1500!2 2000!2 2600!4 3600!8 0!8>".mul(perlin.range(.75, 1.35))).lpq(2.5).lpenv(.8).lpdecay(.2)
  .delay(.4).delaysync(3/16).delayfeedback(.45).room(.35).roomsize(4).gain(.5).mask("<0!24 1!16 0!8>").orbit(4)

let roots = note("<e1 e1 c2 d2 e1 g1 a1 b1>")
bass: stack(
  // Long notes under the build.
  roots.struct("[x ~ ~ x]").s("sawtooth").lpf(saw.rangex(110, 480).slow(8)).lpq(2).decay(.5).sustain(.6).release(.1).gain(saw.range(.35, .75).slow(8)).mask("<0!8 1!8 0!32>"),
  // The growl: a hot ladder filter that opens and closes over eight bars.
  roots.struct("<[x ~ x x ~ x ~ x ~ x x ~ x ~ x x] [x ~ x ~ x x ~ x x ~ x ~ x x ~ x]>").add(note("<[0 0 0 12] [0 12 0 0]>*2"))
    .s("supersaw").unison(2).detune(.12).lpf(sine.rangex(240, 1300).slow(8)).lpenv(2.4).lpdecay(.13).lpq("<4!24 6!8 7!8 4!8>").ftype("ladder").distort("1.6:.45")
    .decay(.17).sustain(.45).release(.04).gain(.62).mask("<0!16 1!28 0!4>"),
  // A clean sub underneath, for the floor.
  roots.struct("<[x ~ ~ x ~ ~ x ~] [x ~ ~ x ~ x ~ ~]>").s("sine").decay(.3).sustain(.5).release(.08).gain(.6).mask("<0!16 1!28 0!4>")
).velocity("<1!40 .88 .74 .58 .42 0!4>").orbit(3)

// Two kicks in one: the sampler's knock, and a deep modern one below it.
kick: stack(
  s("<[bd ~] [bd ~] [bd ~] [bd [~ bd]] [bd ~] [bd [~ bd]] [bd bd] [bd ~]>").bank("EmuSP12").lpf(saw.rangex(160, 2600).slow(8)).gain(saw.range(.4, .85).slow(8)).mask("<0!8 1!8 0!32>"),
  s("<[bd ~ bd ~ ~ ~ ~ ~ ~ ~ bd bd ~ ~ ~ ~] [bd ~ bd ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ bd ~]>").layer(
    x => x.bank("EmuSP12").hpf(90).gain(.6),
    x => x.bank("RolandTR909").distort("1.4:.6").lpf("<6000!24 9000!16 3000!4 900!4>").gain(.8)
  ).mask("<0!16 1!28 0!4>")
).velocity("<1!40 .85 .68 .5 .34 0!4>").pump("3:4:5:6", "<0!8 .25!8 .6!24 .4!4 .2!4>").duckattack(.2).orbit(1)

hats: stack(
  // The build: hats first, and then the break, with the top coming back a bar at a time.
  s("hh*8").bank("RolandTR909").gain(saw.range(.05, .3).slow(8)).mask("<0!8 1!8 0!32>"),
  s("<[~!12 sd ~!3] [~!4 sd ~!7 sd ~!3] [~ ~ ~ ~ sd ~ ~ sd ~ sd ~ ~ sd ~ ~ sd]!5 [~ sd [~ sd] sd*4]>").bank("EmuSP12")
    .lpf(saw.rangex(350, 9000).slow(8)).gain(saw.range(.2, .7).slow(8)).mask("<0!8 1!8 0!32>"),
  // The break, cut into pieces: the same snare at three speeds, and some slices play backward.
  s("<[~ ~ ~ ~ sd ~ ~ sd ~ sd ~ ~ sd ~ ~ sd] [~ ~ ~ ~ sd ~ ~ sd ~ sd ~ ~ ~ ~ sd ~]>").bank("EmuSP12").speed("<1 [1 1 .8 1] 1 [1 1 1.25 .8]>")
    .hpf(180).gain("[.24 .24 .24 .24 .8 .24 .24 .3 .24 .36 .24 .24 .8 .24 .6 .34]").pan(sway(1, .15)).mask("<0!16 1!28 0!4>"),
  s("<~!3 [~!3 [sd ~]]>").bank("EmuSP12").speed(-1).gain(.4).pan(.25).mask("<0!16 1!28 0!4>"),
  // A tight clap and snare on two and four, for weight.
  s("~ [sd,cp] ~ [sd,cp]").bank("RolandTR909").speed(.92).gain(.42).mask("<0!16 1!24 0!8>"),
  s("hh*16").bank("RolandTR909").gain("[.3 .1 .2 .13]*4").pan(sway(2, .22)).mask("<0!16 1!30 0!2>"),
  s("oh").bank("RolandTR909").struct("<~!3 [~!7 x]>").clip(.6).gain(.32).mask("<0!16 1!28 0!4>"),
  // A stutter that speeds up at the end of each phrase, while its filter closes.
  s("<~!7 [~ ~ sd*4 sd*8]>").bank("EmuSP12").speed(saw.range(.8, 1.5)).lpf(isaw.rangex(900, 9000)).gain("[1 1 .4 .55]").pan(sway(.5, .35)).mask("<0!16 1!28 0!4>"),
  // Cymbals: backward into each section, and forward out of it.
  s("cr").bank("RolandTR909").speed(-1).struct("[~ x]").gain(.26).mask("<0!15 1 0!7 1 0!24>"),
  s("cr").bank("RolandTR909").struct("<x ~!7>").gain(.24).mask("<0!16 1!24 0!8>"),
  s("hh*8").bank("RolandTR909").gain(isaw.range(.05, .22).slow(4)).mask("<0!44 1!4>")
).velocity("<1!40 .9 .75 .6 .45 .9!4>").room(.14).roomsize(1.5).orbit(2)
