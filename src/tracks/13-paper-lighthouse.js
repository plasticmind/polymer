// Paper lighthouse / chiptune ambient / 76 bpm
// Warm, simple waves with worn edges. The arp has seven steps against eight, so it keeps turning.
setcpm(76/4)
faders({ kick: 2.6, drums: 4, bass: 1.7, lead: 2.3, pads: 0.65, fx: 1.5 })

lead: n("{0 2 4 6 8 6 4}%8").add(n("<0 0 -2 1>/2")).scale("<e4:lydian e4:lydian c#4:minor a3:lydian>/2")
  .s("pulse").pw(sine.range(.2, .45).slow(6))
  .attack(.01).decay(.35).sustain(.15).release(.5)
  .worn(slider(.45, 0, 1)).lpf(sine.range(900, 3200).slow(12))
  .delay(.45).delaysync(3/16).delayfeedback(.55).room(.8).roomsize(8)
  .pan(.35).gain(.4).orbit(4)
  .off(3/16, x => x.add(note(12)).gain(.16).pan(.8))

// Slow chords that swell in and never quite sit in tune.
pads: note("<[e3,b3,g#4,d#5] [e3,b3,a#4,f#5] [c#3,g#3,e4,b4] [a2,e3,c#4,g#4]>/2")
  .s("triangle").worn(.7).attack(1.2).release(2.4).lpf(1800)
  .tremolo(.7).tremolodepth(.3)
  .room(.9).roomsize(10).gain(.5).orbit(5)

bass: note("<e2 e2 c#2 a1>/2").struct("<[x ~ ~ ~ ~ ~ x ~] [x ~ ~ x ~ ~ ~ ~]>")
  .s("triangle").worn(.2).lpf(500).attack(.02).decay(.8).sustain(.4).release(.4)
  .gain(.8).orbit(3)

// A short tune, eight bars after everything else.
fx: note("<[b5 ~ ~ g#5 ~ ~ f#5 ~] [~ ~ d#5 ~ e5 ~ ~ ~] [g#5 ~ ~ ~ b5 ~ c#6 ~] ~>")
  .s("square").worn(.6).attack(.03).decay(.6).sustain(.3).release(.8).lpf(2400)
  .delay(.5).delaysync(1/4).room(.9).mask("<0!8 1!16 0!8>").gain(.3).orbit(6)

kick: s("bd ~ ~ ~ ~ ~ [~ bd] ~").bank("RolandTR808").lpf(300).gain(.7)
  .mask("<0!8 1!24>").orbit(1)
hats: s("white*8").decay(.03).sustain(0).hpf(5000).crush(5).gain("[.6 .2 .4 .2]*2")
  .degradeBy(.25).room(.3).mask("<0!4 1!28>").orbit(2)
