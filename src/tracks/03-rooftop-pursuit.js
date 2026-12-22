// Rooftop pursuit / drum and bass / 174 bpm
// Fast broken drums, a growling bass, and a small bell tune up high.
setcpm(174/4)
faders({ kick: 0.77, drums: 2, bass: 1.9, lead: 1.7, pads: 0.85, fx: 2 })

kick: s("<[bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~]!3 [bd ~ ~ bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~]>")
  .bank("RolandTR909").gain(1).pump("3:5", .7).orbit(1)

backbeat: s("~ sd:4 ~ sd:4").bank("RolandTR909").layer(
  x => x.gain(.8),
  x => x.s("cp").gain(.3).room(.2)
).orbit(2)

hats: stack(
  s("hh*8").gain("[.5 .28]*4"),
  s("hh*16").gain(rand.range(.05, .22)),
  s("sd:2*16").degradeBy(.82).gain(.16).hpf(900),
  s("<~ ~ ~ [~ ~ ~ [~ oh]]>").gain(.35)
).bank("RolandTR909").mask("<0!4 1!28>").orbit(2)

// Reese bass: two detuned saws, slow filter movement.
bass: note("<[f1 ~ ~ f1 ~ ~ ab1 ~] [db1 ~ ~ db1 ~ c1 ~ eb1]>/2")
  .s("supersaw").unison(3).detune(.32).spread(.3)
  .lpf(sine.range(220, slider(1100, 300, 3000)).fast(2)).lpq(5).ftype("ladder").drive(2)
  .release(.08).gain(1).orbit(3)
sub: note("<[f1 ~ ~ f1 ~ ~ ab1 ~] [db1 ~ ~ db1 ~ c1 ~ eb1]>/2").s("sine").gain(.7).orbit(3)

pads: note("<[f3,ab3,c4,eb4,g4] [db3,f3,ab3,c4,eb4]>/4")
  .wide(.8).attack(.8).release(1.2).lpf(1500).room(.8).roomsize(7).gain(.42).orbit(5)

lead: n("<[4 ~ 7 ~ 9 7 ~ 4] [2 ~ 4 ~ ~ 7 4 ~]>").scale("f4:minor")
  .s("triangle").fm(1.4).fmh(2).fmdecay(.15).fmsustain(.1)
  .decay(.25).sustain(.1).delay(.5).delaysync(1/8).delayfeedback(.55).room(.6)
  .sometimesBy(.25, x => x.add(note(12)))
  .mask("<0!8 1!24>").gain(.5).orbit(4)
