// Wet concrete / acid techno / 134 bpm
// The 303 line is random but repeats. Change the ribbon seed for a new riff.
setcpm(134/4)
faders({ kick: 0.92, drums: 1.7, bass: 2.1, lead: 1.5, pads: 1.1, fx: 7 })

kick: s("bd:2*4").bank("RolandTR909").gain(1).distort("1.2:.55")
  .mask("<1!15 0>").pump("3:4:5", .7).orbit(1)

hats: stack(
  s("[~ hh]*4").gain(.5),
  s("hh*16").degradeBy(.35).gain(rand.range(.1, .3)),
  s("<~ ~ ~ [~ ~ ~ oh]>").gain(.4),
  s("~ cp ~ cp").gain(.42).room(.25).mask("<0!8 1!24>"),
  s("rim(5,16,<0 2>)").gain(.3).pan(.3)
).bank("RolandTR909").orbit(2)

acid1: n(irand(9).segment(16).ribbon("<3 3 3 11>", 1)).scale("e1:phrygian")
  .degradeBy(.12)
  .add(note("<0 0 0 12>*4"))
  .acid(slider(.52, 0, 1).add(sine.range(-.12, .28).slow(16)))
  .distort("1.4:.5").delay(.25).delaysync(3/16).gain(.85).orbit(4)

bass: note("e1*8").s("sine").decay(.14).sustain(0).gain(.7)
  .mask("<0!8 1!24>").orbit(3)

pads: note("<e3 e3 f3 e3>").add(note("0,7,12")).s("pulse").pw(.3)
  .lpf(480).attack(.6).release(1).room(.8).roomsize(8).gain(.22)
  .mask("<0!16 1!16>").orbit(5)

fx: s("crackle*8").density(.2).hpf(1200).gain(.45).room(.6).orbit(6)
