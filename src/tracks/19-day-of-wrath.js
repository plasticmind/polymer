// Day of wrath / orchestral hard techno / 140 bpm
// Elgar's Enigma theme (1899), at half speed, growing from strings alone to a full anthem.
// Bars 1 to 16: strings. 17 to 32: the beat arrives, and low cellos take the tune. 33 to 48: the anthem.
setcpm(140/4)
faders({ kick: 0.86, drums: 2.3, bass: 1.7, lead: 1.4, pads: 1.9, fx: 0.64 })
// Each pass is 48 bars. Drift may change the key and the players, and it leaves the tune alone.
evolve({ form: 48, harmony: 0, notes: 0, lead: .3, echo: 0, chorus: 0 })

// Each breath comes on the downbeat, then the line sighs. The big drops are sevenths.
// The last three bars start the tune again, as an echo that leads into the next section.
const theme = note("<[~ [f4 d4]] [g4 e4] [~ a4] [f4 [e4 g4]] [~ [f4 a4]] [d5 e4] [~ c5] [d4 [e4 f4]] [~ [e4 d4]] [a4 f4] [~ f4] [d4 [e4 d4]] d4 [~ [f4 d4]] [g4 e4] [a4 e4]>")
// The harmony that walks under it, one chord a bar, and its lowest notes.
const chords = note("<[d3,a3,d4] [e3,bb3,d4] [f3,a3,d4] [a2,g3,c#4] [d3,f3,a3] [bb2,g3,d4] [a2,f3,c4] [bb2,f3,d4] [g2,d3,bb3] [a2,f3,d4] [bb2,f3,d4] [a2,e3,d4] [d3,f3,a3] [bb2,f3,d4] [g2,d3,bb3] [[a2,e3,d4] [a2,e3,c#4]]>")
const roots = note("<d2 e2 f2 a1 d2 bb1 a1 bb1 g1 a1 bb1 a1 d2 bb1 g1 a1>")

lead: stack(
  // Violins: alone at first, then over the full anthem.
  theme.s("supersaw").unison(5).detune(.24).spread(.6)
    .attack("<.14!16 .05!32>").release(.22).vib(4.5).vibmod(.07)
    .lpf("<900!4 1150!4 1450!4 1800!4 2600!32>").gain("<.46!4 .54!4 .62!4 .75!4 1!32>")
    .mask("<1!16 0!16 1!16>"),
  // A soft octave on top of the anthem, for air.
  theme.add(note(12)).s("triangle").attack(.08).release(.15).lpf(2400).gain(.22).mask("<0!32 1!16>"),
  // Cellos: the same tune an octave down. The violins join them halfway.
  theme.add(note("<-12!24 [-12,0]!24>")).s("sawtooth").attack(.05).release(.3).vib(5).vibmod(.1)
    .lpf("<700!16 900!4 1200!4 1600!4 2000!20>").gain("<.3!20 .36!4 .43!4 .52!20>").mask("<0!16 1!16 0!16>")
).room(.35).roomsize(3.5).roomlp(3500).orbit(4)

pads: stack(
  chords.s("supersaw").unison(5).detune(.18).attack(.2).release(.5)
    .lpf("<700!4 900!4 1200!4 1800!4 800!4 1100!4 1600!4 2400!4 3600!16>")
    .gain("<.13!4 .15!4 .18!4 .3!4 .13!4 .16!4 .21!4 .28!4 .42!16>"),
  // Short strokes in the rhythm of the tune: two quick and two long, then the reverse.
  chords.struct("<[~ x x x] [x x ~ x]>*2").s("supersaw").unison(5).detune(.25)
    .attack(.01).decay(.2).sustain(.1).release(.2).lpf(slider(2400, 600, 7000))
    .gain("<0!16 .15!4 .2!4 .28!4 .4!4 0!16>").mask("<0!16 1!16 0!16>")
).room(.7).orbit(5)

// The hammered low string figure, always on the root of Elgar's harmony. It opens as the section grows.
bass: roots.struct("x*16").add(note("[0 0 0 0 0 0 12 0]*2"))
  .s("sawtooth").lpf("<300!16 300!4 480!4 700!4 950!4 1100!16>").lpenv(1.6).lpdecay(.07).lpq(4).distort("1.5:.5")
  .decay(.08).sustain(.2).gain("[1 .55 .7 .55]*4").velocity("<.34!20 .45!4 .6!4 .7!4 1!16>").mask("<0!16 1!15 0 1!16>").orbit(3)

// Timpani. A roll opens the door to each new section.
fx: stack(
  roots.struct("x*16").gain("<.1 .2 .35 .6>").mask("<0!12 1!4 0!12 1!4 0!16>"),
  roots.struct("<[x ~ ~ ~ ~ ~ x x] [~ ~ ~ ~ x ~ x*2 x*4]>").gain("<.4!24 .5!8 .7!16>").mask("<0!16 1!12 0!4 1!16>")
).s("sine").penv(7).pdecay(.05).decay(.5).sustain(0).distort("1.2:.7").room(.8).orbit(6)

kick: s("bd:3*4").bank("RolandTR909").distort("2.2:.45").lpf("<240!20 700!4 3000!4 900!4 18000!16>").gain("<.3!20 .4!4 .56!4 .45!4 1!16>").pump("3:5", .75)
  .mask("<0!16 1!15 0 1!16>").orbit(1)
hats: stack(
  s("[~ oh:2]*4").gain(.45).clip(.5).mask("<0!20 1!11 0 1!16>"),
  s("hh*16").gain(rand.range(.12, .32)).mask("<0!16 1!15 0 1!16>"),
  s("~ cp ~ cp").gain(.5).room(.35).mask("<0!24 1!7 0 1!16>"),
  s("sd*16").gain(saw.range(.05, .4).slow(4)).mask("<0!28 1!4 0!16>"),
  s("cr").struct("<x ~!15>").gain(.4).mask("<0!16 1!32>")
).bank("RolandTR909").orbit(2)
