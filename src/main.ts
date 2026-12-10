import './style.css';
import { GlamOrganEngine } from './audio/organEngine';
import {
  midiToNoteName,
  PRESETS,
  STOPS,
  type OrganControlsState,
  type StopId,
} from './audio/presets';
import { DEMO_RIFFS, type DemoRiff } from './audio/riffs';
import { KeyboardView } from './ui/keyboardView';
import { PipesView } from './ui/pipesView';
import { GlamStageCanvas } from './ui/stageCanvas';

const app = document.querySelector<HTMLElement>('#app');
if (!app) {
  throw new Error('Missing #app element in index.html');
}

app.innerHTML = `
  <canvas id="stage-canvas" aria-hidden="true"></canvas>
  <div class="organ-shell">
    <header class="stage-header">
      <div class="brand-lockup">
        <span class="brand-bolt" aria-hidden="true">⚡</span>
        <div class="brand-text">
          <h1>STARLIGHT CATHEDRAL</h1>
          <p class="brand-sub">GLAM ROCK PIPE ORGAN · TOUCH &amp; MOUSE</p>
        </div>
      </div>
      <div class="status-cluster">
        <div class="note-readout" id="note-readout" aria-live="polite">READY · TAP KEYS OR RIFFS</div>
        <div class="vu-meter" id="vu-meter" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
      </div>
    </header>

    <section class="pipes-stage" id="pipes-stage"></section>

    <section class="console-deck" aria-label="Organ console controls">
      <div class="deck-top-strip">
        <div class="control-group presets-group" role="group" aria-label="Glam Presets">
          <span class="group-label">PRESETS</span>
          <div class="pill-row" id="presets-row"></div>
        </div>
        <div class="control-group riffs-group" role="group" aria-label="Demo Riffs">
          <span class="group-label">STAGE RIFFS</span>
          <div class="pill-row" id="riffs-row"></div>
        </div>
      </div>

      <div class="deck-main-grid">
        <div class="stops-panel" role="group" aria-label="Organ pipe stops">
          <span class="group-label">PIPE STOPS</span>
          <div class="stops-row" id="stops-row"></div>
        </div>

        <div class="faders-panel" role="group" aria-label="Expression and effects">
          <span class="group-label">EXPRESSION &amp; GLAM FX</span>
          <div class="faders-row" id="faders-row"></div>
        </div>

        <div class="utility-panel" role="group" aria-label="Keyboard utilities">
          <span class="group-label">CONSOLE</span>
          <div class="utility-buttons">
            <div class="octave-control" aria-label="Octave shift">
              <button type="button" class="util-btn" id="oct-down" title="Octave down">OCT −</button>
              <span class="oct-badge" id="oct-badge">0</span>
              <button type="button" class="util-btn" id="oct-up" title="Octave up">OCT +</button>
            </div>
            <button type="button" class="util-btn toggle-btn" id="latch-btn" aria-pressed="false" title="Hold clicked keys to stack chords">
              LATCH CHORD
            </button>
            <button type="button" class="util-btn" id="panic-btn" title="Release all sounding notes">
              SILENCE
            </button>
            <button type="button" class="util-btn pyro-btn" id="pyro-btn" title="Trigger stage pyro sparks">
              ★ PYRO
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="keyboards-dock" aria-label="Playable manuals">
      <div class="manual-frame">
        <div class="manual-keyboard" id="manual-keyboard"></div>
      </div>
      <div class="pedal-frame">
        <span class="pedal-caption">16′ BASS PEDALBOARD</span>
        <div class="pedalboard" id="pedalboard"></div>
      </div>
    </section>
  </div>
`;

const stageCanvasEl = document.querySelector<HTMLCanvasElement>('#stage-canvas')!;
const pipesStageEl = document.querySelector<HTMLElement>('#pipes-stage')!;
const manualEl = document.querySelector<HTMLElement>('#manual-keyboard')!;
const pedalEl = document.querySelector<HTMLElement>('#pedalboard')!;
const presetsRowEl = document.querySelector<HTMLElement>('#presets-row')!;
const riffsRowEl = document.querySelector<HTMLElement>('#riffs-row')!;
const stopsRowEl = document.querySelector<HTMLElement>('#stops-row')!;
const fadersRowEl = document.querySelector<HTMLElement>('#faders-row')!;
const noteReadoutEl = document.querySelector<HTMLElement>('#note-readout')!;
const vuBars = [...document.querySelectorAll<HTMLElement>('#vu-meter span')];
const octDownBtn = document.querySelector<HTMLButtonElement>('#oct-down')!;
const octUpBtn = document.querySelector<HTMLButtonElement>('#oct-up')!;
const octBadgeEl = document.querySelector<HTMLElement>('#oct-badge')!;
const latchBtn = document.querySelector<HTMLButtonElement>('#latch-btn')!;
const panicBtn = document.querySelector<HTMLButtonElement>('#panic-btn')!;
const pyroBtn = document.querySelector<HTMLButtonElement>('#pyro-btn')!;

const engine = new GlamOrganEngine();
const stage = new GlamStageCanvas(stageCanvasEl);

const activeNotes = new Set<string>();
let activePresetId: string | null = PRESETS[0]!.id;
let activeRiffId: string | null = null;
let riffTimers: number[] = [];

function updateReadout(): void {
  if (activeNotes.size === 0) {
    const preset = PRESETS.find((p) => p.id === activePresetId);
    noteReadoutEl.textContent = preset
      ? `${preset.name.toUpperCase()} · READY`
      : 'CUSTOM REGISTRATION · READY';
    return;
  }
  const names = [...activeNotes].slice(0, 6).join(' · ');
  noteReadoutEl.textContent = activeNotes.size > 6 ? `${names} +${activeNotes.size - 6}` : names;
}

const pipes = new PipesView(pipesStageEl, {
  onPipeDown: (midi) => {
    handleNoteOn(midi, midi < 48);
  },
  onPipeUp: (midi) => {
    handleNoteOff(midi, midi < 48);
  },
  onPipeIgnite: (x, y, accent) => {
    const state = engine.getState();
    const count = 7 + Math.round(state.drive * 12);
    stage.spawnBurst(x, y, accent, count);
  },
});

const keyboard = new KeyboardView(manualEl, pedalEl, {
  onNoteOn: (midi, isPedal) => {
    handleNoteOn(midi, isPedal);
  },
  onNoteOff: (midi, isPedal) => {
    handleNoteOff(midi, isPedal);
  },
});

function handleNoteOn(midi: number, isPedal: boolean): void {
  engine.noteOn(midi, isPedal);
  pipes.setNoteActive(midi, true);
  activeNotes.add(midiToNoteName(midi));
  updateReadout();
}

function handleNoteOff(midi: number, isPedal: boolean): void {
  engine.noteOff(midi, isPedal);
  pipes.setNoteActive(midi, false);
  activeNotes.delete(midiToNoteName(midi));
  updateReadout();
}

// Build Preset Buttons
const presetButtons = new Map<string, HTMLButtonElement>();
for (const preset of PRESETS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pill-btn preset-btn';
  btn.title = preset.subtitle;
  btn.textContent = preset.name;
  btn.addEventListener('click', () => {
    void engine.ensureStarted();
    applyPreset(preset.id);
  });
  presetsRowEl.appendChild(btn);
  presetButtons.set(preset.id, btn);
}

// Build Stop Knobs
const stopButtons = new Map<StopId, HTMLButtonElement>();
for (const stop of STOPS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `stop-knob accent-${stop.accent}`;
  btn.title = stop.description;
  btn.innerHTML = `
    <span class="stop-ring">
      <span class="stop-cap">${stop.footage}</span>
    </span>
    <span class="stop-name">${stop.name}</span>
  `;
  btn.addEventListener('click', () => {
    void engine.ensureStarted();
    const current = engine.getState().stops[stop.id];
    engine.setStop(stop.id, !current);
    activePresetId = null;
    syncConsoleFromEngine();
  });
  stopsRowEl.appendChild(btn);
  stopButtons.set(stop.id, btn);
}

// Build Expression Faders
const faderDefs: readonly {
  key: keyof Pick<OrganControlsState, 'swell' | 'reverb' | 'tremulant' | 'drive'>;
  label: string;
}[] = [
  { key: 'swell', label: 'SWELL' },
  { key: 'reverb', label: 'REVERB' },
  { key: 'tremulant', label: 'TREM' },
  { key: 'drive', label: 'DRIVE' },
];

const faderInputs = new Map<string, { input: HTMLInputElement; valueEl: HTMLElement }>();
for (const def of faderDefs) {
  const wrap = document.createElement('label');
  wrap.className = 'fader-unit';
  wrap.innerHTML = `
    <span class="fader-top">
      <span class="fader-name">${def.label}</span>
      <span class="fader-val">0%</span>
    </span>
    <input type="range" min="0" max="100" step="1" class="glam-slider" aria-label="${def.label}" />
  `;
  const input = wrap.querySelector<HTMLInputElement>('input')!;
  const valueEl = wrap.querySelector<HTMLElement>('.fader-val')!;
  input.addEventListener('input', () => {
    void engine.ensureStarted();
    const norm = Number(input.value) / 100;
    engine.setParameter(def.key, norm);
    valueEl.textContent = `${input.value}%`;
    activePresetId = null;
    syncPresetHighlight();
  });
  fadersRowEl.appendChild(wrap);
  faderInputs.set(def.key, { input, valueEl });
}

// Build Demo Riff Buttons
const riffButtons = new Map<string, HTMLButtonElement>();
for (const riff of DEMO_RIFFS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pill-btn riff-btn';
  btn.innerHTML = `<span class="riff-icon">▶</span> ${riff.name}`;
  btn.addEventListener('click', () => {
    if (activeRiffId === riff.id) {
      stopRiff();
    } else {
      void startRiff(riff);
    }
  });
  riffsRowEl.appendChild(btn);
  riffButtons.set(riff.id, btn);
}

function syncPresetHighlight(): void {
  for (const [id, btn] of presetButtons) {
    btn.classList.toggle('is-active', id === activePresetId);
  }
}

function syncConsoleFromEngine(): void {
  const state = engine.getState();
  for (const stop of STOPS) {
    const btn = stopButtons.get(stop.id);
    if (!btn) continue;
    const on = state.stops[stop.id];
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  for (const def of faderDefs) {
    const entry = faderInputs.get(def.key);
    if (!entry) continue;
    const pct = Math.round(state[def.key] * 100);
    entry.input.value = String(pct);
    entry.valueEl.textContent = `${pct}%`;
  }
  syncPresetHighlight();
  updateReadout();
}

function applyPreset(presetId: string): void {
  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset) return;
  activePresetId = preset.id;
  engine.applyState(preset.state);
  syncConsoleFromEngine();
}

function stopRiff(): void {
  for (const timer of riffTimers) {
    window.clearTimeout(timer);
  }
  riffTimers = [];
  activeRiffId = null;
  for (const [id, btn] of riffButtons) {
    const riff = DEMO_RIFFS.find((r) => r.id === id);
    btn.classList.remove('is-playing');
    if (riff) btn.innerHTML = `<span class="riff-icon">▶</span> ${riff.name}`;
  }
  engine.panic();
  pipes.clearAll();
  keyboard.clearExternalHighlights();
  activeNotes.clear();
  updateReadout();
}

async function startRiff(riff: DemoRiff): Promise<void> {
  stopRiff();
  await engine.ensureStarted();
  applyPreset(riff.presetId);
  activeRiffId = riff.id;

  const btn = riffButtons.get(riff.id);
  if (btn) {
    btn.classList.add('is-playing');
    btn.innerHTML = `<span class="riff-icon">■</span> ${riff.name}`;
  }

  let maxEnd = 0;
  for (const ev of riff.events) {
    const startTimer = window.setTimeout(() => {
      if (activeRiffId !== riff.id) return;
      const isPedal = Boolean(ev.isPedal);
      handleNoteOn(ev.midi, isPedal);
      keyboard.setExternalHighlight(ev.midi, isPedal, true);
    }, ev.timeMs);

    const endTime = ev.timeMs + ev.durationMs;
    if (endTime > maxEnd) maxEnd = endTime;

    const endTimer = window.setTimeout(() => {
      if (activeRiffId !== riff.id) return;
      const isPedal = Boolean(ev.isPedal);
      handleNoteOff(ev.midi, isPedal);
      keyboard.setExternalHighlight(ev.midi, isPedal, false);
    }, endTime);

    riffTimers.push(startTimer, endTimer);
  }

  const finishTimer = window.setTimeout(() => {
    if (activeRiffId === riff.id) {
      stopRiff();
    }
  }, maxEnd + 240);
  riffTimers.push(finishTimer);
}

// Utility Buttons
function syncOctaveBadge(): void {
  const off = keyboard.getOctaveOffset();
  octBadgeEl.textContent = off > 0 ? `+${off}` : String(off);
}

octDownBtn.addEventListener('click', () => {
  keyboard.setOctaveOffset(keyboard.getOctaveOffset() - 1);
  syncOctaveBadge();
});

octUpBtn.addEventListener('click', () => {
  keyboard.setOctaveOffset(keyboard.getOctaveOffset() + 1);
  syncOctaveBadge();
});

latchBtn.addEventListener('click', () => {
  const next = !keyboard.getLatchMode();
  keyboard.setLatchMode(next);
  latchBtn.classList.toggle('is-active', next);
  latchBtn.setAttribute('aria-pressed', String(next));
});

panicBtn.addEventListener('click', () => {
  stopRiff();
  keyboard.releaseAllLatched();
  engine.panic();
  pipes.clearAll();
  activeNotes.clear();
  updateReadout();
});

pyroBtn.addEventListener('click', () => {
  const rect = pipesStageEl.getBoundingClientRect();
  const accents: readonly ('gold' | 'magenta' | 'cyan')[] = ['gold', 'magenta', 'cyan'];
  for (let i = 0; i < 7; i++) {
    const x = rect.left + rect.width * (0.1 + i * 0.13);
    const y = rect.bottom - 24;
    stage.spawnBurst(x, y, accents[i % accents.length] ?? 'gold', 14);
  }
});

// Optional computer-keyboard support (secondary to touch/mouse)
const KEY_MIDI_MAP: Record<string, number> = {
  z: 48, s: 49, x: 50, d: 51, c: 52, v: 53, g: 54, b: 55, h: 56, n: 57, j: 58, m: 59,
  q: 60, '2': 61, w: 62, '3': 63, e: 64, r: 65, '5': 66, t: 67, '6': 68, y: 69, '7': 70, u: 71,
  i: 72, '9': 73, o: 74, '0': 75, p: 76,
};
const heldComputerKeys = new Set<string>();

window.addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const baseMidi = KEY_MIDI_MAP[e.key.toLowerCase()];
  if (baseMidi === undefined) return;
  const midi = baseMidi + keyboard.getOctaveOffset() * 12;
  if (heldComputerKeys.has(e.key.toLowerCase())) return;
  heldComputerKeys.add(e.key.toLowerCase());
  handleNoteOn(midi, false);
  keyboard.setExternalHighlight(midi, false, true);
});

window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  const baseMidi = KEY_MIDI_MAP[key];
  if (baseMidi === undefined || !heldComputerKeys.has(key)) return;
  heldComputerKeys.delete(key);
  const midi = baseMidi + keyboard.getOctaveOffset() * 12;
  handleNoteOff(midi, false);
  keyboard.setExternalHighlight(midi, false, false);
});

// Stage Animation Loop
let lastFrame = performance.now();
function animateStage(now: number): void {
  const dtSec = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  const stats = engine.getAudioStats();
  const state = engine.getState();
  stage.render(stats, state.drive, dtSec);

  const energy = Math.min(1, stats.rms * 2.5);
  document.documentElement.style.setProperty('--stage-energy', energy.toFixed(3));

  for (let i = 0; i < vuBars.length; i++) {
    const bar = vuBars[i]!;
    const binIdx = Math.min(stats.bins.length - 1, i * 6 + 2);
    const val = (stats.bins[binIdx] ?? 0) / 255;
    bar.style.transform = `scaleY(${(0.2 + val * 0.95).toFixed(2)})`;
  }

  requestAnimationFrame(animateStage);
}

syncConsoleFromEngine();
syncOctaveBadge();
requestAnimationFrame(animateStage);
