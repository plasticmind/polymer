// Greetings scroller / demoscene chip funk / 116 bpm
// The part where the names roll by. Warm sevenths, a bass that won't sit still, and nowhere left to be.
setcpm(116/4)
faders({ kick: 1.4, drums: 2, bass: 1.9, lead: 2.6, pads: .9, fx: 1.5 })
evolve({ form: 32, harmony: 0, notes: .5, lead: .6 })

// F major. Bars 2, 4, and 6 lean on a chord from next door, and each one falls into the bar after it.
let chords = `<[a3,c4,e4,g4] [[g3,bb3,d4,e4] [g3,bb3,c#4,e4]] [f3,a3,c4,e4] [[g3,bb3,c4,eb4] [a3,c4,eb4,g4]]
  [f3,a3,c4,d4] [[g3,a3,c4,e4] [f#3,a3,c4,e4]] [f3,a3,bb3,d4] [f3,a3,bb3,d4]>`

lead: note(`<[a5@3 c6@3 g5@2] [bb5@2 g5@2 c#6@3 e5] [f5@3 a5@3 e6@2] [eb6@2 d6 c6 a5@3 g5]
  [d6@3 f5@3 c6@2] [c6@2 a5@2 f#5@3 a5] [bb5@3 d6@3 a5@2] [g5@2 a5 bb5 d6@2 ~@2]>`)
  .s("pulse").pw(.3).penv(-1).pattack(.02).vib("5:.15").superimpose(x => x.add(note(.1)).pan(.7))
  .attack(.006).decay(.3).sustain(.5).release(.18).lpf(slider(4200, 800, 8000))
  .delay(.35).delaysync(3/16).delayfeedback(.4).room(.35).gain(.42).mask("<0!8 1!24>").orbit(4)

// A clipped organ on the offbeats, and a chip arpeggio that sparkles over the top.
fx: stack(
  note(chords).struct("<[~ x ~ x ~ ~ x ~] [~ x ~ ~ x ~ x ~]>").s("triangle").add(note("0,12"))
    .decay(.12).sustain(.2).release(.05).crush(8).gain(.5),
  note(chords).arp("[0 2 1 3]*4").add(note(12)).s("square").decay(.07).sustain(.05).release(.04).crush(7)
    .lpf(drift(12).range(1600, 5600)).gain("[.26 .14 .2 .14]*4").pan(sine.slow(3).range(.25, .75)).mask("<0!16 1!16>")
).delay(.25).delaysync(3/16).delayfeedback(.4).room(.3).orbit(6)

bass: note("<f1 [e1 a1] d2 [c2 f1] bb1 [a1 d2] g1 c2>").struct("<[x ~ ~ x ~ ~ x x ~ x ~ x x ~ x ~] [x ~ ~ x ~ x ~ x x ~ ~ x ~ x x x]>")
  .add(note("[0 0 0 12 0 12 0 12 0 12 0 0 12 0 12 0]"))
  .s("square").lpf(700).lpenv(2.2).lpdecay(.09).lpq(3).decay(.14).sustain(.3).release(.04)
  .gain(.85).mask("<0!4 1!20 0!4 1!4>").orbit(3)

pads: note(chords).worn(.25).s("supersaw").unison(5).detune(.18).spread(.9).attack(.06).release(.5)
  .lpf(perlin.range(1100, 3000).slow(8)).room(.6).roomsize(5).gain(.5).orbit(5)

kick: s("<[bd ~ ~ bd ~ ~ bd ~] [bd ~ ~ bd ~ bd ~ ~]>").bank("LinnDrum").gain(1).crush(10)
  .mask("<0!4 1!20 0!4 1!4>").pump("5", .35).orbit(1)
// The even sixteenths land late, so the beat leans back.
hats: stack(
  s("~ sd ~ sd").gain(.8).room(.15),
  s("hh*16").gain("[.34 .12 .24 .16]*4").late("[0 .008]*8"),
  s("[~ ~ ~ sd] ~ [~ sd ~ ~] ~").gain(.22).late(.008),
  s("tb*4").struct("[~ x]*4").gain(.2),
  s("<~!7 [~ ~ [sd sd] [ht mt lt lt]]>").gain(.55)
).bank("LinnDrum").crush(10).mask("<0!4 1!20 0!2 1!6>").orbit(2)
