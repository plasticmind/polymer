// Soft landing / demoscene soundtrack / 104 bpm
// A short film for a tracker. Bars 1 to 8: in orbit. 9 to 16: something is wrong. 17 to 24: down through the clouds.
// 25 to 40: the island, where the theme comes back in a major key. 41 to 48: engines off.
setcpm(104/4)
faders({ kick: 2, drums: 1.5, bass: 1.9, lead: 2.2, pads: .9, fx: 2.5 })
evolve({ form: 48, harmony: 0, key: 0, notes: .3, lead: .4 })

let chords = `<[a3,d4,f4]!2 [bb3,d4,f4]!2 [a3,c4,f4]!2 [g3,c4,e4]!2
  [a3,d4,f4] [g3,bb3,eb4] [a3,d4,f4] [g3,bb3,eb4] [g3,bb3,d4]!2 [a3,c#4,e4]!2
  [bb3,d4,f4] [g3,c4,e4] [a3,d4,f4] [a3,c4,f4] [bb3,d4,f4] [g3,c4,e4] [a3,c#4,e4]!2
  [a3,d4,f#4] [a3,c#4,e4] [b3,d4,f#4] [b3,d4,g4] [a3,d4,f#4] [a3,c#4,e4] [b3,d4,f#4] [b3,d4,g4]
  [b3,d4,g4] [a3,c#4,e4] [a3,c#4,f#4] [b3,d4,f#4] [b3,d4,g4] [a3,c#4,e4] [a3,d4,f#4]!2
  [b3,d4,g4]!2 [a3,d4,f#4]!2 [bb3,d4,g4]!2 [a3,d4,f#4]!2>`
let roots = `<d2!2 bb1!2 f1!2 c2!2 d2 eb2 d2 eb2 g1!2 a1!2 bb1 c2 d2 f1 bb1 c2 a1!2
  d2 a1 b1 g1 d2 a1 b1 g1 g1 a1 f#1 b1 g1 a1 d2!2 g1!2 d2!2 g1!2 d2!2>`

// The theme: three falling notes. Far away in orbit, whole on the island, and once more as the engines cool.
lead: note(`<[a5@3 f5@5] ~ [f5@3 d5@5] ~ [a5@3 c6@5] ~ [g5@3 e5@5] ~ ~!16
  [a5@3 f#5@3 d5@2] [e5@3 a5@5] [b5@3 f#5@3 d5@2] [g5@3 b5@5]
  [d6@3 a5@3 f#5@2] [e5@3 c#5@2 e5@3] [f#5@3 d5@2 b5@3] [b5@3 g5@2 d5@3]
  [d5@3 g5@3 b5@2] [c#6@3 a5@2 e5@3] [c#6@3 a5@3 f#5@2] [b5@3 d6@2 f#5@3]
  [b5@3 d6@3 b5@2] [e6@3 c#6@2 a5@3] [d6@6 a5@2] f#5
  [b5@3 g5@5] ~ [a5@3 f#5@5] ~ [bb5@3 g5@5] ~ [a5@3 f#5@5] ~>`)
  .s("supersaw").unison(3).detune(.2).spread(.5).attack("<.08!24 .02!16 .08!8>").decay(.3).sustain(.6).release(.25).vib("5:.12")
  .lpf("<1300!24 2800!8 3400!8 1500!8>").gain("<.4!24 .6!16 .42!8>").delay(.3).delaysync(3/16).delayfeedback(.35).room(.4).roomsize(4).orbit(4)

pads: note(chords).s("supersaw").unison(5).detune(.2).spread(.8).attack("<.5!8 .15!16 .06!16 .5!8>").release(.7)
  .lpf("<600!4 800!4 600!4 800!4 900!2 1200!2 1600!2 2000!2 2600!16 1200!4 700!4>").room(.6).roomsize(6).gain(.5).orbit(5)

fx: stack(
  // Instrument lights, blinking in orbit and again after the landing.
  note(chords).arp("[0 ~ 1 ~ 2 ~ 1 ~]").add(note(12)).s("triangle").decay(.14).sustain(0).pan(sine.slow(3).range(.25, .75))
    .gain(.5).mask("<1!8 0!32 1!8>"),
  // The warning light: the top of the chord, twice a bar, closer each time.
  note(chords).arp("2 1").struct("x*2").s("pulse").pw(.3).attack(.02).decay(.25).sustain(0)
    .lpf("<600!2 800!2 1000!2 1300!2>").gain("<.22!2 .28!2 .34!2 .4!2>").mask("<0!8 1!8 0!32>"),
  // The arpeggio that carries the ship down, and then sparkles over the island.
  note(chords).arp("[0 1 2 1]*4").add(note(12)).s("pulse").pw(.25).decay(.09).sustain(.1).release(.04).crush(8)
    .lpf("<0!16 700!2 1100!2 1700!2 2600!2 3600!16 0!8>").gain("[.42 .26 .34 .26]*4").pan(sine.slow(4).range(.3, .7)).mask("<0!16 1!24 0!8>"),
  // Air rushing past the hull.
  s("white*8").hpf(saw.rangex(400, 4500).slow(8)).attack(.05).decay(.12).sustain(0).gain(saw.range(0, .17).slow(8)).mask("<0!16 1!8 0!24>")
).delay(.25).delaysync(3/16).delayfeedback(.35).room(.4).orbit(6)

// The build is 16 bars long, so late(8) starts it at bar 9.
bass: stack(
  note(roots).attack(.2).sustain(1).release(.3).lpf(260).gain(.22).mask("<0!4 1!4 0!32 1!8>"),
  note(roots).struct("x*8").lpf("<220!4 320!4 420!2 560!2 720!2 900!2>").decay(.16).sustain(.2).release(.05)
    .gain("<[.45 .3]*4!8 [.65 .45]*4!8>").late(8).mask("<0!8 1!16 0!24>"),
  note(roots).struct("<[x ~ ~ x ~ ~ x ~ x ~ ~ x ~ ~ x x] [x ~ ~ x ~ ~ x ~ x ~ x ~ ~ x x ~]>").add(note("[0 0 0 12]*4"))
    .lpf(900).lpenv(1.6).lpdecay(.1).lpq(2).decay(.18).sustain(.4).release(.05).gain(.85).mask("<0!24 1!16 0!8>")
).s("sawtooth").orbit(3)

kick: stack(
  // A heartbeat, and then a steady pulse that opens into the groove.
  s("<[bd ~ ~ ~]!4 [bd ~ bd ~]!4 [bd ~ bd ~]!4 bd*4!3 [bd bd bd ~]>").lpf("<220!4 320!4 500!2 800!2 1300!2 2200!2>")
    .gain("<.45!4 .55!4 .62!4 .72!4>").late(8).mask("<0!8 1!16 0!24>"),
  s("<[bd ~ ~ ~ ~ ~ bd ~ ~ ~ bd ~ ~ ~ ~ ~] [bd ~ ~ bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~]>").mask("<0!24 1!16 0!8>")
).bank("LinnDrum").pump("3:5", .35).orbit(1)

hats: stack(
  s("hh*8").gain("<.08!2 .12!2 .16!2 .2!2 .24!2 .28!2 .32!2 .36!2>").late(8).mask("<0!8 1!16 0!24>"),
  s("<~!5 [~!3 lt] ~ [~ ~ mt lt] ~!4 [~ sd]!2 [~ sd ~ sd] [~ sd [~ sd] sd*4]>").lpf("<900!8 1500!4 2600!2 5000!2>").gain("<.4!12 .4!2 .5!2>").late(8).mask("<0!8 1!16 0!24>"),
  s("~ sd ~ sd").gain(.8).mask("<0!24 1!16 0!8>"),
  s("hh*16").gain("[.34 .12 .24 .16]*4").mask("<0!24 1!16 0!8>"),
  s("[~ ~ ~ sd] ~ [~ sd ~ ~] ~").gain(.2).mask("<0!24 1!16 0!8>"),
  s("<~!7 [~ ~ ht mt] ~!7 [~ ~ ~ [mt lt]]>").gain(.5).mask("<0!24 1!16 0!8>"),
  s("cr").struct("<x ~!7>").gain(.25).mask("<0!24 1!16 0!8>")
).bank("LinnDrum").room(.2).orbit(2)
