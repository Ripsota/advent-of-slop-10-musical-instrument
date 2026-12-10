export type StopId =
  | 'subbass16'
  | 'principal8'
  | 'voxHumana8'
  | 'octave4'
  | 'nazard223'
  | 'mixture4'
  | 'trumpet8';

export interface StopDefinition {
  id: StopId;
  footage: string;
  name: string;
  shortLabel: string;
  accent: 'gold' | 'magenta' | 'cyan';
  description: string;
}

export const STOPS: readonly StopDefinition[] = [
  {
    id: 'subbass16',
    footage: "16'",
    name: 'Subbass',
    shortLabel: "16' SUBBASS",
    accent: 'magenta',
    description: 'Deep sub-octave cathedral foundation',
  },
  {
    id: 'principal8',
    footage: "8'",
    name: 'Principal',
    shortLabel: "8' PRINCIPAL",
    accent: 'gold',
    description: 'Bold flagship diapason pipe voice',
  },
  {
    id: 'voxHumana8',
    footage: "8'",
    name: 'Vox Choir',
    shortLabel: "8' VOX",
    accent: 'cyan',
    description: 'Lush detuned glam-choir reed',
  },
  {
    id: 'octave4',
    footage: "4'",
    name: 'Octave',
    shortLabel: "4' OCTAVE",
    accent: 'gold',
    description: 'Bright upper-octave harmonic lift',
  },
  {
    id: 'nazard223',
    footage: "2⅔'",
    name: 'Nazard',
    shortLabel: "2⅔' NAZARD",
    accent: 'magenta',
    description: 'Third-harmonic rock-organ snarl',
  },
  {
    id: 'mixture4',
    footage: 'IV',
    name: 'Mixture',
    shortLabel: 'IV MIXTURE',
    accent: 'cyan',
    description: 'Sparkling high cathedral crown',
  },
  {
    id: 'trumpet8',
    footage: "8'",
    name: 'Trumpet',
    shortLabel: "8' TRUMPET",
    accent: 'magenta',
    description: 'Blazing stadium brass reed',
  },
] as const;

export interface OrganControlsState {
  stops: Record<StopId, boolean>;
  swell: number; // 0..1
  reverb: number; // 0..1
  tremulant: number; // 0..1
  drive: number; // 0..1
}

export interface OrganPreset {
  id: string;
  name: string;
  subtitle: string;
  state: OrganControlsState;
}

export const PRESETS: readonly OrganPreset[] = [
  {
    id: 'bohemian',
    name: 'Bohemian Cathedral',
    subtitle: 'Grand opera chorus + stadium reverb',
    state: {
      stops: {
        subbass16: true,
        principal8: true,
        voxHumana8: true,
        octave4: true,
        nazard223: false,
        mixture4: true,
        trumpet8: false,
      },
      swell: 0.85,
      reverb: 0.72,
      tremulant: 0.35,
      drive: 0.16,
    },
  },
  {
    id: 'ziggy',
    name: 'Ziggy Overdrive',
    subtitle: 'Snarling trumpet + nazard rock bite',
    state: {
      stops: {
        subbass16: false,
        principal8: true,
        voxHumana8: false,
        octave4: true,
        nazard223: true,
        mixture4: false,
        trumpet8: true,
      },
      swell: 0.92,
      reverb: 0.42,
      tremulant: 0.22,
      drive: 0.78,
    },
  },
  {
    id: 'velvet',
    name: 'Velvet Starlight',
    subtitle: 'Shimmering vox tremulant ballad',
    state: {
      stops: {
        subbass16: true,
        principal8: false,
        voxHumana8: true,
        octave4: false,
        nazard223: true,
        mixture4: false,
        trumpet8: false,
      },
      swell: 0.68,
      reverb: 0.82,
      tremulant: 0.74,
      drive: 0.1,
    },
  },
  {
    id: 'arena',
    name: 'Arena Tutti!',
    subtitle: 'Every pipe wide open + glam pyro',
    state: {
      stops: {
        subbass16: true,
        principal8: true,
        voxHumana8: true,
        octave4: true,
        nazard223: true,
        mixture4: true,
        trumpet8: true,
      },
      swell: 1,
      reverb: 0.65,
      tremulant: 0.3,
      drive: 0.56,
    },
  },
] as const;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteName(midi: number): string {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12] ?? 'C';
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

export function isBlackKey(midi: number): boolean {
  const semitone = ((midi % 12) + 12) % 12;
  return semitone === 1 || semitone === 3 || semitone === 6 || semitone === 8 || semitone === 10;
}
