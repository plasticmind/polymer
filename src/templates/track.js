// New track / sketch / 122 bpm
setcpm(122/4)

kick: s("bd*4").bank("RolandTR909").pump("3:5", .6).orbit(1)

hats: stack(
  s("[~ oh]*4").gain(.35).clip(.5),
  s("~ cp ~ cp").gain(.5).room(.2)
).bank("RolandTR909").orbit(2)

bass: note("<c2 ab1 eb2 bb1>").struct("[~ x]*4")
  .s("sawtooth").lpf(slider(700, 100, 3000)).decay(.2).sustain(.3).orbit(3)

pads: chord("<Cm7 Ab^7 Eb^7 Bb7>").voicing()
  .wide(.4).attack(.2).release(.5).lpf(1800).room(.5).gain(.5).orbit(5)
