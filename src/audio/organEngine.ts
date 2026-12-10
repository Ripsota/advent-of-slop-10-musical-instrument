import {
  midiToFrequency,
  PRESETS,
  type OrganControlsState,
  type StopId,
} from './presets';

export interface AudioStats {
  rms: number;
  bass: number;
  mid: number;
  treble: number;
  bins: Uint8Array;
}

interface ActiveVoice {
  midi: number;
  isPedal: boolean;
  stop: (immediate?: boolean) => void;
  disposeTimeout: number | null;
}

const RANK_IDS: readonly StopId[] = [
  'subbass16',
  'principal8',
  'voxHumana8',
  'octave4',
  'nazard223',
  'mixture4',
  'trumpet8',
];

const RANK_LEVELS: Record<StopId, number> = {
  subbass16: 0.48,
  principal8: 0.56,
  voxHumana8: 0.45,
  octave4: 0.34,
  nazard223: 0.24,
  mixture4: 0.22,
  trumpet8: 0.42,
};

function createPipeWaveform(ctx: AudioContext, harmonics: number[]): PeriodicWave {
  const real = new Float32Array(harmonics.length + 1);
  const imag = new Float32Array(harmonics.length + 1);
  for (let i = 0; i < harmonics.length; i++) {
    imag[i + 1] = harmonics[i] ?? 0;
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

function makeTubeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
  const samples = 2048;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  const drive = 1 + amount * 14;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    // Asymmetric soft tube clipping for warm glam rock harmonics
    const biased = x + 0.08 * amount;
    const shaped = Math.tanh(biased * drive) - Math.tanh(0.08 * amount * drive);
    curve[i] = shaped / Math.tanh(drive);
  }
  return curve;
}

function createCathedralImpulse(ctx: AudioContext, durationSec = 3.4, decay = 2.8): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    // Subtle early reflections for stone cathedral walls
    const earlyTapTimes = [0.017, 0.031, 0.049, 0.073, 0.105];
    for (let t = 0; t < earlyTapTimes.length; t++) {
      const idx = Math.floor((earlyTapTimes[t] ?? 0.02) * sampleRate) + ch * 19;
      if (idx < length) {
        data[idx] = (0.35 - t * 0.05) * (ch === 0 ? 1 : -1);
      }
    }
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      const env = Math.pow(1 - progress, decay);
      // Fade in tail smoothly over first 25ms
      const attack = Math.min(1, i / (sampleRate * 0.025));
      const white = Math.random() * 2 - 1;
      // Air absorption dampens highs over time
      const damp = 0.22 + 0.55 * (1 - progress);
      lp = lp + damp * (white - lp);
      data[i] = (data[i] ?? 0) + lp * env * attack * 0.65;
    }
  }
  return impulse;
}

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export class GlamOrganEngine {
  private ctx: AudioContext | null = null;
  private state: OrganControlsState;
  private rankGains = new Map<StopId, GainNode>();
  private tremulantDepthGain: GainNode | null = null;
  private swellFilter: BiquadFilterNode | null = null;
  private swellGain: GainNode | null = null;
  private dryDriveGain: GainNode | null = null;
  private wetDriveGain: GainNode | null = null;
  private driveShaper: WaveShaperNode | null = null;
  private dryReverbGain: GainNode | null = null;
  private wetReverbGain: GainNode | null = null;
  private chiffBus: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private bins: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(128));
  private noiseBuffer: AudioBuffer | null = null;
  private principalWave: PeriodicWave | null = null;
  private voxWave: PeriodicWave | null = null;
  private trumpetWave: PeriodicWave | null = null;
  private voices = new Map<string, ActiveVoice>();

  constructor() {
    const initial = PRESETS[0]!.state;
    this.state = {
      stops: { ...initial.stops },
      swell: initial.swell,
      reverb: initial.reverb,
      tremulant: initial.tremulant,
      drive: initial.drive,
    };
  }

  public getState(): OrganControlsState {
    return {
      stops: { ...this.state.stops },
      swell: this.state.swell,
      reverb: this.state.reverb,
      tremulant: this.state.tremulant,
      drive: this.state.drive,
    };
  }

  public async ensureStarted(): Promise<void> {
    if (!this.ctx) {
      this.initGraph();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  private initGraph(): void {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Custom pipe harmonic waveforms
    this.principalWave = createPipeWaveform(ctx, [1, 0.55, 0.35, 0.18, 0.12, 0.06, 0.03]);
    this.voxWave = createPipeWaveform(ctx, [0.9, 0.72, 0.65, 0.38, 0.32, 0.2, 0.14, 0.08]);
    this.trumpetWave = createPipeWaveform(ctx, [0.75, 0.95, 0.9, 0.78, 0.65, 0.5, 0.38, 0.26, 0.16, 0.1]);
    this.noiseBuffer = createNoiseBuffer(ctx);

    // Master Swell + Tremulant + Drive + Reverb + Limiter chain
    const organSum = ctx.createGain();
    organSum.gain.value = 1;

    const tremGain = ctx.createGain();
    tremGain.gain.value = 1;
    const tremLfo = ctx.createOscillator();
    tremLfo.type = 'sine';
    tremLfo.frequency.value = 5.4;
    const tremDepth = ctx.createGain();
    tremDepth.gain.value = 0;
    tremLfo.connect(tremDepth);
    tremDepth.connect(tremGain.gain);
    tremLfo.start();
    this.tremulantDepthGain = tremDepth;

    const swellFilter = ctx.createBiquadFilter();
    swellFilter.type = 'lowpass';
    swellFilter.frequency.value = 7500;
    swellFilter.Q.value = 0.75;
    this.swellFilter = swellFilter;

    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.85;
    this.swellGain = swellGain;

    // Glam rock tube overdrive (parallel wet/dry)
    const dryDriveGain = ctx.createGain();
    const wetDriveGain = ctx.createGain();
    const driveShaper = ctx.createWaveShaper();
    driveShaper.oversample = '2x';
    driveShaper.curve = makeTubeDistortionCurve(this.state.drive);
    const cabFilter = ctx.createBiquadFilter();
    cabFilter.type = 'lowpass';
    cabFilter.frequency.value = 4600;
    cabFilter.Q.value = 0.7;

    this.dryDriveGain = dryDriveGain;
    this.wetDriveGain = wetDriveGain;
    this.driveShaper = driveShaper;

    const postDriveSum = ctx.createGain();
    postDriveSum.gain.value = 0.9;

    // Cathedral reverb
    const convolver = ctx.createConvolver();
    convolver.buffer = createCathedralImpulse(ctx);
    const dryReverbGain = ctx.createGain();
    const wetReverbGain = ctx.createGain();
    this.dryReverbGain = dryReverbGain;
    this.wetReverbGain = wetReverbGain;

    const reverbPreDelay = ctx.createDelay(0.1);
    reverbPreDelay.delayTime.value = 0.022;

    const masterSum = ctx.createGain();
    masterSum.gain.value = 0.9;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 12;
    compressor.ratio.value = 4.5;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.16;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;
    this.analyser = analyser;
    this.bins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

    // Chiff bus blends subtle air transient ahead of swell filter
    const chiffBus = ctx.createGain();
    chiffBus.gain.value = 0.18;
    this.chiffBus = chiffBus;
    chiffBus.connect(swellFilter);

    // Wire main chain
    organSum.connect(tremGain);
    tremGain.connect(swellFilter);
    swellFilter.connect(swellGain);

    swellGain.connect(dryDriveGain);
    dryDriveGain.connect(postDriveSum);

    swellGain.connect(driveShaper);
    driveShaper.connect(cabFilter);
    cabFilter.connect(wetDriveGain);
    wetDriveGain.connect(postDriveSum);

    postDriveSum.connect(dryReverbGain);
    dryReverbGain.connect(masterSum);

    postDriveSum.connect(reverbPreDelay);
    reverbPreDelay.connect(convolver);
    convolver.connect(wetReverbGain);
    wetReverbGain.connect(masterSum);

    masterSum.connect(compressor);
    compressor.connect(analyser);
    analyser.connect(ctx.destination);

    // Create tailored rank buses
    for (const rankId of RANK_IDS) {
      const rankGain = ctx.createGain();
      rankGain.gain.value = this.state.stops[rankId] ? RANK_LEVELS[rankId] : 0;

      const filter = ctx.createBiquadFilter();
      switch (rankId) {
        case 'subbass16':
          filter.type = 'lowpass';
          filter.frequency.value = 340;
          filter.Q.value = 0.7;
          break;
        case 'principal8':
          filter.type = 'lowpass';
          filter.frequency.value = 2600;
          filter.Q.value = 0.65;
          break;
        case 'voxHumana8':
          filter.type = 'bandpass';
          filter.frequency.value = 1150;
          filter.Q.value = 1.15;
          break;
        case 'octave4':
          filter.type = 'lowpass';
          filter.frequency.value = 4200;
          filter.Q.value = 0.6;
          break;
        case 'nazard223':
          filter.type = 'peaking';
          filter.frequency.value = 1550;
          filter.Q.value = 1.3;
          filter.gain.value = 4;
          break;
        case 'mixture4':
          filter.type = 'highpass';
          filter.frequency.value = 950;
          filter.Q.value = 0.6;
          break;
        case 'trumpet8':
          filter.type = 'peaking';
          filter.frequency.value = 2100;
          filter.Q.value = 1.4;
          filter.gain.value = 5.5;
          break;
      }

      rankGain.connect(filter);
      filter.connect(organSum);
      this.rankGains.set(rankId, rankGain);
    }

    this.applyControlParameters();
  }

  public applyState(next: OrganControlsState): void {
    this.state = {
      stops: { ...next.stops },
      swell: next.swell,
      reverb: next.reverb,
      tremulant: next.tremulant,
      drive: next.drive,
    };
    this.applyControlParameters();
  }

  public setStop(stopId: StopId, enabled: boolean): void {
    this.state.stops[stopId] = enabled;
    const gainNode = this.rankGains.get(stopId);
    if (gainNode && this.ctx) {
      const target = enabled ? RANK_LEVELS[stopId] : 0;
      gainNode.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
  }

  public setParameter(param: 'swell' | 'reverb' | 'tremulant' | 'drive', value: number): void {
    const clamped = Math.max(0, Math.min(1, value));
    this.state[param] = clamped;
    this.applyControlParameters();
  }

  private applyControlParameters(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    for (const rankId of RANK_IDS) {
      const gainNode = this.rankGains.get(rankId);
      if (gainNode) {
        gainNode.gain.setTargetAtTime(
          this.state.stops[rankId] ? RANK_LEVELS[rankId] : 0,
          now,
          0.03,
        );
      }
    }

    if (this.swellFilter && this.swellGain) {
      const cutoff = 420 * Math.pow(32, this.state.swell);
      this.swellFilter.frequency.setTargetAtTime(cutoff, now, 0.035);
      this.swellGain.gain.setTargetAtTime(0.28 + 0.72 * this.state.swell, now, 0.035);
    }

    if (this.tremulantDepthGain) {
      this.tremulantDepthGain.gain.setTargetAtTime(this.state.tremulant * 0.22, now, 0.04);
    }

    if (this.driveShaper && this.dryDriveGain && this.wetDriveGain) {
      this.driveShaper.curve = makeTubeDistortionCurve(this.state.drive);
      const wet = this.state.drive * 0.72;
      const dry = 1 - this.state.drive * 0.45;
      this.wetDriveGain.gain.setTargetAtTime(wet, now, 0.03);
      this.dryDriveGain.gain.setTargetAtTime(dry, now, 0.03);
    }

    if (this.dryReverbGain && this.wetReverbGain) {
      this.dryReverbGain.gain.setTargetAtTime(1 - this.state.reverb * 0.28, now, 0.04);
      this.wetReverbGain.gain.setTargetAtTime(this.state.reverb * 0.78, now, 0.04);
    }
  }

  public noteOn(midi: number, isPedal = false): void {
    void this.ensureStarted().then(() => {
      this.spawnVoice(midi, isPedal);
    });
  }

  private spawnVoice(midi: number, isPedal: boolean): void {
    if (!this.ctx || !this.principalWave || !this.voxWave || !this.trumpetWave) return;
    const ctx = this.ctx;
    const key = `${isPedal ? 'P' : 'M'}:${midi}`;

    const existing = this.voices.get(key);
    if (existing) {
      existing.stop(true);
      this.voices.delete(key);
    }

    const baseFreq = midiToFrequency(midi);
    const now = ctx.currentTime;

    const oscillators: OscillatorNode[] = [];
    const voiceGains: GainNode[] = [];

    const addRankOsc = (
      rankId: StopId,
      mult: number,
      detuneCents: number,
      wave: OscillatorType | PeriodicWave,
      scale = 1,
    ): void => {
      const freq = baseFreq * mult;
      if (freq > 15500) return;
      const rankBus = this.rankGains.get(rankId);
      if (!rankBus) return;

      const osc = ctx.createOscillator();
      if (wave instanceof PeriodicWave) {
        osc.setPeriodicWave(wave);
      } else {
        osc.type = wave;
      }
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detuneCents, now);

      const env = ctx.createGain();
      const target = (isPedal ? 1.25 : 1) * scale;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(target, now + 0.024);

      osc.connect(env);
      env.connect(rankBus);
      osc.start(now);

      oscillators.push(osc);
      voiceGains.push(env);
    };

    // Slight natural pipe tuning drift so chords bloom organically
    const organicDrift = (Math.random() - 0.5) * 3.5;

    addRankOsc('subbass16', 0.5, organicDrift * 0.5, 'triangle', isPedal ? 1.35 : 0.9);
    addRankOsc('principal8', 1, organicDrift, this.principalWave, 1);
    addRankOsc('voxHumana8', 1, -6.5 + organicDrift, this.voxWave, 0.65);
    addRankOsc('voxHumana8', 1, 6.5 + organicDrift, this.voxWave, 0.65);
    addRankOsc('octave4', 2, organicDrift * 1.2, this.principalWave, 0.9);
    addRankOsc('nazard223', 3, organicDrift * 1.4, 'triangle', 0.72);
    addRankOsc('mixture4', 4, -2, 'triangle', 0.45);
    addRankOsc('mixture4', 6, 2.5, 'sine', 0.35);
    addRankOsc('mixture4', 8, 0, 'sine', 0.25);
    addRankOsc('trumpet8', 1, organicDrift * 0.8, this.trumpetWave, 0.95);

    // Pipe wind "chiff" attack transient
    let chiffSource: AudioBufferSourceNode | null = null;
    if (this.noiseBuffer && this.chiffBus) {
      chiffSource = ctx.createBufferSource();
      chiffSource.buffer = this.noiseBuffer;
      const chiffFilter = ctx.createBiquadFilter();
      chiffFilter.type = 'bandpass';
      chiffFilter.frequency.setValueAtTime(Math.min(4800, Math.max(400, baseFreq * 2.4)), now);
      chiffFilter.Q.value = 3.2;

      const chiffEnv = ctx.createGain();
      chiffEnv.gain.setValueAtTime(0.001, now);
      chiffEnv.gain.linearRampToValueAtTime(isPedal ? 0.5 : 0.38, now + 0.012);
      chiffEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);

      chiffSource.connect(chiffFilter);
      chiffFilter.connect(chiffEnv);
      chiffEnv.connect(this.chiffBus);
      chiffSource.start(now);
      chiffSource.stop(now + 0.08);
    }

    let stopped = false;
    const voice: ActiveVoice = {
      midi,
      isPedal,
      disposeTimeout: null,
      stop: (immediate = false) => {
        if (stopped) return;
        stopped = true;
        const releaseAt = ctx.currentTime;
        const releaseDur = immediate ? 0.03 : isPedal ? 0.18 : 0.12;
        for (const gain of voiceGains) {
          gain.gain.cancelScheduledValues(releaseAt);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), releaseAt);
          gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt + releaseDur);
        }
        voice.disposeTimeout = window.setTimeout(() => {
          for (const osc of oscillators) {
            try {
              osc.stop();
              osc.disconnect();
            } catch {
              // ignore already stopped
            }
          }
          for (const g of voiceGains) {
            g.disconnect();
          }
        }, releaseDur * 1000 + 35);
      },
    };

    this.voices.set(key, voice);
  }

  public noteOff(midi: number, isPedal = false): void {
    const key = `${isPedal ? 'P' : 'M'}:${midi}`;
    const voice = this.voices.get(key);
    if (!voice) return;
    this.voices.delete(key);
    voice.stop(false);
  }

  public panic(): void {
    for (const voice of this.voices.values()) {
      voice.stop(true);
    }
    this.voices.clear();
  }

  public getAudioStats(): AudioStats {
    if (!this.analyser) {
      return { rms: 0, bass: 0, mid: 0, treble: 0, bins: this.bins };
    }
    this.analyser.getByteFrequencyData(this.bins);
    const len = this.bins.length;
    let sum = 0;
    let bassSum = 0;
    let midSum = 0;
    let trebleSum = 0;

    const bassEnd = Math.floor(len * 0.16);
    const midEnd = Math.floor(len * 0.5);

    for (let i = 0; i < len; i++) {
      const val = (this.bins[i] ?? 0) / 255;
      sum += val * val;
      if (i < bassEnd) bassSum += val;
      else if (i < midEnd) midSum += val;
      else trebleSum += val;
    }

    return {
      rms: Math.sqrt(sum / len),
      bass: bassEnd > 0 ? bassSum / bassEnd : 0,
      mid: midEnd - bassEnd > 0 ? midSum / (midEnd - bassEnd) : 0,
      treble: len - midEnd > 0 ? trebleSum / (len - midEnd) : 0,
      bins: this.bins,
    };
  }
}
