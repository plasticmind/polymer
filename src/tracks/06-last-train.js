// Last train, wet window / two-step garage / 132 bpm
// Swung drums, a deep bass, and a ghost of a voice in the rain.
setcpm(132/4)
faders({ kick: 0.93, drums: 2, bass: 1.1, lead: 3.9, pads: 2, fx: 4.5 })

kick: s("<[bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~] [bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~ ~ ~ ~]>")
  .bank("RolandTR909").gain(1).pump("3:5", .55).orbit(1)

// Swing is what makes it garage. Push the slider past .3 for a drunker feel.
hats: stack(
  s("[~ hh ~ hh ~ hh hh hh]*2").gain("[.4 .3 .45 .25]*2"),
  s("~ sd:3 ~ sd:3").gain(.62),
  s("~ cp ~ cp").gain(.3).room(.35),
  s("rim(3,16,<3 6 11>)").gain(.35).pan(.65).delay(.3),
  s("<~ [~ ~ ~ oh]>").gain(.3)
).bank("RolandTR909").swingBy(slider(.18, 0, .45), 8).orbit(2)

bass: note("<[g1 ~ ~ ~ ~ ~ g1 bb1] [eb1 ~ ~ ~ ~ f1 ~ ~] [c2 ~ ~ ~ ~ ~ bb1 g1] [d1 ~ ~ d1 ~ ~ f1 ~]>")
  .s("sine").distort("1.1:.6").penv(8).pdecay(.04).release(.08).gain(.95).orbit(3)

pads: chord("<Gm9 Eb^7 Cm9 Dm7>").voicing().struct("~ x ~ [~ x]")
  .s("supersaw").unison(4).detune(.14).spread(.8)
  .decay(.2).sustain(.1).release(.2).lpf(sine.range(900, 2600).slow(8))
  .room(.6).roomsize(5).delay(.35).delaysync(3/16).gain(.6).orbit(5)

// Vowel filter on a saw stands in for a chopped vocal.
lead: note("<[d5 ~ ~ f5 ~ d5 ~ ~] [~ ~ bb4 ~ d5 ~ c5 ~] [g4 ~ ~ ~ bb4 ~ ~ c5] ~>")
  .s("sawtooth").vowel("<a e i o>*4").decay(.18).sustain(.2).release(.15)
  .penv("<0 2 0 -2>*2").pdecay(.06).hpf(400).jux(late(1/64))
  .room(.7).delay(.4).delaysync(1/8).gain(1.5).mask("<0!4 1!12>").orbit(4)

fx: s("pink").lpf(900).gain(.1).attack(.4).release(.4).room(.6).orbit(6)
