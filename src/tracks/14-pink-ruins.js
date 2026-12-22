// Pink ruins / dark synth adventure / 84 bpm
// Wide, sad, and huge. Long quiet stretches make the drums feel heavy.
setcpm(84/4)
faders({ kick: 2.4, drums: 1.8, bass: 1.6, lead: 1.25, pads: 0.75, fx: 4 })

pads: note("<[d3,a3,e4,f4] [bb2,f3,c4,d4] [g2,d3,bb3,f4] [a2,e3,c4,g4]>/2")
  .s("supersaw").unison(5).detune(.22).spread(.9).worn(slider(.55, 0, 1))
  .attack(1.4).release(2.6).lpf(gene('field_density').range(500, 2400)).lpq(2)
  .room(1).roomsize(12).gain(.5).orbit(5)

bass: note("<d1 bb0 g1 a1>/2").struct("<[x ~ ~ ~] [x ~ ~ [~ x]]>")
  .s("sawtooth").ftype("ladder").lpf(260).lpenv(2.2).lpattack(.3).lpdecay(.8).drive(1.6)
  .attack(.04).release(.6).gain(.8).orbit(3)

lead: note("<[a4 ~ ~ ~ e5 ~ d5 ~] [~ ~ c5 ~ d5 ~ ~ ~] [bb4 ~ ~ d5 ~ ~ f5 ~] [e5 ~ ~ ~ ~ ~ c5 ~]>")
  .s("sawtooth").worn(.5).attack(.08).decay(.5).sustain(.5).release(1)
  .lpf(1700).lpq(4).room(.9).roomsize(10).delay(.55).delaysync(3/16).delayfeedback(.6)
  .mask("<0!8 1!16 0!4 1!4>").gain(.5).orbit(4)

// Broken signal: random high notes, crushed hard.
fx: n(irand(7).segment(16)).scale("d5:minor").degradeBy(.72)
  .s("square").crush(4).decay(.06).sustain(0).pan(rand)
  .delay(.6).delaysync(3/16).room(.7).gain(.25).orbit(6)

kick: s("<[bd ~ ~ ~] [bd ~ ~ [~ bd]]>").bank("RolandTR808").distort("1.2:.7").gain(1)
  .mask("<0!8 1!16 0!4 1!4>").pump("5", .4).orbit(1)
hats: stack(
  s("~ ~ sd:4 ~").gain(.8).crush(8).room(.8).roomsize(6),
  s("~ [~ mt] ~ [lt ~ ~ lt]").gain(.4).crush(7).room(.7),
  s("hh*8").gain("[.2 .08]*4").crush(6)
).bank("RolandTR808").mask("<0!8 1!16 0!4 1!4>").orbit(2)
