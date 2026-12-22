// Every streetlight at once / dream pop / 114 bpm
// It starts as one small arpeggio and ends as a wall. Nothing leaves once it arrives.
setcpm(114/4)
faders({ kick: 1.4, drums: 0.8, bass: 1.4, lead: 1.05, pads: 0.8, fx: 1.6 })
evolve({ harmony: 0, lead: .4 })

fx: n("0 4 7 11 9 7 4 2 0 4 7 9 11 14 11 7").scale("<f4:major f4:major d4:minor bb3:lydian>/2")
  .s("pulse").pw(.35).decay(.14).sustain(.2).release(.1)
  .lpf(saw.range(700, slider(5500, 1500, 9000)).slow(32)).delay(.4).delaysync(3/16)
  .pan(sine.range(.25, .75).slow(2)).room(.5).gain(.4).orbit(6)

pads: note("<[f3,c4,g4,a4] [f3,c4,e4,a4] [d3,a3,c4,f4] [bb2,f3,c4,d4]>/2")
  .s("supersaw").unison(7).detune(.32).spread(1).attack(.6).release(1.6)
  .lpf("<900!8 1800!8 4200!16>").distort("<0!16 .8!16>:.7")
  .room(.9).roomsize(10).gain(.55).mask("<0!4 1!28>").orbit(5)

bass: note("<f1 f1 d1 bb0>/2").struct("x*8").s("sawtooth").lpf("<350!16 900!16>")
  .drive(1.4).decay(.25).sustain(.6).release(.05).mask("<0!8 1!24>").gain(.85).orbit(3)

// A crowd of voices, an octave apart, that you feel more than hear.
lead: note("<[c5@3 a4] [g4@3 a4] [c5 d5 e5@2] [f5@3 e5] [a4@2 c5@2] [d5@3 c5] [d5@2 f5@2] [c5@4]>")
  .add(note("0,12")).s("sawtooth").vowel("<o a o e>").attack(.12).release(.7).vib("4.6:.2")
  .room(1).roomsize(10).delay(.35).delaysync(1/4).mask("<0!12 1!3 0 1!16>").gain(.6).orbit(4)

kick: s("<[bd ~ ~ ~] [bd ~ [~ bd] ~]>").bank("LinnDrum").distort("1.1:.8").gain(1)
  .pump("5:3", .45).mask("<0!16 1!16>").orbit(1)

// One empty bar, one huge fill, and then everything.
hats: stack(
  s("~ ~ sd ~").gain(1).room(.9).roomsize(4).roomfade(.3).mask("<0!16 1!16>"),
  s("[ht ht] [ht mt] [mt mt lt] [lt lt lt lt]").gain(saw.range(.4, 1)).room(.7).mask("<0!15 1 0!7 1 0!7 1>"),
  s("rd*8").gain("[.4 .2]*4").mask("<0!16 1!16>"),
  s("hh*8").gain("[.12 .25]*4").mask("<0!8 1!7 0 1!16>"),
  s("cr").struct("<x ~!3>").gain(.55).room(.6).mask("<0!16 1!16>")
).bank("LinnDrum").orbit(2)
