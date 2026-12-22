// Broken vending machine / electro / 127 bpm
// Euclidean rhythms with a few random faults.
setcpm(127/4)
faders({ kick: 1.5, drums: 3, bass: 1.5, lead: 2.1, pads: 0.42, fx: 5.4 })

kick: s("bd:7(<3 5 3 4>,8,<0 0 2 0>)").bank("RolandTR808").gain(1).clip(1)
  .pump("3:5", .5).orbit(1)

hats: stack(
  s("~ sd:8 ~ sd:8").gain(.7),
  s("hh*16").sometimesBy(.18, ply(2)).gain(perlin.range(.12, .42)).pan(rand.range(.3, .7)),
  s("cb(5,16,<0 3>)").gain(.18).speed("<1 1.5 .8>"),
  s("cp(3,16,4)").gain(.3).room(.2).sometimesBy(.3, x => x.speed(1.6))
).bank("RolandTR808").orbit(2)

bass: n("<[0 ~ 0 3 ~ 0 ~ -2] [0 ~ 0 5 ~ 7 3 ~]>").scale("d1:dorian")
  .s("square").lpf(slider(640, 150, 3000)).lpenv(2.4).lpdecay(.1).lpq(8).ftype("ladder")
  .decay(.2).sustain(.3).distort("1:.6").gain(.85).orbit(3)

lead: n("<0 4 2 6>*8").add(n("<0 3 5 1>/2")).scale("d4:dorian")
  .s("pulse").pwrate(3).pwsweep(.35).euclid(7, 16)
  .crush("<16 6 5 8>").decay(.09).sustain(.1)
  .off(1/16, x => x.add(note(12)).gain(.25))
  .sometimesBy(.12, x => x.ply(4))
  .jux(late(1/32)).delay(.3).delaysync(3/16).gain(.5).orbit(4)

pads: chord("<Dm9 G13>/2").voicing().s("sawtooth").vowel("<o a e o>")
  .attack(.05).release(.3).struct("x ~ ~ x ~ ~ x ~").room(.4).gain(.5)
  .mask("<0!8 1!24>").orbit(5)

fx: s("zzfx").struct("<~!3 [~ ~ ~ x]>").note("<d5 a4 f5>").znoise(.2).zmod(8).decay(.2)
  .gain(.2).room(.4).delay(.4).orbit(6)
