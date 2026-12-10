export interface RiffEvent {
  timeMs: number;
  durationMs: number;
  midi: number;
  isPedal?: boolean;
}

export interface DemoRiff {
  id: string;
  name: string;
  presetId: string;
  events: RiffEvent[];
}

export const DEMO_RIFFS: readonly DemoRiff[] = [
  {
    id: 'toccata-glam',
    name: 'Toccata in Glam',
    presetId: 'arena',
    events: [
      // Iconic mordent opening
      { timeMs: 0, durationMs: 110, midi: 69 },
      { timeMs: 120, durationMs: 110, midi: 67 },
      { timeMs: 240, durationMs: 650, midi: 69 },
      { timeMs: 950, durationMs: 120, midi: 67 },
      { timeMs: 1080, durationMs: 120, midi: 65 },
      { timeMs: 1210, durationMs: 120, midi: 64 },
      { timeMs: 1340, durationMs: 140, midi: 62 },
      { timeMs: 1500, durationMs: 220, midi: 61 },
      { timeMs: 1750, durationMs: 560, midi: 62 },
      // Pedal thunder + glam power chords
      { timeMs: 2400, durationMs: 900, midi: 38, isPedal: true },
      { timeMs: 2400, durationMs: 380, midi: 50 },
      { timeMs: 2400, durationMs: 380, midi: 57 },
      { timeMs: 2400, durationMs: 380, midi: 62 },
      { timeMs: 2840, durationMs: 200, midi: 50 },
      { timeMs: 2840, durationMs: 200, midi: 57 },
      { timeMs: 2840, durationMs: 200, midi: 62 },
      { timeMs: 3100, durationMs: 420, midi: 48 },
      { timeMs: 3100, durationMs: 420, midi: 55 },
      { timeMs: 3100, durationMs: 420, midi: 60 },
      { timeMs: 3580, durationMs: 750, midi: 34, isPedal: true },
      { timeMs: 3580, durationMs: 750, midi: 46 },
      { timeMs: 3580, durationMs: 750, midi: 53 },
      { timeMs: 3580, durationMs: 750, midi: 58 },
      { timeMs: 4400, durationMs: 980, midi: 33, isPedal: true },
      { timeMs: 4400, durationMs: 980, midi: 45 },
      { timeMs: 4400, durationMs: 980, midi: 52 },
      { timeMs: 4400, durationMs: 980, midi: 57 },
      { timeMs: 4400, durationMs: 980, midi: 61 },
    ],
  },
  {
    id: 'starlight-fanfare',
    name: 'Starlight Fanfare',
    presetId: 'bohemian',
    events: [
      // Theatrical glam ballad chords
      { timeMs: 0, durationMs: 850, midi: 36, isPedal: true },
      { timeMs: 0, durationMs: 850, midi: 48 },
      { timeMs: 0, durationMs: 850, midi: 55 },
      { timeMs: 0, durationMs: 850, midi: 60 },
      { timeMs: 0, durationMs: 850, midi: 64 },
      { timeMs: 420, durationMs: 430, midi: 67 },
      { timeMs: 920, durationMs: 850, midi: 33, isPedal: true },
      { timeMs: 920, durationMs: 850, midi: 52 },
      { timeMs: 920, durationMs: 850, midi: 57 },
      { timeMs: 920, durationMs: 850, midi: 60 },
      { timeMs: 920, durationMs: 850, midi: 64 },
      { timeMs: 1840, durationMs: 750, midi: 29, isPedal: true },
      { timeMs: 1840, durationMs: 750, midi: 53 },
      { timeMs: 1840, durationMs: 750, midi: 57 },
      { timeMs: 1840, durationMs: 750, midi: 60 },
      { timeMs: 1840, durationMs: 750, midi: 65 },
      { timeMs: 2660, durationMs: 420, midi: 31, isPedal: true },
      { timeMs: 2660, durationMs: 420, midi: 55 },
      { timeMs: 2660, durationMs: 420, midi: 60 },
      { timeMs: 2660, durationMs: 420, midi: 62 },
      { timeMs: 3140, durationMs: 520, midi: 55 },
      { timeMs: 3140, durationMs: 520, midi: 59 },
      { timeMs: 3140, durationMs: 520, midi: 62 },
      { timeMs: 3740, durationMs: 1100, midi: 36, isPedal: true },
      { timeMs: 3740, durationMs: 1100, midi: 48 },
      { timeMs: 3740, durationMs: 1100, midi: 55 },
      { timeMs: 3740, durationMs: 1100, midi: 60 },
      { timeMs: 3740, durationMs: 1100, midi: 64 },
      { timeMs: 3740, durationMs: 1100, midi: 72 },
    ],
  },
  {
    id: 'velvet-thunder',
    name: 'Velvet Thunder',
    presetId: 'ziggy',
    events: [
      { timeMs: 0, durationMs: 300, midi: 28, isPedal: true },
      { timeMs: 0, durationMs: 280, midi: 52 },
      { timeMs: 0, durationMs: 280, midi: 59 },
      { timeMs: 340, durationMs: 170, midi: 64 },
      { timeMs: 530, durationMs: 260, midi: 67 },
      { timeMs: 840, durationMs: 280, midi: 28, isPedal: true },
      { timeMs: 840, durationMs: 240, midi: 52 },
      { timeMs: 840, durationMs: 240, midi: 59 },
      { timeMs: 1140, durationMs: 220, midi: 62 },
      { timeMs: 1400, durationMs: 480, midi: 64 },
      { timeMs: 1960, durationMs: 300, midi: 31, isPedal: true },
      { timeMs: 1960, durationMs: 280, midi: 55 },
      { timeMs: 1960, durationMs: 280, midi: 62 },
      { timeMs: 2300, durationMs: 260, midi: 67 },
      { timeMs: 2620, durationMs: 320, midi: 33, isPedal: true },
      { timeMs: 2620, durationMs: 320, midi: 57 },
      { timeMs: 2620, durationMs: 320, midi: 64 },
      { timeMs: 2980, durationMs: 240, midi: 69 },
      { timeMs: 3260, durationMs: 820, midi: 28, isPedal: true },
      { timeMs: 3260, durationMs: 820, midi: 52 },
      { timeMs: 3260, durationMs: 820, midi: 59 },
      { timeMs: 3260, durationMs: 820, midi: 64 },
      { timeMs: 3260, durationMs: 820, midi: 71 },
    ],
  },
] as const;
