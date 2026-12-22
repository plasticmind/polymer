// Slow tide / ambient techno / 96 bpm
// Leave it running. The melody never repeats exactly.
setcpm(96/4)
faders({ kick: 0.58, drums: 3.5, bass: 0.74, lead: 1.7, pads: 0.76, fx: 2.7 })

kick: s("bd:1").struct("x ~ ~ ~ x ~ [~ x] ~").bank("RolandTR808").lpf(900).gain(.8)
  .mask("<0!8 1!24>").pump("5", .35).orbit(1)

hats: stack(
  s("rim(5,16,2)").gain(perlin.range(.16, .6)).pan(sine.slow(5)).delay(.5).delaysync(3/16),
  s("hh*8").degradeBy(.4).gain(rand.range(.1, .4)).room(.4),
  s("sh*16").gain("[.04 .12 .24 .1]*4")
).bank("RolandTR808").mask("<0!4 1!28>").orbit(2)

pads: chord("<Dm11 Bb^9 F^9 C6>/2").voicing().wide(.9)
  .attack(1.6).release(2.6).lpf(gene('field_density').range(500, 2600))
  .room(1).roomsize(10).gain(.55).orbit(5)

bass: note("<d1 bb0 f1 c1>/2").s("sine").attack(.2).release(.8).gain(.75).orbit(3)

lead: n(irand(10).segment(8)).scale("d4:minor:pentatonic").degradeBy(.45)
  .s("sine").fm(perlin.range(.2, 2.4)).fmh(2).fmdecay(.3)
  .attack(.005).decay(.9).sustain(0).pan(rand)
  .delay(.65).delaysync(3/8).delayfeedback(.6).room(.9).roomsize(9)
  .gain(.42).orbit(4)

bell: n("<4 ~ 7 ~ 2 ~ ~ 9>").scale("d5:minor:pentatonic").s("triangle").decay(2).sustain(0)
  .room(1).delay(.5).gain(.2).orbit(6)
