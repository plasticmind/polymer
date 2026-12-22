// Sunday skylight / deep house / 121 bpm
// Four jazz chords on a soft electric piano, with a loose shuffle.
setcpm(121/4)
faders({ kick: 0.79, drums: 2.3, bass: 1.7, lead: 2.1, pads: 1.6, fx: 2 })

kick: s("bd:4*4").bank("RolandTR808").gain(.95).pump("3:5", .5)
  .mask("<1!30 0!2>").orbit(1)

hats: stack(
  s("[~ oh]*4").gain(.26).clip(.6),
  s("hh*16").gain("[.1 .22 .34 .2]*4").swingBy(1/6, 8),
  s("~ cp").gain(.42).room(.25),
  s("rim(3,8,<0 1>)").gain(.26).pan(.35).room(.3),
  s("ht:2(5,16,3)").gain(.12).pan(.7).hpf(500)
).bank("RolandTR909").mask("<0!4 1!28>").orbit(2)

// Four jazz chords, voiced by Strudel, on a soft FM electric piano.
pads: chord("<Fm9 Bbm9 Eb9 Ab^7>").voicing()
  .struct("<[x ~ ~ x ~ ~ x ~] [~ x ~ ~ x ~ ~ x]>")
  .s("sine").fm(slider(1.6, 0, 5)).fmh(2).fmdecay(.2).fmsustain(.15)
  .attack(.004).decay(.5).sustain(.25).release(.35)
  .jux(add(note(.09))).lpf(3200).tremolo(4.5).tremolodepth(.25)
  .room(.45).roomsize(4).gain(.5).orbit(5)

bass: note("<[f1 ~ ~ f2 ~ f1 ~ ab1] [bb1 ~ ~ bb1 ~ db2 ~ bb1] [eb1 ~ ~ eb2 ~ eb1 ~ g1] [ab1 ~ ~ ab1 ~ c2 ~ eb2]>")
  .s("triangle").lpf(700).lpenv(1.5).lpdecay(.12).decay(.28).sustain(.35).gain(1).orbit(3)

lead: n("<[~ 7 ~ 9] [~ ~ 11 9] [~ 7 6 ~] [4 ~ ~ ~]>").scale("f4:minor:pentatonic")
  .s("sine").fm(.8).fmh(3).decay(.35).sustain(.2).release(.4)
  .delay(.45).delaysync(3/16).delayfeedback(.5).room(.5).vib("4:.12")
  .mask("<0!8 1!16 0!8>").gain(.42).orbit(4)
