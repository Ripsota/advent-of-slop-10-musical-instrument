import { midiToNoteName, type OrganControlsState } from './presets';
import type { RiffEvent } from './riffs';

export interface TutorStep {
  midi: number;
  isPedal?: boolean;
  phrase: string;
  hint: string;
}

export interface ClassicPhraseGuide {
  title: string;
  notes: string;
  tip: string;
}

export interface RockClassic {
  id: string;
  title: string;
  artist: string;
  shortTitle: string;
  registrationLabel: string;
  tip: string;
  controls: OrganControlsState;
  demoEvents: RiffEvent[];
  tutorSteps: TutorStep[];
  phrases: ClassicPhraseGuide[];
}

export const ROCK_CLASSICS: readonly RockClassic[] = [
  {
    id: 'stairway',
    title: 'Stairway to Heaven',
    artist: 'Led Zeppelin',
    shortTitle: 'Stairway to Heaven',
    registrationLabel: "8' Principal + 8' Vox Choir + Cathedral Reverb",
    tip: 'Play smoothly left-to-right! Watch how the lowest note walks down chromatically: A3 → G#3 → G3 → F#3 → F3.',
    controls: {
      stops: {
        subbass16: true,
        principal8: true,
        voxHumana8: true,
        octave4: true,
        nazard223: false,
        mixture4: false,
        trumpet8: false,
      },
      swell: 0.78,
      reverb: 0.82,
      tremulant: 0.34,
      drive: 0.12,
    },
    demoEvents: [
      // Am
      { timeMs: 0, durationMs: 1450, midi: 45, isPedal: true },
      { timeMs: 0, durationMs: 360, midi: 57 },
      { timeMs: 360, durationMs: 360, midi: 60 },
      { timeMs: 720, durationMs: 360, midi: 64 },
      { timeMs: 1080, durationMs: 420, midi: 69 },
      // E+/G#
      { timeMs: 1480, durationMs: 1450, midi: 44, isPedal: true },
      { timeMs: 1480, durationMs: 360, midi: 56 },
      { timeMs: 1480, durationMs: 360, midi: 71 },
      { timeMs: 1840, durationMs: 360, midi: 64 },
      { timeMs: 2200, durationMs: 360, midi: 60 },
      { timeMs: 2560, durationMs: 400, midi: 71 },
      // C/G
      { timeMs: 2960, durationMs: 1450, midi: 43, isPedal: true },
      { timeMs: 2960, durationMs: 360, midi: 55 },
      { timeMs: 2960, durationMs: 360, midi: 72 },
      { timeMs: 3320, durationMs: 360, midi: 64 },
      { timeMs: 3680, durationMs: 360, midi: 60 },
      { timeMs: 4040, durationMs: 400, midi: 72 },
      // D/F#
      { timeMs: 4440, durationMs: 1450, midi: 42, isPedal: true },
      { timeMs: 4440, durationMs: 360, midi: 54 },
      { timeMs: 4440, durationMs: 360, midi: 62 },
      { timeMs: 4800, durationMs: 360, midi: 66 },
      { timeMs: 5160, durationMs: 360, midi: 69 },
      { timeMs: 5520, durationMs: 400, midi: 66 },
      // Fmaj7 resolution
      { timeMs: 5920, durationMs: 1300, midi: 41, isPedal: true },
      { timeMs: 5920, durationMs: 340, midi: 53 },
      { timeMs: 6260, durationMs: 340, midi: 60 },
      { timeMs: 6600, durationMs: 340, midi: 64 },
      { timeMs: 6940, durationMs: 850, midi: 57 },
    ],
    tutorSteps: [
      { midi: 57, phrase: '1 · Am Arpeggio', hint: 'Start on A3' },
      { midi: 60, phrase: '1 · Am Arpeggio', hint: 'Step up to C4' },
      { midi: 64, phrase: '1 · Am Arpeggio', hint: 'Climb to E4' },
      { midi: 69, phrase: '1 · Am Arpeggio', hint: 'Top note A4' },
      { midi: 56, phrase: '2 · G# Bass Drop', hint: 'Drop down to G#3' },
      { midi: 71, phrase: '2 · G# Bass Drop', hint: 'Jump high to B4' },
      { midi: 64, phrase: '2 · G# Bass Drop', hint: 'Return to E4' },
      { midi: 60, phrase: '2 · G# Bass Drop', hint: 'Touch C4' },
      { midi: 55, phrase: '3 · C/G Climb', hint: 'Step down to G3' },
      { midi: 72, phrase: '3 · C/G Climb', hint: 'Reach C5' },
      { midi: 64, phrase: '3 · C/G Climb', hint: 'Back down to E4' },
      { midi: 60, phrase: '3 · C/G Climb', hint: 'Hit C4' },
      { midi: 54, phrase: '4 · D/F# Turn', hint: 'Step down to F#3' },
      { midi: 62, phrase: '4 · D/F# Turn', hint: 'Up to D4' },
      { midi: 66, phrase: '4 · D/F# Turn', hint: 'Touch F#4' },
      { midi: 69, phrase: '4 · D/F# Turn', hint: 'Peak at A4' },
      { midi: 53, phrase: '5 · Fmaj7 Landing', hint: 'Resolve to F3' },
      { midi: 64, phrase: '5 · Fmaj7 Landing', hint: 'Finish brightly on E4' },
    ],
    phrases: [
      {
        title: '1. Am Arpeggio',
        notes: 'A3 → C4 → E4 → A4',
        tip: 'Climb evenly from A3 up an octave.',
      },
      {
        title: '2. G# Bass Drop',
        notes: 'G#3 → B4 → E4 → C4',
        tip: 'Walk the bass note down 1 half-step to G#3, then reach up to B4.',
      },
      {
        title: '3. C/G Climb',
        notes: 'G3 → C5 → E4 → C4',
        tip: 'Another 1-step bass drop to G3, paired with high C5.',
      },
      {
        title: '4. D/F# & Fmaj7 Landing',
        notes: 'F#3 → D4 → F#4 → A4 → F3 → E4',
        tip: 'Let the cathedral reverb carry the final F3 → E4 landing.',
      },
    ],
  },
  {
    id: 'bohemian-rhapsody',
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    shortTitle: 'Bohemian Rhapsody',
    registrationLabel: "Grand Cathedral (16' + 8' + Vox + Mixture)",
    tip: 'Use the black keys Bb (A#3 / A#4) and Eb (D#4)! Press LATCH CHORD if you want to hold the whole Bb chord together.',
    controls: {
      stops: {
        subbass16: true,
        principal8: true,
        voxHumana8: true,
        octave4: true,
        nazard223: false,
        mixture4: true,
        trumpet8: false,
      },
      swell: 0.88,
      reverb: 0.78,
      tremulant: 0.38,
      drive: 0.18,
    },
    demoEvents: [
      // Bb ballad piano motif
      { timeMs: 0, durationMs: 1650, midi: 46, isPedal: true },
      { timeMs: 0, durationMs: 300, midi: 58 },
      { timeMs: 280, durationMs: 280, midi: 65 },
      { timeMs: 560, durationMs: 280, midi: 67 },
      { timeMs: 840, durationMs: 360, midi: 70 },
      { timeMs: 1200, durationMs: 280, midi: 67 },
      { timeMs: 1460, durationMs: 280, midi: 65 },
      // Gm
      { timeMs: 1760, durationMs: 1650, midi: 43, isPedal: true },
      { timeMs: 1760, durationMs: 300, midi: 55 },
      { timeMs: 2040, durationMs: 280, midi: 62 },
      { timeMs: 2320, durationMs: 280, midi: 67 },
      { timeMs: 2600, durationMs: 360, midi: 70 },
      { timeMs: 2960, durationMs: 280, midi: 67 },
      { timeMs: 3220, durationMs: 280, midi: 62 },
      // Cm -> F7 "Mama..."
      { timeMs: 3520, durationMs: 1200, midi: 48, isPedal: true },
      { timeMs: 3520, durationMs: 280, midi: 60 },
      { timeMs: 3800, durationMs: 280, midi: 63 },
      { timeMs: 4080, durationMs: 340, midi: 67 },
      { timeMs: 4420, durationMs: 420, midi: 72 },
      // F7 dramatic ending
      { timeMs: 4900, durationMs: 1500, midi: 41, isPedal: true },
      { timeMs: 4900, durationMs: 1400, midi: 53 },
      { timeMs: 4900, durationMs: 1400, midi: 57 },
      { timeMs: 4900, durationMs: 1400, midi: 60 },
      { timeMs: 4900, durationMs: 1400, midi: 63 },
      { timeMs: 5400, durationMs: 900, midi: 70 },
    ],
    tutorSteps: [
      { midi: 58, phrase: '1 · Bb Ballad Motif', hint: 'Start on A#3 (Bb3)' },
      { midi: 65, phrase: '1 · Bb Ballad Motif', hint: 'Jump up to F4' },
      { midi: 67, phrase: '1 · Bb Ballad Motif', hint: 'Step to G4' },
      { midi: 70, phrase: '1 · Bb Ballad Motif', hint: 'Peak on A#4 (Bb4)' },
      { midi: 67, phrase: '1 · Bb Ballad Motif', hint: 'Back down to G4' },
      { midi: 65, phrase: '1 · Bb Ballad Motif', hint: 'Return to F4' },
      { midi: 55, phrase: '2 · G Minor Turn', hint: 'Drop to G3' },
      { midi: 62, phrase: '2 · G Minor Turn', hint: 'Step up to D4' },
      { midi: 67, phrase: '2 · G Minor Turn', hint: 'Touch G4' },
      { midi: 70, phrase: '2 · G Minor Turn', hint: 'Hit A#4 (Bb4)' },
      { midi: 67, phrase: '2 · G Minor Turn', hint: 'Come back to G4' },
      { midi: 62, phrase: '2 · G Minor Turn', hint: 'Land on D4' },
      { midi: 60, phrase: '3 · "Mama..." Build', hint: 'Start on C4' },
      { midi: 63, phrase: '3 · "Mama..." Build', hint: 'Black key D#4 (Eb4)' },
      { midi: 67, phrase: '3 · "Mama..." Build', hint: 'Climb to G4' },
      { midi: 72, phrase: '3 · "Mama..." Build', hint: 'Soar to C5' },
      { midi: 70, phrase: '4 · Opera Landing', hint: 'Resolve dramatically on A#4 (Bb4)' },
    ],
    phrases: [
      {
        title: '1. Bb Ballad Motif',
        notes: 'A#3 → F4 → G4 → A#4 → G4 → F4',
        tip: 'Note: A# on the black keys is the same key as Bb!',
      },
      {
        title: '2. G Minor Turn',
        notes: 'G3 → D4 → G4 → A#4 → G4 → D4',
        tip: 'Notice the upper melody repeats while the left hand moves from Bb to G.',
      },
      {
        title: '3. Cm7 → F7 Dramatic Build',
        notes: 'C4 → D#4 → G4 → C5 → A#4',
        tip: 'Hold the final A#4 with high REVERB for pure Queen drama.',
      },
    ],
  },
  {
    id: 'hotel-california',
    title: 'Hotel California',
    artist: 'Eagles',
    shortTitle: 'Hotel California',
    registrationLabel: "16' Subbass + 8' Principal + 8' Vox + Trem",
    tip: 'Classic 8-chord desert arpeggio! Each group starts low and rises in a steady triangle.',
    controls: {
      stops: {
        subbass16: true,
        principal8: true,
        voxHumana8: true,
        octave4: false,
        nazard223: true,
        mixture4: false,
        trumpet8: false,
      },
      swell: 0.84,
      reverb: 0.74,
      tremulant: 0.56,
      drive: 0.24,
    },
    demoEvents: [
      // Bm
      { timeMs: 0, durationMs: 1150, midi: 47, isPedal: true },
      { timeMs: 0, durationMs: 280, midi: 59 },
      { timeMs: 280, durationMs: 280, midi: 66 },
      { timeMs: 560, durationMs: 280, midi: 71 },
      { timeMs: 840, durationMs: 320, midi: 74 },
      // F#
      { timeMs: 1200, durationMs: 1150, midi: 46, isPedal: true },
      { timeMs: 1200, durationMs: 280, midi: 58 },
      { timeMs: 1480, durationMs: 280, midi: 66 },
      { timeMs: 1760, durationMs: 280, midi: 70 },
      { timeMs: 2040, durationMs: 320, midi: 73 },
      // A
      { timeMs: 2400, durationMs: 1150, midi: 45, isPedal: true },
      { timeMs: 2400, durationMs: 280, midi: 57 },
      { timeMs: 2680, durationMs: 280, midi: 64 },
      { timeMs: 2960, durationMs: 280, midi: 69 },
      { timeMs: 3240, durationMs: 320, midi: 73 },
      // E
      { timeMs: 3600, durationMs: 1150, midi: 44, isPedal: true },
      { timeMs: 3600, durationMs: 280, midi: 56 },
      { timeMs: 3880, durationMs: 280, midi: 64 },
      { timeMs: 4160, durationMs: 280, midi: 68 },
      { timeMs: 4440, durationMs: 320, midi: 71 },
      // G -> D
      { timeMs: 4800, durationMs: 950, midi: 43, isPedal: true },
      { timeMs: 4800, durationMs: 260, midi: 55 },
      { timeMs: 5060, durationMs: 260, midi: 62 },
      { timeMs: 5320, durationMs: 420, midi: 67 },
      { timeMs: 5780, durationMs: 1200, midi: 42, isPedal: true },
      { timeMs: 5780, durationMs: 280, midi: 54 },
      { timeMs: 6060, durationMs: 280, midi: 62 },
      { timeMs: 6340, durationMs: 750, midi: 66 },
    ],
    tutorSteps: [
      { midi: 59, phrase: '1 · Bm Chord', hint: 'Root on B3' },
      { midi: 66, phrase: '1 · Bm Chord', hint: 'Fifth F#4' },
      { midi: 71, phrase: '1 · Bm Chord', hint: 'Octave B4' },
      { midi: 74, phrase: '1 · Bm Chord', hint: 'Minor 3rd D5' },
      { midi: 58, phrase: '2 · F#/A# Chord', hint: 'Step down to A#3' },
      { midi: 66, phrase: '2 · F#/A# Chord', hint: 'Up to F#4' },
      { midi: 70, phrase: '2 · F#/A# Chord', hint: 'Hit A#4' },
      { midi: 73, phrase: '2 · F#/A# Chord', hint: 'Climb to C#5' },
      { midi: 57, phrase: '3 · A Chord', hint: 'Step down to A3' },
      { midi: 64, phrase: '3 · A Chord', hint: 'Up to E4' },
      { midi: 69, phrase: '3 · A Chord', hint: 'Octave A4' },
      { midi: 73, phrase: '3 · A Chord', hint: 'Major 3rd C#5' },
      { midi: 56, phrase: '4 · E/G# Chord', hint: 'Step down to G#3' },
      { midi: 64, phrase: '4 · E/G# Chord', hint: 'Touch E4' },
      { midi: 68, phrase: '4 · E/G# Chord', hint: 'Hit G#4' },
      { midi: 71, phrase: '4 · E/G# Chord', hint: 'Ring out on B4' },
    ],
    phrases: [
      {
        title: '1. Bm → F#/A#',
        notes: 'B3 → F#4 → B4 → D5  |  A#3 → F#4 → A#4 → C#5',
        tip: 'Keep a steady 1-2-3-4 pulse as you step from B3 down to A#3.',
      },
      {
        title: '2. A → E/G#',
        notes: 'A3 → E4 → A4 → C#5  |  G#3 → E4 → G#4 → B4',
        tip: 'Same climbing shape, shifted down one step each bar.',
      },
      {
        title: '3. Bonus Ending (G → D → Em → F#)',
        notes: 'G3–D4–G4 → F#3–D4–F#4 → E3–B3–E4 → F#3–C#4–F#4',
        tip: 'Try playing this second half freely once you nail the first 4 chords!',
      },
    ],
  },
  {
    id: 'sweet-child',
    title: "Sweet Child O' Mine",
    artist: "Guns N' Roses",
    shortTitle: "Sweet Child O' Mine",
    registrationLabel: "Ziggy Overdrive (8' Trumpet + 4' Octave + Drive)",
    tip: 'Only the VERY FIRST note of each 8-note loop changes (D4 → E4 → G4)! The upper 7 notes stay identical.',
    controls: {
      stops: {
        subbass16: false,
        principal8: true,
        voxHumana8: false,
        octave4: true,
        nazard223: true,
        mixture4: false,
        trumpet8: true,
      },
      swell: 0.94,
      reverb: 0.45,
      tremulant: 0.16,
      drive: 0.72,
    },
    demoEvents: [
      // Bar 1: D4 root
      { timeMs: 0, durationMs: 1800, midi: 38, isPedal: true },
      { timeMs: 0, durationMs: 210, midi: 62 },
      { timeMs: 220, durationMs: 210, midi: 74 },
      { timeMs: 440, durationMs: 210, midi: 69 },
      { timeMs: 660, durationMs: 210, midi: 67 },
      { timeMs: 880, durationMs: 210, midi: 79 },
      { timeMs: 1100, durationMs: 210, midi: 69 },
      { timeMs: 1320, durationMs: 210, midi: 78 },
      { timeMs: 1540, durationMs: 210, midi: 69 },
      // Bar 2: E4 root
      { timeMs: 1820, durationMs: 1800, midi: 40, isPedal: true },
      { timeMs: 1820, durationMs: 210, midi: 64 },
      { timeMs: 2040, durationMs: 210, midi: 74 },
      { timeMs: 2260, durationMs: 210, midi: 69 },
      { timeMs: 2480, durationMs: 210, midi: 67 },
      { timeMs: 2700, durationMs: 210, midi: 79 },
      { timeMs: 2920, durationMs: 210, midi: 69 },
      { timeMs: 3140, durationMs: 210, midi: 78 },
      { timeMs: 3360, durationMs: 210, midi: 69 },
      // Bar 3: G4 root
      { timeMs: 3640, durationMs: 1800, midi: 43, isPedal: true },
      { timeMs: 3640, durationMs: 210, midi: 67 },
      { timeMs: 3860, durationMs: 210, midi: 74 },
      { timeMs: 4080, durationMs: 210, midi: 69 },
      { timeMs: 4300, durationMs: 210, midi: 67 },
      { timeMs: 4520, durationMs: 210, midi: 79 },
      { timeMs: 4740, durationMs: 210, midi: 69 },
      { timeMs: 4960, durationMs: 210, midi: 78 },
      { timeMs: 5180, durationMs: 210, midi: 69 },
      // Final D resolution
      { timeMs: 5460, durationMs: 950, midi: 38, isPedal: true },
      { timeMs: 5460, durationMs: 850, midi: 62 },
      { timeMs: 5460, durationMs: 850, midi: 69 },
      { timeMs: 5460, durationMs: 850, midi: 74 },
    ],
    tutorSteps: [
      { midi: 62, phrase: '1 · D Loop', hint: 'Root D4' },
      { midi: 74, phrase: '1 · D Loop', hint: 'Octave up to D5' },
      { midi: 69, phrase: '1 · D Loop', hint: 'Drop to A4' },
      { midi: 67, phrase: '1 · D Loop', hint: 'Step to G4' },
      { midi: 79, phrase: '1 · D Loop', hint: 'Top key G5!' },
      { midi: 69, phrase: '1 · D Loop', hint: 'Back to A4' },
      { midi: 78, phrase: '1 · D Loop', hint: 'Black key F#5' },
      { midi: 69, phrase: '1 · D Loop', hint: 'Bounce off A4' },
      { midi: 64, phrase: '2 · E Loop', hint: 'New root E4!' },
      { midi: 74, phrase: '2 · E Loop', hint: 'Same pattern: D5' },
      { midi: 69, phrase: '2 · E Loop', hint: 'A4' },
      { midi: 67, phrase: '2 · E Loop', hint: 'G4' },
      { midi: 79, phrase: '2 · E Loop', hint: 'Top key G5' },
      { midi: 69, phrase: '2 · E Loop', hint: 'A4' },
      { midi: 78, phrase: '2 · E Loop', hint: 'F#5' },
      { midi: 69, phrase: '2 · E Loop', hint: 'A4' },
    ],
    phrases: [
      {
        title: '1. D Pattern',
        notes: 'D4 → D5 → A4 → G4 → G5 → A4 → F#5 → A4',
        tip: 'Notice A4 acts like a trampoline between all the high notes!',
      },
      {
        title: '2. E Pattern',
        notes: 'E4 → D5 → A4 → G4 → G5 → A4 → F#5 → A4',
        tip: 'Only the very first note moves up to E4; the rest is identical.',
      },
      {
        title: '3. G Pattern & D Finale',
        notes: 'G4 → D5 → A4 → G4 → G5 → A4 → F#5 → A4  (then D4)',
        tip: 'Crank DRIVE past 70% for full glam-metal organ lead!',
      },
    ],
  },
  {
    id: 'teen-spirit',
    title: 'Smells Like Teen Spirit',
    artist: 'Nirvana',
    shortTitle: 'Smells Like Teen Spirit',
    registrationLabel: "Arena Tutti! (All Stops + 80% Grunge Drive)",
    tip: 'Punchy 4-chord stomp (F → Bb → Ab → Db) followed by the famous 5-note vocal hook!',
    controls: {
      stops: {
        subbass16: true,
        principal8: true,
        voxHumana8: false,
        octave4: true,
        nazard223: true,
        mixture4: true,
        trumpet8: true,
      },
      swell: 1,
      reverb: 0.42,
      tremulant: 0.12,
      drive: 0.84,
    },
    demoEvents: [
      // F5 stomp
      { timeMs: 0, durationMs: 420, midi: 41, isPedal: true },
      { timeMs: 0, durationMs: 180, midi: 53 },
      { timeMs: 0, durationMs: 180, midi: 60 },
      { timeMs: 220, durationMs: 170, midi: 53 },
      { timeMs: 220, durationMs: 170, midi: 60 },
      { timeMs: 430, durationMs: 210, midi: 53 },
      { timeMs: 430, durationMs: 210, midi: 60 },
      // Bb5
      { timeMs: 740, durationMs: 520, midi: 46, isPedal: true },
      { timeMs: 740, durationMs: 210, midi: 58 },
      { timeMs: 740, durationMs: 210, midi: 65 },
      { timeMs: 990, durationMs: 280, midi: 58 },
      { timeMs: 990, durationMs: 280, midi: 65 },
      // Ab5
      { timeMs: 1420, durationMs: 580, midi: 44, isPedal: true },
      { timeMs: 1420, durationMs: 180, midi: 56 },
      { timeMs: 1420, durationMs: 180, midi: 63 },
      { timeMs: 1640, durationMs: 170, midi: 56 },
      { timeMs: 1640, durationMs: 170, midi: 63 },
      { timeMs: 1850, durationMs: 210, midi: 56 },
      { timeMs: 1850, durationMs: 210, midi: 63 },
      // Db5
      { timeMs: 2160, durationMs: 620, midi: 37, isPedal: true },
      { timeMs: 2160, durationMs: 220, midi: 61 },
      { timeMs: 2160, durationMs: 220, midi: 68 },
      { timeMs: 2420, durationMs: 360, midi: 61 },
      { timeMs: 2420, durationMs: 360, midi: 68 },
      // Chorus vocal hook
      { timeMs: 2920, durationMs: 260, midi: 72 },
      { timeMs: 3200, durationMs: 260, midi: 70 },
      { timeMs: 3480, durationMs: 260, midi: 68 },
      { timeMs: 3760, durationMs: 260, midi: 67 },
      { timeMs: 4040, durationMs: 720, midi: 41, isPedal: true },
      { timeMs: 4040, durationMs: 720, midi: 65 },
    ],
    tutorSteps: [
      { midi: 53, phrase: '1 · F Stomp', hint: 'Punch F3 (1)' },
      { midi: 53, phrase: '1 · F Stomp', hint: 'Punch F3 (2)' },
      { midi: 53, phrase: '1 · F Stomp', hint: 'Punch F3 (3)' },
      { midi: 58, phrase: '2 · Bb Hit', hint: 'Jump to black key A#3 (1)' },
      { midi: 58, phrase: '2 · Bb Hit', hint: 'Hit A#3 again (2)' },
      { midi: 56, phrase: '3 · Ab Stomp', hint: 'Slide to G#3 (1)' },
      { midi: 56, phrase: '3 · Ab Stomp', hint: 'Hit G#3 (2)' },
      { midi: 56, phrase: '3 · Ab Stomp', hint: 'Hit G#3 (3)' },
      { midi: 61, phrase: '4 · Db Hit', hint: 'Black key C#4 (1)' },
      { midi: 61, phrase: '4 · Db Hit', hint: 'Hit C#4 again (2)' },
      { midi: 72, phrase: '5 · Chorus Hook', hint: 'Walk down: C5' },
      { midi: 70, phrase: '5 · Chorus Hook', hint: 'A#4 (Bb4)' },
      { midi: 68, phrase: '5 · Chorus Hook', hint: 'G#4 (Ab4)' },
      { midi: 67, phrase: '5 · Chorus Hook', hint: 'G4' },
      { midi: 65, phrase: '5 · Chorus Hook', hint: 'Slam down on F4!' },
    ],
    phrases: [
      {
        title: '1. The 4-Chord Power Riff',
        notes: 'F3 (×3) → A#3 (×2) → G#3 (×3) → C#4 (×2)',
        tip: 'For huge grunge chords, hold the matching 5th above (F3+C4, A#3+F4, G#3+D#4, C#4+G#4)!',
      },
      {
        title: '2. Vocal Hook Walk-Down',
        notes: 'C5 → A#4 → G#4 → G4 → F4',
        tip: 'Walk straight down 5 notes in F minor — instant stadium anthem.',
      },
    ],
  },
] as const;

export function formatStepNote(step: TutorStep): string {
  return `${midiToNoteName(step.midi)}${step.isPedal ? ' (Pedal)' : ''}`;
}
