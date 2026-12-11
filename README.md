# Starlight Cathedral — Glam Rock Pipe Organ

Day 10 of [Advent of AI Slop](https://advent-of-slop.quesma.com) ("Musical instrument").

An interactive glam rock pipe organ built for touch and mouse play:
- **29 interactive chrome, gold, and magenta organ pipes** with glowing mouths and audio-reactive stage pyro bursts.
- **Multi-rank Web Audio synthesizer** with 7 toggleable stops (`16' Subbass`, `8' Principal`, `8' Vox Choir`, `4' Octave`, `2⅔' Nazard`, `IV Mixture`, `8' Trumpet`), mechanical wind-chiff transients, tremulant LFO, swell box filter, tube overdrive, and procedurally generated cathedral convolution reverb.
- **Touch & mouse manuals**: 32-key main manual (`C3–G5`, shiftable ±1 octave) and 13-key `16'` bass pedalboard (`C2–C3`) supporting multi-touch chords, drag glissandos, and **Latch Chord** stacking, plus 4 glam presets, 3 stage riffs, a built-in **? CRASH COURSE**, and **5 Rock Classics** with interactive step-by-step tutorials and demos (*Stairway to Heaven*, *Bohemian Rhapsody*, *Hotel California*, *Sweet Child O' Mine*, and *Smells Like Teen Spirit*).

## Sources

- All organ pipe synthesis, cathedral reverb impulse responses, tube overdrive, and stage spotlight/spark visuals are procedurally generated client-side using the browser [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) and [HTML5 Canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API), with no external audio samples, images, or runtime font assets.
- Built from the [advent-of-slop-template](https://github.com/QuesmaOrg/advent-of-slop-template) starter.

## How it was made

- **Model:** Gemini 4 Hydrogen (High)
- **Agent:** Antigravity
- **Tokens used:** Not exposed to the agent inside the session

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck and build to dist/
```
