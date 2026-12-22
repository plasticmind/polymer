// Rotozoom / demoscene breakbeat / 110 bpm
// Chord stabs, a break on a 12-bit sampler, and big hits.
// Bars 1 to 8: strings, and a stab far away. 9 to 16: the break fades up through a filter. 17 to 24: the groove. 25 to 40: the tune. 41 to 48: it all falls back.
setcpm(110/4)
faders({ kick: 1.2, drums: 1.7, bass: 2.6, lead: 2, pads: .9, fx: 1.7 })
evolve({ form: 48, harmony: 0, key: 0, notes: .4 })

// E minor: Em, Em, C, D, then Em, G, Am, and the B that turns it around.
let chords = `<[g3,b3,e4,g4]!2 [g3,c4,e4,g4] [f#3,a3,d4,f#4]
  [g3,b3,e4,g4] [g3,b3,d4,g4] [a3,c4,e4,a4] [f#3,b3,d#4,f#4]>`

// Strings that hold the chord, and open up a little every two bars.
pads: note(chords).add(note("<0!3 12>/4"))
  .wide(.5).attack(.25).release(.6).lpf("<500!2 700!2 950!2 1250!2 1500!4 1900!4 2400!24 1500!4 900!4>")
  .room(.7).roomsize(6).gain(.5).orbit(5)

fx: stack(
  // The stab. It starts muffled and quiet, and comes closer.
  note(chords).struct("<[x ~ ~ x ~ ~ x ~] [x ~ ~ x ~ x ~ ~]>")
    .s("supersaw").unison(4).detune(.25).spread(.7).crush(8)
    .lpf("<400!4 500!4 800!2 1100!2 1600!2 2200!2 3400!24 1600!4 800!4>").lpenv(1.4).lpdecay(.1).lpq(2)
    .decay(.16).sustain(.15).release(.05).gain("<0!4 .2!4 .26!2 .32!2 .4!2 .48!2 .6!24 .4!4 .22!4>").mask("<0!4 1!44>"),
  // The hit: the same chord in two octaves, with a burst of noise on top.
  stack(note(chords).add(note("0,12")).s("sawtooth").lpf(4200).decay(.35).sustain(0).gain(.24),
    s("white").hpf(1800).decay(.12).sustain(0).gain(.18))
    .struct("<x ~!3 [~!3 [~ x]] ~!2 [~ ~ x x]>").crush(8).room(.5).roomsize(4).mask("<0!16 1!24 0!8>"),
  // Noise that climbs into the groove.
  s("white*16").hpf(saw.rangex(700, 6000).slow(4)).decay(.09).sustain(0).gain(saw.range(0, .2).slow(4)).room(.4)
    .mask("<0!12 1!4 0!32>")
).delay(.2).delaysync(3/16).delayfeedback(.35).orbit(6)

// The tune bends into each note, the way a slide command does.
lead: note(`<[b5@4 ~ g5 e5@2] [g5@3 a5 b5@4] [c6@3 b5 g5@2 e5@2] [a5@4 f#5@2 d5@2]
  [e6@3 d6 b5@2 g5@2] [d6@3 b5@3 g5@2] [c6@3 b5 a5@2 e5@2] [f#5@3 b5@3 d#6@2]>`)
  .s("pulse").pw(sine.range(.18, .5).slow(4)).penv(-3).pattack(.05).vib("6:.2")
  .attack(.005).decay(.2).sustain(.6).release(.15).lpf(slider(4600, 800, 9000))
  .delay(.45).delaysync(3/16).delayfeedback(.45).room(.3).gain(.5).mask("<0!24 1!16 0!8>").orbit(4)

let roots = note("<e1 e1 c2 d2 e1 g1 a1 b1>")
bass: stack(
  // Long notes under the build, and then the funk.
  roots.struct("[x ~ ~ x]").lpf(saw.rangex(110, 480).slow(8)).lpq(2).decay(.5).sustain(.6).release(.1).gain(saw.range(.35, .75).slow(8)).mask("<0!8 1!8 0!32>"),
  roots.struct("<[x ~ x x ~ x ~ x ~ x x ~ x ~ x x] [x ~ x ~ x x ~ x x ~ x ~ x x ~ x]>")
    .add(note("<[0 0 0 12] [0 12 0 0]>*2"))
    .lpf(sine.range(260, 1100).slow(16)).lpenv(2).lpdecay(.12).lpq(6).ftype("ladder")
    .decay(.16).sustain(.4).release(.04).gain(.85).mask("<0!16 1!28 0!4>")
).s("sawtooth").distort("1:.5").orbit(3)

kick: stack(
  s("<[bd ~] [bd ~] [bd ~] [bd [~ bd]] [bd ~] [bd [~ bd]] [bd bd] [bd ~]>").lpf(saw.rangex(160, 2600).slow(8)).gain(saw.range(.4, .85).slow(8)).mask("<0!8 1!8 0!32>"),
  s("<[bd ~ bd ~ ~ ~ ~ ~ ~ ~ bd bd ~ ~ ~ ~] [bd ~ bd ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ bd ~]>").mask("<0!16 1!28 0!4>")
).bank("EmuSP12").crush(9).pump("3:5", .45).orbit(1)

hats: stack(
  // The build: hats first, and then the break, with the top coming back a bar at a time.
  s("hh*8").gain(saw.range(.06, .4).slow(8)).mask("<0!8 1!8 0!32>"),
  s("<[~!12 sd ~!3] [~!4 sd ~!7 sd ~!3] [~ ~ ~ ~ sd ~ ~ sd ~ sd ~ ~ sd ~ ~ sd]!5 [~ sd [~ sd] sd*4]>")
    .lpf(saw.rangex(350, 9000).slow(8)).gain(saw.range(.2, .7).slow(8)).mask("<0!8 1!8 0!32>"),
  // The break.
  stack(
    s("<[~ ~ ~ ~ sd ~ ~ sd ~ sd ~ ~ sd ~ ~ sd] [~ ~ ~ ~ sd ~ ~ sd ~ sd ~ ~ ~ ~ sd ~]>").gain("[.24 .24 .24 .24 .9 .24 .24 .3 .24 .36 .24 .24 .9 .24 .7 .34]"),
    s("hh*8").gain("[.42 .26]*4"),
    s("oh").struct("<~!3 [~!7 x]>").gain(.4),
    s("<~!7 [~ ~ ~ sd*4]>").gain("[1 1 1 [.3 .45 .6 .8]]"),
    s("cr").struct("<x ~!7>").gain(.3)
  ).mask("<0!16 1!28 0!4>"),
  s("hh*8").gain(isaw.range(.05, .3).slow(4)).mask("<0!44 1!4>")
).bank("EmuSP12").crush(9).room(.12).orbit(2)
