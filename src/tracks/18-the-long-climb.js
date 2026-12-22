// The long climb / orchestral trance / 134 bpm
// Each phrase leans on a note that does not belong, resolves it, then climbs.
// Bar 16 is silent on purpose.
setcpm(134/4)
faders({ kick: 0.58, drums: 2, bass: 1.7, lead: 1.3, pads: 0.65, fx: 2.7 })
evolve({ harmony: 0, notes: 0, lead: .3 })

lead: note("<e4 d4 g4 f4 a4 g4 d5 c#5 e5 d5 g5 f5 a5 bb5 a5 ~>")
  .s("supersaw").unison(7).detune(.16).spread(.7)
  .attack("<.5!16 .03!16>").release(.5).vib(4.8).vibmod(.14)
  .lpf("<1200 1300 1500 1700 2000 2300 2700 3200 3600 4000 4600 5200 6000 7000 8000 300 7000!16>")
  .room(.8).roomsize(9).gain("<.3 .3 .34 .34 .4 .4 .46 .5 .5 .55 .6 .65 .7 .8 .9 .1 .7!16>").orbit(4)

pads: note("<[d3,f3,a3] [d3,f3,a3] [bb2,f3,bb3] [bb2,f3,bb3] [g2,g3,bb3] [g2,g3,bb3] [a2,e3,a3] [a2,e3,a3] [c3,g3,c4] [bb2,f3,bb3] [c3,e3,c4] [f3,a3,c4] [d3,f3,d4] [g2,d3,bb3] [a2,e3,c#4] ~>")
  .s("sawtooth").attack(.5).release(.6).add(note("0,.09")).lpf(slider(1800, 400, 5000))
  .room(.8).roomsize(9).gain(.5).orbit(5)

// After the silence, the same harmony returns as a trance record.
fx: note("<[d4 a4 f5 a4]*4 [d4 a4 f5 a4]*4 [bb3 f4 d5 f4]*4 [bb3 f4 d5 f4]*4 [g3 d4 bb4 d4]*4 [g3 d4 bb4 d4]*4 [a3 e4 c#5 e4]*4 [a3 e4 c#5 e4]*4 [c4 g4 e5 g4]*4 [bb3 f4 d5 f4]*4 [c4 g4 e5 g4]*4 [f4 a4 c5 a4]*4 [d4 a4 f5 a4]*4 [g3 d4 bb4 d4]*4 [a3 e4 c#5 e4]*4 ~>")
  .s("pulse").pw(.3).decay(.09).sustain(.1).lpf(4200).delay(.35).delaysync(3/16)
  .pan(sine.range(.2, .8).fast(2)).mask("<0!16 1!16>").gain(.4).orbit(6)

bass: note("<d1 d1 bb0 bb0 g1 g1 a1 a1 c1 bb0 c1 f1 d1 g1 a1 ~>").struct("[~ x x x]*4")
  .s("sawtooth").lpf(620).lpenv(2).lpdecay(.09).decay(.13).sustain(.3)
  .mask("<0!16 1!16>").gain(.9).orbit(3)

kick: s("bd:1*4").bank("RolandTR909").gain(1).pump("3:5:6", .75).mask("<0!16 1!15 0>").orbit(1)
hats: stack(
  s("[~ oh:1]*4").gain(.45).clip(.5), s("hh*16").gain("[.14 .3 .5 .3]*4"), s("~ cp ~ cp").gain(.55).room(.3)
).bank("RolandTR909").mask("<0!16 1!15 0>").orbit(2)
