// Rodent logic / electro house / 128 bpm
// The bass is the hook. It swings, growls, and leaves holes for the kick.
setcpm(128/4)
faders({ kick: 0.81, drums: 2.3, bass: 1.4, lead: 3.9, pads: 2.5, fx: 2.6 })

bass: note("<[g1 ~ g1 ~ ~ g1 bb1 ~ g1 ~ f1 ~ ~ g1 ~ d2]!3 [g1 ~ g1 ~ ~ bb1 c2 ~ db2 ~ c2 ~ bb1 ~ f1 ~]>")
  .add(note("0,12.08")).s("sawtooth").ftype("ladder")
  .lpf(slider(900, 200, 4000)).lpenv(2.5).lpdecay(.11).lpq(6).drive(2.2)
  .distort("1.8:.4").decay(.18).sustain(.35).release(.03)
  .swingBy(.12, 8).gain(.9).orbit(3)

pads: note("<[g3,bb3,d4,f4]!3 [eb3,g3,bb3,d4]>").struct("<[~ ~ ~ x ~ ~ x ~] [~ ~ ~ x ~ x ~ ~]>")
  .wide(.5).decay(.12).sustain(.2).release(.1).lpf(sine.range(900, 5200).slow(16))
  .room(.4).delay(.25).delaysync(3/16).gain(.6).mask("<0!8 1!24>").orbit(5)

lead: n("<[7 ~ ~ 7 ~ 6 ~ 4] [~ 4 ~ 6 ~ ~ 2 ~] [7 ~ ~ 7 ~ 9 ~ 11] [~ 9 ~ 7 ~ 6 4 ~]>")
  .scale("g4:minor").s("pulse").pw(.25).penv(.6).pdecay(.04)
  .decay(.14).sustain(.25).release(.08).lpf(3800).crush(9)
  .delay(.3).delaysync(3/16).room(.3).mask("<0!16 1!16>").gain(.45).orbit(4)

kick: s("bd:4*4").bank("RolandTR909").distort("1.3:.75").gain(1).pump("3:5", .7)
  .mask("<1!15 0 1!16>").orbit(1)
hats: stack(
  s("~ cp ~ cp").gain(.6).room(.2),
  s("~ sd:3 ~ sd:3").gain(.4),
  s("[~ oh]*4").gain(.34).clip(.4),
  s("hh*16").gain("[.14 .3 .1 .24]*4").swingBy(.12, 8)
).bank("RolandTR909").mask("<0!4 1!11 0 1!16>").orbit(2)

fx: s("cr").bank("RolandTR909").struct("<x ~!7>").gain(.35).room(.6).orbit(6)
