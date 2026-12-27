# Polymer

A lab for live-coded music and the pictures it draws. You write [Strudel](https://strudel.cc) patterns on the left.
A wall of small instruments reads the sound and redraws itself.

**[Open Polymer](https://plasticmind.com/labs/polymer/)** in your browser, or run your own copy.

![The Polymer lab: a code editor beside a wall of animated panels](site/preview.webp)

## Run it

```sh
git clone https://github.com/plasticmind/polymer.git
cd polymer
npm install
npm run dev
```

Open <http://localhost:5188> and select the play button (the triangle). The drum samples load from the web the first time.
Without a connection, a synthesized drum kit takes their place.

| Command | Result |
| --- | --- |
| `npm test` | Runs the tests for color, evolution, analysis, wall layout, and the module reader. |
| `npm run build` | Writes a static site to `dist/`. |

## Play it

**Player**

The player stays at the top of the dock, whichever tab is open.

| Do this | To get this |
| --- | --- |
| Select the triangle or the square, or press Space | Play or stop the track that the player names. |
| Open the track menu | Search tracks by name, style, or sound, and sort them by tempo, age, name, or style. |
| Select the play button on a track in the menu, or press the Right arrow key | Listen to that track from its first full phrase. The Up and Down arrow keys then play each track that you reach. |
| Press Enter, or click a track's name | Keep that track. |
| Press Esc | Go back to the track you had, at the bar where you left it. |
| Change **BPM** | Change the tempo live. It edits `setcpm()` in the track. |
| Click a stem name, or press 1 to 6 | Mute or unmute that stem. |

**Track tab**

| Do this | To get this |
| --- | --- |
| Edit the code, then press Cmd+Enter or Ctrl+Enter | Run your change without stopping the music. **Run** changes to **Run changes** when the code differs from what you hear. |
| Drag a slider in the code | Change that value live. |
| Select **New** or **Duplicate** | Make a track of your own. The first line of the code is the track's name. |

**Panel tab**

| Do this | To get this |
| --- | --- |
| Click a panel on the wall | Open its preview, genes, and code. |
| Open the panel menu | See every panel live on the wall. Scroll the wall or the list, or type to narrow them down. Then click one in either place. |
| Select **New** or **Duplicate** | Make a panel of your own. |
| Drag the preview onto the wall, or select **Put on wall** | Add the panel to the wall and pin it. |
| Select **Large preview**, or press L | Fill the wall with the panel you're working on. Press L or Esc to go back. |
| Move a gene slider | Change one of the numbers that shape that panel. The bright mark shows its live value. |
| Click a sound under a gene | Let that sound push the gene. Click it again to stop. |
| Select **Shuffle** or **Reset** in the genes list | Try new values, or go back to the ones in the code. |

**Wall**

| Do this | To get this |
| --- | --- |
| Drag a panel, or drag its edge | Move or resize it. Press Esc to cancel. |
| Drag a fader on **Audio mix**, or click a stem name on it | Mix the track. The new level is written to `faders()` in the code. |
| Double-click a panel | Zoom it to fill the wall. Press Esc to go back. |
| Press P over a panel | Pin or unpin it. A pinned panel stays through every change. |
| Drag a divider in the bottom strip | Change how likely a color is. |
| Press M, S, H, or F | Mutate, shuffle, hide the controls, or go full screen. |
| Press C or R | Save a PNG, or start and stop a recording. Press H first to leave out the code. |

Your tracks, panels, and edits are saved in this browser. **Reset** puts a built-in one back, and **Delete** removes one of yours. Both offer **Undo**.

The shortcuts work when the cursor is outside an editor or a control.

You can set the starting state in the URL: `?track=redline&palette=Sodium&seed=42&drift=0.6&volume=0.5`.

### Music that keeps changing

A track plays as written for its first eight bars, and then it slowly drifts. One seed and slow Perlin curves decide every change: the order of the chords, new notes from the same chord, octaves, drum fills, and which stems sit out.
The sound changes too:

- **Reverb and echo** swell and dry out. Before a new phrase, the last beat can ring out into the echo.
- **Filters** open and close. The bar before a new phrase can lose its low end, so the next one lands harder.
- **Chorus** widens the lead and the pads for a phrase at a time.
- **A second voice** joins the lead in counterpoint. It has its own rhythm, moves against the tune, and sings only notes of the current chord.
- **Bridges** drop the beat for eight bars, turn the filters down, and open up again before the beat returns.

The line under the Drift slider says what is happening now.
Nothing depends on what played before, so the same track, seed, and drift always give the same performance.

To steer the performance:

- **Drift** sets how far the music may move. At 0, the code loops exactly.
- **Seed** picks the performance. The address keeps it, so you can bookmark one.
- **New seed** starts a performance from the first bar.

To say how a track may change, add `evolve()` to its code. See [Words added to Strudel](#words-added-to-strudel).

### On a phone

The wall shows one panel at a time. Swipe for the next one, and tap to hide the controls or bring them back. The music also changes the panel every few bars, unless you pin it. Select **Edit** for the code, and the X to close it. Select **Menu** for everything else. A tablet shows the whole grid.

On an iPhone, the music plays even when the silent switch is on. The screen stays on while the music plays, because a locked phone stops the sound.

### Artwork

The Artwork panel comes with 20 simple drawings. Click the panel for the next one, or open the panel and choose from its **Drawing** menu. The layout changes every eight bars: a portrait, nested echoes, a ring, or a pattern. Set the `art_scene` gene to 1, 2, 3, or 4 to hold one layout.

The Tile mosaic panel builds a grid from single shapes: `drop`, `leaf`, `dome`, `corner`, `quadrant`, `square`, `disc`, `slope`, and `rainbow`. To use one in your own sketch, call `stamp('drop', x, y, size)`.

The Prism ghost panel splits any shape into three colors. Open it, and choose another shape from its **Drawing** menu, or select **Add SVG** to use your own. You can also drop an SVG onto the panel. Bold shapes with few details work best. Small details that you draw on top of a shape in another color, such as eyes, become holes. The panel remembers your choice, apart from the Artwork panel.

To use your own, drop files anywhere on the page. You can also open the Artwork panel and select **Add SVG**, or open the Picture tiles panel and select **Add photo**. Your files stay in this browser.

- **An SVG** becomes a drawing. The Artwork panel colors its parts from the gradient. Click the Shape pack panel to fill the drawing's outline with shapes. The lab keeps your last eight drawings. Each layer or group in the SVG becomes a part with its own color, up to ten.
- **A photo** becomes a palette. The lab finds its main colors, adds them to the Palette menu, and rebuilds the photo on the Picture tiles panel.

### Gradients and grain

The Palette menu shows the colors of nine palettes and every gradient from [Gradient Lab](https://plasticmind.com/labs/gradient-lab/).
When you pick a gradient, its colors fill all eight color roles, so every panel changes.
The gradients and the link format come from the [`@plasticmind/gradient-lab`](https://www.npmjs.com/package/@plasticmind/gradient-lab) package. Each deploy takes its newest release, so new gradients arrive without a change here.

- **Click a swatch** on the Gradient lab panel to use that gradient.
- **Paste a Gradient Lab link** anywhere outside the editor to add its gradients. They stay in this browser.
- **Grain**, next to Audio bias, adds SVG noise to the whole wall. Set it to 0 for a clean picture.

In a panel, `ramp(t)` returns the active gradient's color at `t`, from 0 to 1. In a panel's GLSL, use these functions:

| Function | Result |
| --- | --- |
| `ramp(t)` | Color of the active gradient at `t` |
| `rampOf(id, t)` | Color of any gradient in the library, by number |
| `svgNoise(px)` | SVG turbulence at a pixel, as four channels centered on 0.5 |
| `grain(color, px, amount, tint)` | The color with grain added |
| `perlin(p)` | Perlin noise at a point, from about -1 to 1 |
| `perlinFbm(p)` | Four layers of Perlin noise, for clouds, land, and marbling |
| `pingpong(t)` | Back and forth between 0 and 1, so a gradient repeats without a seam |
| `stem(i)` | Level of a stem, from 0 to 1 |
| `u_prints[i]` | Three theme colors that stand well apart, for a picture that prints in layers |

## How sound becomes picture

- **Spectrum.** A 4,096-point FFT becomes 64 logarithmic bands with adaptive gain, plus kick, snare, and hat onsets.
- **Stems.** Each Strudel orbit is one stem with its own meter: 1 kick, 2 drums, 3 bass, 4 lead, 5 pads, 6 fx. Each stem keeps one color on the wall, on its mute button, and in the logo.
- **Events.** Panels also receive the notes themselves, at the moment you hear them.
- **Color odds.** Each palette has eight colors with a probability each. The spectrum can pull those odds. **Audio bias** sets how hard.
- **Evolution.** Every few bars, the genes mutate, the odds drift, and part of the wall changes. The same seed gives the same sequence of layouts and genes.

## Words added to Strudel

| Word | Effect |
| --- | --- |
| `faders({ kick: .8, lead: 2 })` | Sets stem levels. A stem that you leave out stays at 1. |
| `evolve({ harmony: 0, notes: .5, lead: .3 })` | Says how the track may drift. `harmony` (the order of the chords), `notes`, and each stem take 0 (hold still) to 1. So do `space` (reverb), `echo`, `filter`, `chorus`, `counter` (the second voice), and `bridge`. `thin: 0` keeps every note of a running line. `rest: 0` keeps every part playing. |
| `drift(16).range(400, 4000)` | A smooth random signal that follows the seed and turns about every 16 bars. |
| `master({ air: 3, punch: .5 })` | Finishes the mix. `low`, `mud`, `bite`, and `air` raise or lower a range in decibels. `width`, `drive`, and `punch` (the drums) go from 0 to 1. `loud` pushes the mix into a limiter, in decibels. A setting that you leave out changes nothing. |
| `.pump("3:5", .6)` | Ducks orbits 3 and 5 each time this pattern plays. |
| `.acid(.7)` | Plays a resonant 303-style voice. |
| `.wide(.5)` | Plays a detuned saw stack. |
| `.amped(.7)` | Plays each note through an overdriven guitar amp. Use `.lpf()` to choose how dark the speaker is. |
| `.fifths()` | Turns each note into a power chord: the note and its fifth in one sound. Use it before `.amped()`. |
| `.worn(.5)` | Adds tape drift, wobble, and lost bits. Use it after `note()`. |
| `.gated(.6, 7)` | Chops a held chord into a repeatable rhythm. The second number is the seed. |
| `.ink(6)` | Chooses the color that an event uses, from 0 to 7. |
| `gene('petals').range(500, 3800)` | Lets an evolving gene control the sound. |

## Add a track

To ship a track with the lab, create a file such as `src/tracks/40-my-track.js`. Start it with a comment in this form:

```js
// Track name / style / tempo
```

To check levels, open <http://localhost:5188/tools/bounce.html?track=my-track&from=16&cycles=8>. To render one stem alone, add `&solo=4`, with a stem number from 1 to 6.
The page renders the track silently and reports loudness, peaks, stem levels, and missing sounds.

## Read a tracker module

To study a MOD, S3M, or IT song, run this command:

```sh
node tools/read-module.js song.it
```

It prints the tempo, the likely key, the order list, and what each instrument plays. To write one section as Strudel mini-notation, add its place in the order list:

```sh
node tools/read-module.js song.it --order 8
```

If the song counts more or fewer than 16 rows to a bar, add `--rows 12`. The reader measures each sample's pitch, so the notes match what you hear. It skips effects such as slides and vibrato. XM files aren't supported.

## Add a panel

To ship a panel with the lab, create a file in `src/panels/`. The file name is the panel's ID.

```js
panel('Pulse', { tag: 'bass', sizes: ['2x2', '3x3'] });
const rings = gene('pulse_rings', 2, 12, { value: 6, step: 1 });
let hit = 0;
on('kick', () => { hit = 1; });
draw((w, h, dt) => {
  hit *= 0.9;
  for (let i = 1; i <= rings(); i++) {
    circle(w / 2, h / 2, (i / rings()) * h * 0.45, 1 + fft(i / 12) * 6, i === 1 ? c.hot : pick(i), 0.4 + hit * 0.6);
  }
});
```

| Function | Purpose |
| --- | --- |
| `draw(fn)` | Draws a fresh frame every time. |
| `paint(motion, fn)` | Draws onto a layer that keeps and drifts its past frames. |
| `shader(glsl)` | Runs a fragment shader. Define `vec4 pixel(vec2 p)`. |
| `on(kind, fn)` | Runs for each `kick`, `snare`, `hat`, or stem event. |
| `gene(name, min, max)` | Declares a number that evolution can change. |
| `pick(key)` | Chooses a color by its current odds. |
| `stemColor(i)` | Returns the color of a stem, from 0 for kick to 5 for fx. |
| `texture(amount, size)` | Prints the shapes that follow with worn, grainy ink. Text and thin lines stay crisp. |
| `perlin(x, y)` | Returns Perlin noise, from about -1 to 1. |
| `loop(bars, x, y)` | Returns Perlin noise that repeats exactly every `bars` bars. In GLSL, use `loopNoise(p, bars)`. |
| `tone(t)` | Returns the active gradient's color for a value from 0 to 1, such as a height or a frequency. It never fades into the background. |
| `vivid(t)` | Returns the active gradient's color at `t`. It wraps around, and it never fades into the background. |
| `stamp(name, x, y, size, { rot, color, key })` | Draws an SVG by name, or your current drawing when `name` is `null`. `color` can be a function of the part number. |
| `cutout(name)` | Gives the panel's shader a drawing, and adds the **Drawing** menu to its Panel tab. In GLSL, `cutoutEdge(p)` returns two distances from `p`: to the nearest edge, and to the outer edge with holes filled in. Both are below 0 inside. |
| `pack(source, w, h, { count, min, max })` | Fills a letter, a word, or a drawing with circles that don't touch. Returns `[{ x, y, r }]`. |
| `polar(count, { step, radius, inner, power, turn })` | Lays out items that turn and move outward. Returns `[{ i, t, a, r, x, y }]` around 0, 0. A small `step` winds one spiral. Leave it out for an even spread. |
| `springs([{ x, y }])` | Makes bodies that glide home. Use `push(x, y, force, reach)`, `pull(x, y, force, reach, dt)`, and `step(dt)`. |
| `art.colorAt(x, y)` | Returns your photo's color at a point, from 0 to 1. Check that `art.photo` exists first. |
| `meter(x, y, w, h, v)` | Draws a segment meter, lit up to `v` from 0 to 1. |
| `dB(v)`, `dBText(v)` | Convert a level to decibels, as a number or as text. |

Inside a sketch, `a` holds the audio features, `music` holds the clock and events, `stems` holds the six stems, and `c` holds the color roles.

## Credits

- [Switch Angel](https://www.youtube.com/@Switch-Angel), for showing how far live-coded Strudel can go.
- Joshua Davis (Praystation), for generative design in sync with music, and for HYPE Framework.
- The [Strudel](https://codeberg.org/uzu/strudel) and [TidalCycles](https://tidalcycles.org) projects.
- Future Crew and Purple Motion, for their early demoscene projects — they inspired *Speed six*, *Rotozoom*, *Greetings scroller*, and *Soft landing*.
- The track *Shallow water* was inspired by Vangelis, specifically the underwater sound of his song *Fields of Coral*.
- The track *Tall grass* was inspired by deadmau5, specifically for the warm arc in *The Veldt*.
- The track *Perpetual machine* had a number of inspirations the racing patterns: Jon Hopkins, Philip Glass, with a touch of Inside out.
- The track *Slow shutter* was inspired by Jon Hopkins, specifically for the long, detuned shifting lines.
- The track *Night patrol* and *Rotozoom* were inspired by the booming menace of Daft Punk's Tron Legacy album.
- The track *Arrivals* was inspired by Edward Shearmur's K-Pax album (a personal favorite).
- The track *Low gravity* was inspired by Hiroshige Tonomura and the incredible music for the NES version of *DuckTales*.
- The track *Dark room* was inspired by Keith Ruggiero who created the score for [the 2013 film *Box*](https://www.youtube.com/watch?v=lX6JcybgDFo).

The tracks and panels here are original, with two exceptions. *Day of wrath* is built on a public-domain tune: the theme of Elgar's *Enigma Variations* (1899). *Pipe dream* is built on Bach's Toccata and Fugue in D minor. Seven more are new arrangements of songs that Plasticmind first wrote in Scream Tracker and Impulse Tracker: *Submerge*, *Geranium dance*, *Quicksilver*, *Plasticmind overture*, *Transcendency*, *Emerald hill*, and *Sunset contemplation*.

Most of the drawings are original, but there are a few that came from Wikimedia Commons:

- *Octopus* is adapted from [Octopus](https://commons.wikimedia.org/wiki/File:Octopus_(11583)_-_The_Noun_Project.svg) by James Keuning (CC0).
- *Moth* is adapted from [Moth red](https://commons.wikimedia.org/wiki/File:Moth_red.svg) (public domain).
- *Hydrogen* is redrawn from the [cover of the Voyager Golden Record](https://commons.wikimedia.org/wiki/File:Voyager_golden_plaque.svg) (public domain). NASA launched two copies into space in 1977.

## Publish

The lab is live at <https://plasticmind.com/labs/polymer/>. To publish the current version, commit your changes, and then run these commands:

```sh
git push
scripts/deploy-lab.sh
```

The script builds the lab, adds a download of its source code and Google Analytics for plasticmind.com, and deploys it as a Cloudflare Worker. Your local copy doesn't include analytics. To check the files without publishing them, add `--dry-run`.

### Play counts

On the live lab, the track menu can sort by **Most played**. A track counts one play after 30 seconds of listening, and once in each visit. `worker/index.js` keeps the counts in a Cloudflare D1 database, which stores a track name and a number, and nothing about the listener. Your local copy never sends or loads counts, and your own tracks never leave your browser.

To run counts for your own copy, create a database, put its ID in `wrangler.jsonc`, and create the table:

```sh
npx wrangler d1 create polymer-plays
npx wrangler d1 migrations apply polymer-plays --remote
```

## License

Strudel uses the AGPL-3.0, so this project does too. If you publish the lab, offer your visitors its source code.
