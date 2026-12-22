// Ember field / melodic techno / 123 bpm
// The filter below listens to the picture: gene('petals') is the Attractor panel.
setcpm(123/4)
faders({ kick: 0.78, drums: 3.2, bass: 2.6, lead: 2, pads: 0.72, fx: 1.5 })

kick: s("bd:3*4").bank("RolandTR909").gain(.95).mask("<1!28 0!4>")
  .pump("3:4:5", .75).orbit(1)

hats: stack(
  s("[~ hh]*4").gain(.36),
  s("[~ ~ hh ~]*4").gain(.2).pan(.7),
  s("~ cp").gain(.34).room(.3).mask("<0!8 1!24>"),
  s("rim:1(3,8,2)").gain(.24).room(.3)
).bank("RolandTR909").mask("<0!4 1!28>").orbit(2)

bass: note("<a1 a1 f1 g1>").struct("x(5,16)").add(note("<0 0 0 [0 12]>"))
  .s("sawtooth").lpf(420).lpenv(2.2).lpdecay(.18).lpsustain(.1).lpq(5).ftype("ladder")
  .decay(.3).sustain(.4).gain(.95).orbit(3)

lead: n("0 2 4 7 9 7 4 2 0 4 2 9 7 4 11 7").scale("<a3:minor a3:minor f3:lydian g3:mixolydian>")
  .s("sawtooth").lpf(gene('petals').range(500, 3800)).lpq(6).lpenv(1.5).lpdecay(.12)
  .decay(.16).sustain(.12).release(.15)
  .delay(.5).delaysync(3/16).delayfeedback(.6).room(.4)
  .pan(perlin.range(.2, .8)).gain(.62).orbit(4)

pads: note("<[a2,e3,b3,c4] [a2,e3,g3,c4] [f2,c3,g3,a3] [g2,d3,b3,f4]>")
  .wide(.6).attack(.5).release(1.4).lpf(sine.range(400, 2200).slow(32))
  .room(.9).roomsize(9).gain(.5).orbit(5)

// Sparks over the fire: a round, slightly detuned pluck that answers the lead in its gaps.
// Each note belongs to the chord under it, and the last two fall back toward the start.
sparks: note("<[~ ~ e5 ~ ~ a5 ~ c6] [~ ~ b5 ~ ~ g5 ~ ~] [~ ~ c6 ~ ~ a5 ~ g5] [~ ~ b5 ~ g5 ~ d5 ~]>")
  .s("supersaw").unison(2).detune(.1).spread(.6)
  .lpf(620).lpenv(2.4).lpattack(.004).lpdecay(.22).lpsustain(.08).lpq(1)
  .attack(.004).decay(.6).sustain(.08).release(.4)
  .delay(.5).delaysync(3/16).delayfeedback(.5).room(.7).roomsize(6)
  .gain(.52).mask("<0!16 1!16>").orbit(6)
