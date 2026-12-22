// Chrome sunset / synthwave / 104 bpm
// Big gated snare, a bass in octaves, and a wide lead that sings.
setcpm(104/4)
faders({ kick: 1.1, drums: 1.1, bass: 2, lead: 2.3, pads: 0.86, fx: 2 })

kick: s("bd*4").bank("LinnDrum").gain(1).pump("3:5", .45).orbit(1)

// Big gated snare: a long reverb that is cut short.
hats: stack(
  s("~ sd ~ sd").gain(.85).room(.7).roomsize(2).roomfade(.12),
  s("hh*8").gain("[.35 .2]*4"),
  s("~ ~ ~ [~ oh]").gain(.3),
  s("<~ ~ ~ [~ ~ ~ [ht mt lt lt]]>").gain(.6).room(.4)
).bank("LinnDrum").mask("<0!2 1!30>").orbit(2)

bass: note("<a1 f1 c2 g1>").struct("x*8").add(note("[0 0 12 0]*2"))
  .s("sawtooth").lpf(slider(780, 200, 3000)).lpenv(1.4).lpdecay(.14).lpq(3)
  .decay(.2).sustain(.4).gain(.8).orbit(3)

pads: chord("<Am9 F^7 C^7 Gsus>").voicing().wide(.5)
  .attack(.12).release(.7).lpf(2400).room(.6).roomsize(6).gain(.46).orbit(5)

arp: n("0 2 4 7 4 2 4 9 0 2 4 11 9 7 4 2").scale("<a4:minor f4:lydian c4:major g4:mixolydian>")
  .s("pulse").pw(.3).lpf(sine.range(1200, 4800).slow(16)).decay(.12).sustain(.1)
  .delay(.35).delaysync(3/16).pan(sine.fast(.5).range(.2, .8)).gain(.32)
  .mask("<0!4 1!28>").orbit(4)

lead: note("<[e5 ~ ~ d5 c5 ~ b4 ~] [c5 ~ ~ ~ a4 ~ ~ ~] [g5 ~ ~ e5 ~ d5 c5 ~] [d5 ~ ~ ~ ~ ~ b4 ~]>")
  .wide(.35).attack(.02).decay(.3).sustain(.6).release(.3).vib("5.5:.18")
  .lpf(4200).delay(.5).delaysync(1/4).room(.5).gain(.55)
  .mask("<0!12 1!16 0!4>").orbit(4)
