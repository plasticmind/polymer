// Redline / hard techno / 150 bpm
// A distorted kick and the rumble it leaves behind.
setcpm(150/4)
faders({ kick: 0.89, drums: 2.4, bass: 1.1, lead: 2.9, pads: 1.1, fx: 2.4 })

kick: s("bd:3*4").bank("RolandTR909").distort(slider(2.4, 0, 6)).distortvol(.42).lpf(5200).gain(1)
  .mask("<1!14 0 1>").pump("2:3:4:5", .8).orbit(1)

// The rumble is the kick's own reverb tail, played as a low note.
bass: note("f1*16").s("sine").gain("[0 .5 .75 .6]*4").distort("1.5:.5")
  .lpf(210).decay(.1).sustain(.4).orbit(3)

hats: stack(
  s("[~ oh:2]*4").gain(.5).clip(.5),
  s("hh*16").gain(rand.range(.12, .3)),
  s("rd*4").gain(.3).mask("<0!8 1!8>"),
  s("~ cp ~ cp").gain(.5).room(.3).mask("<0!4 1!12>"),
  s("sd:6*16").gain(saw.range(.05, .5)).mask("<0!15 1>")
).bank("RolandTR909").orbit(2)

lead: note("<[f3 ~ f3 ~ ~ f3 ~ f3 ~ ~ f3 ~ gb3 ~ f3 ~]!3 [f3 ~ f3 ~ ~ ab3 ~ gb3 ~ ~ f3 ~ c4 ~ b3 ~]>")
  .add(note("0,.12,12")).s("sawtooth").penv(6).pdecay(.05)
  .bpf(sine.range(500, 3600).slow(16)).bpq(2).distort("2:.4")
  .decay(.1).sustain(.2).room(.35).delay(.3).delaysync(1/16*3).gain(.8)
  .mask("<0!8 1!24>").orbit(4)

pads: s("supersaw").note("f2,c3,f3,gb3").unison(5).detune(.4).lpf(isaw.range(400, 2600).slow(16))
  .attack(1).release(.6).room(.8).roomsize(8).gain(.3).mask("<0!16 1!16>").orbit(5)

fx: s("cr").bank("RolandTR909").struct("<x ~!7>").gain(.4).room(.5).orbit(6)
