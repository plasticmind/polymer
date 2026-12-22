// Wrecking garden / dubstep / 140 bpm
// Half-time drums. The wobble rate changes every half bar.
setcpm(140/4)
faders({ kick: 1.1, drums: 2.5, bass: 1, lead: 1.5, pads: 0.88, fx: 2 })

kick: s("<[bd ~ ~ ~] [bd ~ [~ bd] ~]>").bank("RolandTR909").gain(1).pump("3:5", .6).orbit(1)

hats: stack(
  s("~ ~ sd:9 ~").gain(.95).room(.25),
  s("~ ~ cp ~").gain(.45).room(.35),
  s("hh*8").gain("[.3 .16]*4").sometimesBy(.2, ply("<2 3>")),
  s("~ [~ oh] ~ ~").gain(.22)
).bank("RolandTR909").orbit(2)

bass: note("<f1 f1 ab1 [eb1 gb1]>").segment(16)
  .s("supersaw").unison(3).detune(.22).spread(.25)
  .lpf(sine.fast("<[2 4] [3 6] [2 8] [4 3]>").range(130, slider(2200, 500, 5000)))
  .lpq(6).ftype("ladder").drive(2.5).distort("1.6:.5")
  .clip(1.02).mask("<0!4 1!28>").gain(.95).orbit(3)
sub: note("<f1 f1 ab1 [eb1 gb1]>").s("sine").gain(.7).release(.05).orbit(3)

pads: note("<[f3,ab3,c4,g4] [db3,f3,ab3,c4]>/2").wide(.9)
  .attack(.4).release(1.2).lpf(1300).room(.9).roomsize(9).gain(.4).orbit(5)

lead: n("<[0 ~ 4 ~ 7 ~ 4 2] [~ 9 ~ 7 ~ 4 ~ ~]>").scale("f4:minor").s("triangle")
  .fm(2).fmh(1.01).decay(.5).sustain(0).room(.9).delay(.6).delaysync(3/8).delayfeedback(.55)
  .gain(.5).orbit(4)

fx: s("white").attack(1.6).release(.02).hpf(saw.range(400, 8000)).mask("<0!3 1 0!28>").gain(.2).orbit(6)
