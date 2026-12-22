// The long climb / orchestral trance / 134 bpm
// Each phrase leans on a note that does not belong, resolves it, then climbs.
// Bars 1 to 15: the climb. Bar 16 is silent on purpose. 17 to 32: it starts again from a heartbeat, and the drums fade up. 33 to 47: everything. 48: silence.
setcpm(134/4)
faders({ kick: 0.58, drums: 2, bass: 1.7, lead: 1.3, pads: 0.65, fx: 2.7 })
evolve({ harmony: 0, notes: 0, lead: .3 })

// The last bar of each 16 is a rest, except bar 32, which holds the chord and leads into the full section.
lead: note("<e4 d4 g4 f4 a4 g4 d5 c#5 e5 d5 g5 f5 a5 bb5 a5 <~ c#5 ~>>")
  .s("supersaw").unison(7).detune(.16).spread(.7)
  .attack("<.5!16 .5!8 .3!4 .15!4 .03!16>").release(.5).vib(4.8).vibmod(.14)
  .lpf("<1200 1300 1500 1700 2000 2300 2700 3200 3600 4000 4600 5200 6000 7000 8000 300 700 800 900 1000 1200 1400 1600 1900 2200 2500 2900 3300 3800 4400 5000 5800 7000!16>")
  .room(.8).roomsize(9).gain("<.3 .3 .34 .34 .4 .4 .46 .5 .5 .55 .6 .65 .7 .8 .9 .1 .2 .22 .24 .26 .28 .3 .32 .35 .38 .41 .44 .47 .51 .55 .59 .62 .7!16>").orbit(4)

pads: note("<[d3,f3,a3] [d3,f3,a3] [bb2,f3,bb3] [bb2,f3,bb3] [g2,g3,bb3] [g2,g3,bb3] [a2,e3,a3] [a2,e3,a3] [c3,g3,c4] [bb2,f3,bb3] [c3,e3,c4] [f3,a3,c4] [d3,f3,d4] [g2,d3,bb3] [a2,e3,c#4] <~ [a2,e3,c#4] ~>>")
  .s("sawtooth").attack(.5).release(.6).add(note("0,.09")).lpf(slider(1800, 400, 5000))
  .room(.8).roomsize(9).gain("<.5!16 .3 .33 .36 .4 .43 .46 .5!26>").orbit(5)

// After the silence, the same harmony returns, far away at first, and turns into a trance record.
fx: stack(
  note("<[d4 a4 f5 a4]*4 [d4 a4 f5 a4]*4 [bb3 f4 d5 f4]*4 [bb3 f4 d5 f4]*4 [g3 d4 bb4 d4]*4 [g3 d4 bb4 d4]*4 [a3 e4 c#5 e4]*4 [a3 e4 c#5 e4]*4 [c4 g4 e5 g4]*4 [bb3 f4 d5 f4]*4 [c4 g4 e5 g4]*4 [f4 a4 c5 a4]*4 [d4 a4 f5 a4]*4 [g3 d4 bb4 d4]*4 [a3 e4 c#5 e4]*4 <~ [a3 e4 c#5 e4]*4 ~>>")
    .s("pulse").pw(.3).decay(.09).sustain(.1)
    .lpf("<4200!16 450 500 560 640 740 860 1000 1150 1350 1600 1850 2150 2500 2900 3300 3700 4200!16>")
    .gain("<0!16 .14 .16 .18 .2 .22 .23 .24 .25 .26 .27 .28 .3 .32 .34 .36 .38 .4!16>")
    .pan(sine.range(.2, .8).fast(2)).mask("<0!16 1!32>"),
  // Air that rises through bar 32.
  s("white*16").hpf(saw.rangex(900, 7000)).decay(.07).sustain(0).gain(saw.range(0, .07)).mask("<0!31 1 0!16>")
).delay(.35).delaysync(3/16).orbit(6)

let roots = note("<d1 d1 bb0 bb0 g1 g1 a1 a1 c1 bb0 c1 f1 d1 g1 a1 <~ a1 ~>>")
bass: stack(
  // One long, dark note in each bar, under the first drums.
  roots.s("sawtooth").attack(.2).lpf("<120!20 150 180 210 240 120!24>").sustain(.8).release(.3).gain("<0!20 .35 .42 .5 .55 0!24>").mask("<0!20 1!4 0!24>"),
  // The rolling line. It starts under a filter, and opens.
  roots.struct("[~ x x x]*4").s("sawtooth").lpf("<620!24 200 230 270 320 380 440 500 560 620!16>").lpenv("<2!24 .8 .9 1 1.2 1.4 1.6 1.8 1.9 2!16>").lpdecay(.09).decay(.13).sustain(.3)
    .mask("<0!24 1!24>").gain("<0!24 .5 .55 .6 .65 .7 .75 .8 .84 .9!16>")
).orbit(3)

// The kick is a heartbeat behind a wall. Then it walks, and then it runs.
kick: s("<bd:1!16 [bd:1 ~ ~ ~]!2 [bd:1 ~ bd:1 ~]!2 [bd:1*4]!28>").bank("RolandTR909")
  .lpf("<9000!16 130 150 180 210 260 320 400 500 650 850 1150 1600 2300 3400 5000 7000 9000!16>")
  .gain("<0!16 .3 .36 .42 .46 .48 .52 .56 .6 .64 .68 .72 .76 .8 .84 .88 .92 1!16>")
  .pump("3:5:6", "<0!16 .06 .08 .12 .16 .2 .24 .28 .32 .36 .4 .45 .5 .55 .6 .65 .7 .75!16>").mask("<0!16 1!31 0>").orbit(1)

hats: stack(
  s("hh*16").gain("[.14 .3 .5 .3]*4").velocity("<0!18 .12 .16 .2 .25 .3 .35 .4 .45 .5 .56 .62 .7 .78 .86 1!16>")
    .lpf("<12000!18 3000 3400 3800 4300 4800 5400 6000 6700 7500 8400 9400 10500 12000!18>").mask("<0!18 1!29 0>"),
  s("[~ oh:1]*4").clip(.5).gain("<0!24 .08 .11 .14 .18 .22 .27 .32 .37 .45!16>").mask("<0!24 1!23 0>"),
  s("~ cp ~ cp").room("<.6!32 .3!16>").gain("<0!26 .1 .14 .2 .27 .34 .42 .55!16>").mask("<0!26 1!21 0>"),
  // A short roll at the end of bar 32, that swells and does not shout.
  s("~ ~ ~ sd*8").gain(saw.range(-.2, .3)).mask("<0!31 1 0!16>")
).bank("RolandTR909").orbit(2)
