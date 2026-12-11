import { isBlackKey, midiToNoteName } from '../audio/presets';

export interface KeyboardCallbacks {
  onNoteOn: (midi: number, isPedal: boolean) => void;
  onNoteOff: (midi: number, isPedal: boolean) => void;
}

interface PointerTarget {
  midi: number;
  isPedal: boolean;
}

export class KeyboardView {
  private manualRoot: HTMLElement;
  private pedalRoot: HTMLElement;
  private callbacks: KeyboardCallbacks;
  private octaveOffset = 0;
  private latchMode = false;

  private manualKeyEls = new Map<number, HTMLElement>();
  private pedalKeyEls = new Map<number, HTMLElement>();
  private activePointers = new Map<number, PointerTarget>();
  private latchedManual = new Set<number>();
  private latchedPedals = new Set<number>();
  private externalActiveManual = new Map<number, number>();
  private externalActivePedal = new Map<number, number>();
  private guideTarget: PointerTarget | null = null;

  constructor(
    manualRoot: HTMLElement,
    pedalRoot: HTMLElement,
    callbacks: KeyboardCallbacks,
  ) {
    this.manualRoot = manualRoot;
    this.pedalRoot = pedalRoot;
    this.callbacks = callbacks;

    this.renderManual();
    this.renderPedals();
    this.bindSurfaceEvents(this.manualRoot, false);
    this.bindSurfaceEvents(this.pedalRoot, true);
  }

  public setOctaveOffset(offset: number): void {
    const clamped = Math.max(-1, Math.min(1, offset));
    if (clamped === this.octaveOffset) return;
    this.releaseAllLatched();
    this.octaveOffset = clamped;
    this.renderManual();
  }

  public getOctaveOffset(): number {
    return this.octaveOffset;
  }

  public setLatchMode(enabled: boolean): void {
    this.latchMode = enabled;
    if (!enabled) {
      this.releaseAllLatched();
    }
  }

  public getLatchMode(): boolean {
    return this.latchMode;
  }

  public releaseAllLatched(): void {
    const manualMidis = [...this.latchedManual];
    this.latchedManual.clear();
    for (const midi of manualMidis) {
      this.callbacks.onNoteOff(midi, false);
      this.syncKeyVisual(midi, false);
    }

    const pedalMidis = [...this.latchedPedals];
    this.latchedPedals.clear();
    for (const midi of pedalMidis) {
      this.callbacks.onNoteOff(midi, true);
      this.syncKeyVisual(midi, true);
    }
  }

  public setExternalHighlight(midi: number, isPedal: boolean, active: boolean): void {
    const map = isPedal ? this.externalActivePedal : this.externalActiveManual;
    const prev = map.get(midi) ?? 0;
    const next = Math.max(0, prev + (active ? 1 : -1));
    if (next === 0) map.delete(midi);
    else map.set(midi, next);
    this.syncKeyVisual(midi, isPedal);
  }

  public clearExternalHighlights(): void {
    const manualMidis = [...this.externalActiveManual.keys()];
    const pedalMidis = [...this.externalActivePedal.keys()];
    this.externalActiveManual.clear();
    this.externalActivePedal.clear();
    for (const m of manualMidis) this.syncKeyVisual(m, false);
    for (const m of pedalMidis) this.syncKeyVisual(m, true);
  }

  public setGuideTarget(midi: number, isPedal = false): void {
    const prev = this.guideTarget;
    this.guideTarget = { midi, isPedal };
    if (prev) this.syncKeyVisual(prev.midi, prev.isPedal);
    this.syncKeyVisual(midi, isPedal);
  }

  public clearGuideTarget(): void {
    const prev = this.guideTarget;
    this.guideTarget = null;
    if (prev) this.syncKeyVisual(prev.midi, prev.isPedal);
  }

  private renderManual(): void {
    this.manualRoot.innerHTML = '';
    this.manualKeyEls.clear();

    const startMidi = 48 + this.octaveOffset * 12; // C3 default
    const endMidi = startMidi + 31; // G5 default (32 keys: 19 white + 13 black)

    const whiteNotes: number[] = [];
    const blackNotes: { midi: number; leftWhiteIndex: number }[] = [];

    for (let midi = startMidi; midi <= endMidi; midi++) {
      if (isBlackKey(midi)) {
        blackNotes.push({ midi, leftWhiteIndex: whiteNotes.length - 1 });
      } else {
        whiteNotes.push(midi);
      }
    }

    const keysBed = document.createElement('div');
    keysBed.className = 'manual-bed';
    keysBed.style.setProperty('--white-count', String(whiteNotes.length));

    const whitesRow = document.createElement('div');
    whitesRow.className = 'whites-row';

    for (const midi of whiteNotes) {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'key white-key';
      key.dataset.midi = String(midi);
      key.dataset.pedal = 'false';

      const name = midiToNoteName(midi);
      key.setAttribute('aria-label', `Organ key ${name}`);

      const label = document.createElement('span');
      label.className = 'key-label';
      label.textContent = name;
      if (name.startsWith('C')) {
        key.classList.add('is-c-note');
      }
      key.appendChild(label);

      whitesRow.appendChild(key);
      this.manualKeyEls.set(midi, key);
    }

    const blacksLayer = document.createElement('div');
    blacksLayer.className = 'blacks-layer';

    const totalWhites = whiteNotes.length;
    for (const { midi, leftWhiteIndex } of blackNotes) {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'key black-key';
      key.dataset.midi = String(midi);
      key.dataset.pedal = 'false';

      const name = midiToNoteName(midi);
      key.setAttribute('aria-label', `Organ key ${name}`);

      // Position centered on the seam between leftWhiteIndex and leftWhiteIndex + 1
      const centerPct = ((leftWhiteIndex + 1) / totalWhites) * 100;
      key.style.left = `${centerPct}%`;

      const label = document.createElement('span');
      label.className = 'key-label';
      label.textContent = name.replace(/\d+$/, '');
      key.appendChild(label);

      blacksLayer.appendChild(key);
      this.manualKeyEls.set(midi, key);
    }

    keysBed.append(whitesRow, blacksLayer);
    this.manualRoot.appendChild(keysBed);
    if (this.guideTarget && !this.guideTarget.isPedal) {
      this.syncKeyVisual(this.guideTarget.midi, false);
    }
  }

  private renderPedals(): void {
    this.pedalRoot.innerHTML = '';
    this.pedalKeyEls.clear();

    const startMidi = 36; // C2
    const endMidi = 48; // C3

    const bed = document.createElement('div');
    bed.className = 'pedal-bed';

    for (let midi = startMidi; midi <= endMidi; midi++) {
      const pedal = document.createElement('button');
      pedal.type = 'button';
      const sharp = isBlackKey(midi);
      pedal.className = `pedal-key ${sharp ? 'pedal-sharp' : 'pedal-natural'}`;
      pedal.dataset.midi = String(midi);
      pedal.dataset.pedal = 'true';

      const name = midiToNoteName(midi);
      pedal.setAttribute('aria-label', `Bass pedal ${name}`);

      const label = document.createElement('span');
      label.className = 'pedal-label';
      label.textContent = name;
      pedal.appendChild(label);

      bed.appendChild(pedal);
      this.pedalKeyEls.set(midi, pedal);
    }

    this.pedalRoot.appendChild(bed);
  }

  private keyFromPoint(clientX: number, clientY: number, expectPedal: boolean): number | null {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return null;
    const selector = expectPedal ? '.pedal-key' : '.key';
    const keyEl = el.closest<HTMLElement>(selector);
    if (!keyEl) return null;
    const midi = Number(keyEl.dataset.midi);
    return Number.isFinite(midi) ? midi : null;
  }

  private isPointerHolding(midi: number, isPedal: boolean): boolean {
    for (const target of this.activePointers.values()) {
      if (target.midi === midi && target.isPedal === isPedal) return true;
    }
    return false;
  }

  private syncKeyVisual(midi: number, isPedal: boolean): void {
    const el = isPedal ? this.pedalKeyEls.get(midi) : this.manualKeyEls.get(midi);
    if (!el) return;
    const latched = isPedal ? this.latchedPedals.has(midi) : this.latchedManual.has(midi);
    const external = (isPedal ? this.externalActivePedal.get(midi) : this.externalActiveManual.get(midi)) ?? 0;
    const pointerHeld = this.isPointerHolding(midi, isPedal);

    const isGuide =
      this.guideTarget !== null &&
      this.guideTarget.midi === midi &&
      this.guideTarget.isPedal === isPedal;

    el.classList.toggle('is-pressed', pointerHeld || latched || external > 0);
    el.classList.toggle('is-latched', latched);
    el.classList.toggle('is-guide-target', isGuide);
  }

  private bindSurfaceEvents(surface: HTMLElement, isPedal: boolean): void {
    surface.addEventListener('pointerdown', (e) => {
      const midi = this.keyFromPoint(e.clientX, e.clientY, isPedal);
      if (midi === null) return;
      e.preventDefault();
      try {
        surface.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unavailable
      }

      if (this.latchMode) {
        const set = isPedal ? this.latchedPedals : this.latchedManual;
        if (set.has(midi)) {
          set.delete(midi);
          this.callbacks.onNoteOff(midi, isPedal);
        } else {
          set.add(midi);
          this.callbacks.onNoteOn(midi, isPedal);
        }
        this.syncKeyVisual(midi, isPedal);
        return;
      }

      this.activePointers.set(e.pointerId, { midi, isPedal });
      this.callbacks.onNoteOn(midi, isPedal);
      this.syncKeyVisual(midi, isPedal);
    });

    surface.addEventListener('pointermove', (e) => {
      if (this.latchMode) return;
      const active = this.activePointers.get(e.pointerId);
      if (!active || active.isPedal !== isPedal) return;
      const midi = this.keyFromPoint(e.clientX, e.clientY, isPedal);
      if (midi === null || midi === active.midi) return;

      const prevMidi = active.midi;
      this.activePointers.set(e.pointerId, { midi, isPedal });
      if (!this.isPointerHolding(prevMidi, isPedal)) {
        this.callbacks.onNoteOff(prevMidi, isPedal);
      }
      this.syncKeyVisual(prevMidi, isPedal);

      this.callbacks.onNoteOn(midi, isPedal);
      this.syncKeyVisual(midi, isPedal);
    });

    const releasePointer = (e: PointerEvent): void => {
      const active = this.activePointers.get(e.pointerId);
      if (!active || active.isPedal !== isPedal) return;
      this.activePointers.delete(e.pointerId);
      if (!this.isPointerHolding(active.midi, isPedal)) {
        this.callbacks.onNoteOff(active.midi, isPedal);
      }
      this.syncKeyVisual(active.midi, isPedal);
    };

    surface.addEventListener('pointerup', releasePointer);
    surface.addEventListener('pointercancel', releasePointer);
  }
}
