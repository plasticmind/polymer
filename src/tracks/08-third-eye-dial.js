// Third eye dial / psytrance / 145 bpm
// Three bass hits between every kick, and a melody that keeps rewiring itself.
setcpm(145/4)
faders({ kick: 0.64, drums: 2.7, bass: 2.3, lead: 1.8, pads: 2.3, fx: 1.9 })

// The kick owns the room: a hard knock over a note that dives into the floor. Everything else goes silent on every beat.
// The bass snaps back in time for its next hit, and the pads, lead, and effects take most of the beat to swell up again.
kick: stack(
  s("bd:1*4").bank("RolandTR909").distort("1.5:.75").lpf(7500).gain(1).pump("2:3:4:5:6", ".7:1:1:1:1").duckattack(".1:.075:.3:.36:.33"),
  s("sine*4").note("e1").penv(34).pattack(.001).pdecay(.05).decay(.17).sustain(0).gain(.85)
).mask("<1!15 0>").orbit(1)

// Kick, then three bass hits that stay out of its way.
bass: note("<e1!6 f1 d1>").struct("[~ x x x]*4").s("sawtooth")
  .lpf(slider(480, 150, 1800)).lpenv(2.6).lpdecay(.055).lpsustain(0).lpq(3).ftype("24db")
  .decay(.095).sustain(0).gain(1).orbit(3)

hats: stack(
  s("[~ ~ oh ~]*4").gain(.32).clip(.4),
  s("hh*16").gain("[.16 .06 .3 .1]*4"),
  s("~ cp ~ cp").gain(.4)
).bank("RolandTR909").mask("<0!4 1!28>").orbit(2)

lead: n(irand(8).segment(16).ribbon("<1 1 1 5 1 1 9 13>", 1)).scale("e3:phrygian:dominant")
  .s("sine").fm(sine.range(1, 9).slow(8)).fmh("<1.5 2 3 .5>/2").fmdecay(.08).fmsustain(.2)
  .degradeBy(.25).decay(.1).sustain(.1)
  .lpf(perlin.range(700, 6000)).lpq(9)
  .pan(rand).delay(.4).delaysync(3/16).delayfeedback(.5).gain(.6)
  .mask("<0!8 1!24>").orbit(4)

pads: note("<[e3,b3,f4] [e3,b3,e4] [d3,a3,f4] [e3,g#3,b3]>/2").s("supersaw").unison(4).detune(.2)
  .gated(.55, 21).lpf(sine.range(500, 3000).slow(16)).room(.7).delay(.3).gain(.42)
  .mask("<0!16 1!16>").orbit(5)

fx: s("sine").note("<e5 ~ ~ b5>/2").penv("<-36 24>").pdecay(1.2).decay(1.4).sustain(0)
  .fm(4).delay(.7).room(.8).gain(.2).orbit(6)
