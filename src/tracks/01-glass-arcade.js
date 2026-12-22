// Glass arcade / trance / 138 bpm
// Chopped chords over a rolling offbeat bass. Drag any slider while it plays.
setcpm(138/4)
faders({ kick: 0.79, drums: 2.8, bass: 1.9, lead: 2.7, pads: 0.88, fx: 2 })

kick: s("bd:1*4").bank("RolandTR909").gain(.95)
  .mask("<1!28 0!3 1>")
  .pump("3:4:5", .85).orbit(1)

hats: stack(
  s("[~ oh:1]*4").gain(.42),
  s("hh*16").gain("[.14 .3 .5 .3]*4").pan(sine.slow(3)),
  s("~ cp ~ cp").gain(.5).room(.2)
).bank("RolandTR909").mask("<0!4 1!24 0!4>").orbit(2)

// Rolling offbeat bass, one filter slider.
bass: note("<g1 g1 eb1 f1>").struct("[~ x x x]*4")
  .s("sawtooth").lpf(slider(620, 120, 2400)).lpq(4).lpenv(2).lpdecay(.09).lpsustain(0)
  .decay(.16).sustain(.3).gain(.85).orbit(3)

// The gate chops held chords into a rhythm that repeats every bar.
pads: note("<[g3,bb3,d4,f4] [g3,bb3,d4,a4] [eb3,g3,bb3,d4] [f3,a3,c4,g4]>")
  .wide(.7).gated(slider(.72, .2, 1), 7)
  .lpf(sine.range(700, 5200).slow(16)).attack(.01).release(.12)
  .room(.5).roomsize(5).gain(.62).orbit(5)

lead: n("<[0 4 2 7 4 9 7 4]*2 [0 4 2 7 4 11 9 7]*2 [2 4 7 9 7 4 2 0]*2 [1 3 5 8 5 10 8 5]*2>")
  .scale("g4:minor").wide(.45)
  .decay(.14).sustain(.15).release(.1)
  .lpf(perlin.range(900, 6500).slow(8)).lpq(3)
  .delay(.45).delaysync(3/16).delayfeedback(.45).room(.35)
  .mask("<0!8 1!24>").gain(.5).orbit(4)

rise: s("white").attack(1.7).release(.05).hpf(saw.range(300, 7000).slow(4))
  .mask("<0!28 1!4>").gain(.16).room(.4).orbit(6)
