// Observatory shift / progressive house / 128 bpm
// One chord loop and one long filter move. The patience is the point.
setcpm(128/4)
faders({ kick: 0.64, drums: 2.3, bass: 2.2, lead: 1.9, pads: 2, fx: 1 })
evolve({ form: 48 })

pads: note("<[f#3,a3,c#4,g#4] [d3,a3,c#4,f#4] [a2,e3,c#4,b4] [e3,g#3,b3,f#4]>/2")
  .struct("x ~ ~ x ~ ~ x ~ ~ x ~ ~ x ~ x ~")
  .wide(.35).decay(.16).sustain(.12).release(.18)
  .lpf(saw.range(350, slider(5200, 1000, 9000)).slow(32)).lpq(3).lpenv(1.5).lpdecay(.12)
  .delay(.3).delaysync(3/16).room(.5).roomsize(5).gain(.6).orbit(5)

// The bell line enters quietly and carries the breakdown.
lead: n("<[0 ~ 4 ~ 7 ~ 4 2 ~ 4 ~ 9 ~ 7 ~ 4] [2 ~ 4 ~ 7 ~ 11 9 ~ 7 ~ 4 ~ 2 ~ 1]>")
  .scale("f#4:minor").s("triangle").fm(1.2).fmh(2).fmdecay(.15)
  .decay(.28).sustain(.05).release(.3).lpf(sine.range(1400, 6000).slow(16))
  .delay(.5).delaysync(3/16).delayfeedback(.55).room(.6).pan(sine.range(.3, .7).slow(3))
  .mask("<0!8 1!40>").gain(.45).orbit(4)

bass: note("<f#1 d1 a1 e1>/2").struct("[~ x]*4").s("sawtooth")
  .lpf(520).lpenv(2).lpdecay(.14).lpq(2).decay(.2).sustain(.4).gain(.9)
  .mask("<0!8 1!24 0!8 1!8>").orbit(3)

kick: s("bd:2*4").bank("RolandTR909").gain(1).pump("3:5", .8)
  .mask("<1!32 0!8 1!8>").orbit(1)
hats: stack(
  s("[~ oh]*4").gain(.36).clip(.5).mask("<0!16 1!16 0!8 1!8>"),
  s("hh*16").gain("[.12 .26 .4 .2]*4").mask("<0!8 1!24 0!8 1!8>"),
  s("~ cp").gain(.5).room(.3).mask("<0!12 1!20 0!8 1!8>")
).bank("RolandTR909").orbit(2)

fx: s("white").attack(7).release(.1).clip(4).hpf(saw.range(300, 6000).slow(8))
  .mask("<0!4 1 0!31 1 0!11>").gain(.25).room(.5).orbit(6)
