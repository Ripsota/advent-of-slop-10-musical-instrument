import { midiToNoteName } from '../audio/presets';

export interface PipeCallbacks {
  onPipeDown: (midi: number, pointerId: number) => void;
  onPipeUp: (midi: number, pointerId: number) => void;
  onPipeIgnite: (clientX: number, clientY: number, accent: 'gold' | 'magenta' | 'cyan') => void;
}

interface PipeSpec {
  index: number;
  midi: number;
  heightPct: number;
  finish: 'gold' | 'chrome' | 'magenta';
  accent: 'gold' | 'magenta' | 'cyan';
  el: HTMLElement;
  mouthEl: HTMLElement;
}

// 29 pipes arranged in classic symmetrical cathedral towers + center crown
const PIPE_LAYOUT: readonly { midi: number; heightPct: number; finish: 'gold' | 'chrome' | 'magenta' }[] = [
  { midi: 36, heightPct: 95, finish: 'gold' },
  { midi: 38, heightPct: 87, finish: 'chrome' },
  { midi: 40, heightPct: 79, finish: 'chrome' },
  { midi: 41, heightPct: 72, finish: 'magenta' },
  { midi: 43, heightPct: 65, finish: 'chrome' },
  { midi: 45, heightPct: 58, finish: 'gold' },
  { midi: 47, heightPct: 52, finish: 'chrome' },
  { midi: 48, heightPct: 48, finish: 'chrome' },
  { midi: 50, heightPct: 54, finish: 'magenta' },
  { midi: 52, heightPct: 60, finish: 'chrome' },
  { midi: 53, heightPct: 66, finish: 'gold' },
  { midi: 55, heightPct: 74, finish: 'chrome' },
  { midi: 57, heightPct: 82, finish: 'magenta' },
  { midi: 59, heightPct: 91, finish: 'chrome' },
  { midi: 60, heightPct: 100, finish: 'gold' }, // Center Crown Pipe
  { midi: 62, heightPct: 91, finish: 'chrome' },
  { midi: 64, heightPct: 82, finish: 'magenta' },
  { midi: 65, heightPct: 74, finish: 'chrome' },
  { midi: 67, heightPct: 66, finish: 'gold' },
  { midi: 69, heightPct: 60, finish: 'chrome' },
  { midi: 71, heightPct: 54, finish: 'magenta' },
  { midi: 72, heightPct: 48, finish: 'chrome' },
  { midi: 74, heightPct: 52, finish: 'chrome' },
  { midi: 76, heightPct: 58, finish: 'gold' },
  { midi: 77, heightPct: 65, finish: 'chrome' },
  { midi: 79, heightPct: 72, finish: 'magenta' },
  { midi: 81, heightPct: 79, finish: 'chrome' },
  { midi: 83, heightPct: 87, finish: 'chrome' },
  { midi: 84, heightPct: 95, finish: 'gold' },
];

export class PipesView {
  private container: HTMLElement;
  private pipes: PipeSpec[] = [];
  private activeCountByPipe = new Map<number, number>();
  private pointerPipeMap = new Map<number, number>();
  private callbacks: PipeCallbacks;

  constructor(container: HTMLElement, callbacks: PipeCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.render();
    this.bindPointerEvents();
  }

  private render(): void {
    this.container.innerHTML = '';
    const rack = document.createElement('div');
    rack.className = 'pipes-rack';
    rack.setAttribute('aria-label', 'Interactive glam organ pipes');

    const accents: readonly ('gold' | 'magenta' | 'cyan')[] = ['gold', 'magenta', 'cyan'];

    this.pipes = PIPE_LAYOUT.map((spec, index) => {
      const pipe = document.createElement('div');
      pipe.className = `organ-pipe finish-${spec.finish}`;
      pipe.style.setProperty('--pipe-h', `${spec.heightPct}%`);
      pipe.dataset.pipeIndex = String(index);
      pipe.dataset.midi = String(spec.midi);
      pipe.title = `${midiToNoteName(spec.midi)} Pipe`;

      const crown = document.createElement('div');
      crown.className = 'pipe-crown';

      const body = document.createElement('div');
      body.className = 'pipe-body';

      const band = document.createElement('div');
      band.className = 'pipe-band';
      body.appendChild(band);

      const mouth = document.createElement('div');
      mouth.className = 'pipe-mouth';

      const foot = document.createElement('div');
      foot.className = 'pipe-foot';

      pipe.append(crown, body, mouth, foot);
      rack.appendChild(pipe);

      return {
        index,
        midi: spec.midi,
        heightPct: spec.heightPct,
        finish: spec.finish,
        accent: accents[index % accents.length] ?? 'gold',
        el: pipe,
        mouthEl: mouth,
      };
    });

    this.container.appendChild(rack);
  }

  private pipeFromPoint(x: number, y: number): PipeSpec | null {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    const pipeEl = el.closest<HTMLElement>('.organ-pipe');
    if (!pipeEl) return null;
    const idx = Number(pipeEl.dataset.pipeIndex);
    return this.pipes[idx] ?? null;
  }

  private bindPointerEvents(): void {
    this.container.addEventListener('pointerdown', (e) => {
      const pipe = this.pipeFromPoint(e.clientX, e.clientY);
      if (!pipe) return;
      e.preventDefault();
      try {
        this.container.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      this.pointerPipeMap.set(e.pointerId, pipe.midi);
      this.callbacks.onPipeDown(pipe.midi, e.pointerId);
    });

    this.container.addEventListener('pointermove', (e) => {
      const prevMidi = this.pointerPipeMap.get(e.pointerId);
      if (prevMidi === undefined) return;
      const pipe = this.pipeFromPoint(e.clientX, e.clientY);
      if (!pipe || pipe.midi === prevMidi) return;
      this.callbacks.onPipeUp(prevMidi, e.pointerId);
      this.pointerPipeMap.set(e.pointerId, pipe.midi);
      this.callbacks.onPipeDown(pipe.midi, e.pointerId);
    });

    const releasePointer = (e: PointerEvent): void => {
      const prevMidi = this.pointerPipeMap.get(e.pointerId);
      if (prevMidi === undefined) return;
      this.pointerPipeMap.delete(e.pointerId);
      this.callbacks.onPipeUp(prevMidi, e.pointerId);
    };

    this.container.addEventListener('pointerup', releasePointer);
    this.container.addEventListener('pointercancel', releasePointer);
  }

  private findClosestPipeIndices(midi: number): number[] {
    // Prefer exact MIDI match; otherwise match same pitch class for symmetrical glow
    const exact = this.pipes.filter((p) => p.midi === midi).map((p) => p.index);
    if (exact.length > 0) return exact;

    const pc = ((midi % 12) + 12) % 12;
    let bestIdx = 0;
    let bestScore = Number.POSITIVE_INFINITY;
    for (const p of this.pipes) {
      const pPc = ((p.midi % 12) + 12) % 12;
      const pcDist = Math.min(Math.abs(pPc - pc), 12 - Math.abs(pPc - pc));
      const octDist = Math.abs(p.midi - midi) * 0.15;
      const score = pcDist * 10 + octDist;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = p.index;
      }
    }
    return [bestIdx];
  }

  public setNoteActive(midi: number, active: boolean): void {
    const indices = this.findClosestPipeIndices(midi);
    for (const idx of indices) {
      const pipe = this.pipes[idx];
      if (!pipe) continue;
      const prev = this.activeCountByPipe.get(idx) ?? 0;
      const next = Math.max(0, prev + (active ? 1 : -1));
      this.activeCountByPipe.set(idx, next);

      if (next > 0) {
        pipe.el.classList.add('is-active');
        if (active) {
          const rect = pipe.mouthEl.getBoundingClientRect();
          this.callbacks.onPipeIgnite(
            rect.left + rect.width * 0.5,
            rect.top + rect.height * 0.3,
            pipe.accent,
          );
        }
      } else {
        pipe.el.classList.remove('is-active');
      }
    }
  }

  public clearAll(): void {
    this.activeCountByPipe.clear();
    for (const pipe of this.pipes) {
      pipe.el.classList.remove('is-active');
    }
  }
}
