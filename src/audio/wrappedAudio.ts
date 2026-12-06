/**
 * 2026 AI Wrapped — Web Audio API Beat-Synced Synth-House Groove & Micro-SFX Engine
 *
 * 118 BPM modern synth-house groove with 4-act chord/filter progression,
 * beat callbacks, real-time energy analysis, and tactile UI micro-SFX.
 */

export type BeatCallback = (beatIndex: number, intensity: number) => void;

interface ActProfile {
  /** Lowpass cutoff (Hz) for the overall music bus */
  masterCutoff: number;
  /** Lowpass base cutoff (Hz) for chord stabs */
  chordCutoff: number;
  /** 4-bar chord progression (MIDI notes per bar) */
  chords: readonly [readonly number[], readonly number[], readonly number[], readonly number[]];
  /** 4-bar bass root MIDI notes */
  bassRoots: readonly [number, number, number, number];
  /** Shaker/hat brightness multiplier */
  hatGain: number;
  /** Overall act intensity multiplier for beat callbacks */
  energyBias: number;
}

const BPM = 118;
const SIXTEENTH_SEC = 60 / BPM / 4; // ~0.1271186s
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.11;
const MASTER_MUSIC_GAIN = 0.18;

/**
 * Four-act harmonic journey in Ab major / F minor:
 * - Act 1 (Cards 1-4): Warm, inviting dawn-of-year dreaminess
 * - Act 2 (Cards 5-8): Curious momentum & rising synth bounce
 * - Act 3 (Cards 9-12): Peak-hour late-night synth-house energy
 * - Act 4 (Cards 13-14): Euphoric celebratory finale
 */
const ACT_PROFILES: readonly ActProfile[] = [
  // Act 1: Cards 0..3
  {
    masterCutoff: 2400,
    chordCutoff: 1350,
    chords: [
      [56, 60, 63, 67, 70], // Abmaj9
      [53, 56, 60, 63, 67], // Fm9
      [49, 53, 56, 60, 63], // Dbmaj9
      [51, 55, 58, 63, 65], // Eb6/9
    ],
    bassRoots: [44, 41, 37, 39], // Ab2, F2, Db2, Eb2
    hatGain: 0.72,
    energyBias: 0.78,
  },
  // Act 2: Cards 4..7
  {
    masterCutoff: 3400,
    chordCutoff: 1850,
    chords: [
      [53, 56, 60, 63, 67], // Fm9
      [58, 62, 65, 68, 72], // Bb9
      [51, 55, 58, 62, 65], // Ebmaj9
      [48, 52, 55, 58, 63], // C7#9
    ],
    bassRoots: [41, 46, 39, 36], // F2, Bb2, Eb2, C2
    hatGain: 0.88,
    energyBias: 0.88,
  },
  // Act 3: Cards 8..11
  {
    masterCutoff: 4800,
    chordCutoff: 2500,
    chords: [
      [54, 58, 61, 65, 68], // Gbmaj9
      [53, 56, 60, 63, 68], // Fm11
      [49, 53, 56, 60, 65], // Dbmaj9#11
      [51, 56, 58, 63, 67], // Eb9sus4
    ],
    bassRoots: [42, 41, 37, 39], // Gb2, F2, Db2, Eb2
    hatGain: 1.0,
    energyBias: 1.0,
  },
  // Act 4: Cards 12..13
  {
    masterCutoff: 5600,
    chordCutoff: 2900,
    chords: [
      [56, 60, 63, 67, 72], // Abmaj9 (bright)
      [51, 55, 58, 62, 67], // Ebmaj9
      [49, 53, 56, 60, 65], // Dbmaj7/9
      [53, 56, 60, 65, 67], // Fm9 -> lift
    ],
    bassRoots: [44, 39, 37, 41], // Ab2, Eb2, Db2, F2
    hatGain: 0.95,
    energyBias: 0.96,
  },
];

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export class WrappedAudioEngine {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private muteGain: GainNode | null = null;
  private actFilter: BiquadFilterNode | null = null;
  private chordBus: GainNode | null = null;
  private chordFilter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lfoOsc: OscillatorNode | null = null;

  private playing = false;
  private muted = false;
  private actIndex = 0;

  private currentStep = 0; // 0..63 across 4 bars
  private totalBeats = 0;
  private nextStepTime = 0;
  private schedulerId: number | null = null;
  private lastBeatTimeSec = 0;
  private lastBeatIntensity = 0;

  private beatListeners = new Set<BeatCallback>();
  private pendingBeatTimers = new Set<number>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      try {
        this.ctx = new AudioCtx();
        this.setupAudioGraph(this.ctx);
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private setupAudioGraph(ctx: AudioContext): void {
    const muteGain = ctx.createGain();
    muteGain.gain.value = this.muted ? 0 : 1;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.006;
    compressor.release.value = 0.14;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;

    const actFilter = ctx.createBiquadFilter();
    actFilter.type = 'lowpass';
    actFilter.frequency.value = ACT_PROFILES[this.actIndex].masterCutoff;
    actFilter.Q.value = 0.65;

    const musicBus = ctx.createGain();
    musicBus.gain.value = MASTER_MUSIC_GAIN;

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.24;

    // Chord bus with subtle modulated lowpass + warm dotted-eighth echo
    const chordBus = ctx.createGain();
    chordBus.gain.value = 0.42;

    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.frequency.value = ACT_PROFILES[this.actIndex].chordCutoff;
    chordFilter.Q.value = 1.4;

    const lfoOsc = ctx.createOscillator();
    lfoOsc.type = 'sine';
    lfoOsc.frequency.value = 0.32;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 290;
    lfoOsc.connect(lfoGain);
    lfoGain.connect(chordFilter.frequency);
    lfoOsc.start();

    const delaySend = ctx.createGain();
    delaySend.gain.value = 0.24;
    const delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = SIXTEENTH_SEC * 3;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1750;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.26;

    delaySend.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayFilter.connect(musicBus);

    chordBus.connect(chordFilter);
    chordFilter.connect(musicBus);
    chordFilter.connect(delaySend);

    musicBus.connect(actFilter);
    actFilter.connect(compressor);
    sfxBus.connect(compressor);

    compressor.connect(muteGain);
    muteGain.connect(analyser);
    analyser.connect(ctx.destination);

    this.muteGain = muteGain;
    this.actFilter = actFilter;
    this.musicBus = musicBus;
    this.sfxBus = sfxBus;
    this.chordBus = chordBus;
    this.chordFilter = chordFilter;
    this.analyser = analyser;
    this.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    this.noiseBuffer = this.createNoiseBuffer(ctx);
    this.lfoOsc = lfoOsc;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Starts or resumes the 118 BPM synth-house groove. Safe to invoke on first user gesture.
   */
  public async start(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Browser blocked until user interaction; keep graceful state.
        return;
      }
    }

    if (this.playing) return;

    this.playing = true;
    this.nextStepTime = ctx.currentTime + 0.04;
    this.lastBeatTimeSec = ctx.currentTime;

    this.schedulerId = window.setInterval(() => {
      this.scheduleAhead();
    }, LOOKAHEAD_MS);
  }

  /**
   * Pauses the groove loop without tearing down the audio context.
   */
  public pause(): void {
    this.playing = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.pendingBeatTimers.forEach((id) => window.clearTimeout(id));
    this.pendingBeatTimers.clear();
  }

  /**
   * Toggles mute smoothly across both the groove and micro-SFX. Returns new muted state.
   */
  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.ctx && this.muteGain) {
      const now = this.ctx.currentTime;
      this.muteGain.gain.cancelScheduledValues(now);
      this.muteGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.025);
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  /**
   * Transitions harmonic color & lowpass filter warmth across the 4 story acts (cards 0..13).
   */
  public setCardMood(cardIndex: number): void {
    let nextAct = 0;
    if (cardIndex >= 12) {
      nextAct = 3;
    } else if (cardIndex >= 8) {
      nextAct = 2;
    } else if (cardIndex >= 4) {
      nextAct = 1;
    }

    if (nextAct === this.actIndex) return;
    this.actIndex = nextAct;

    if (this.ctx && this.actFilter && this.chordFilter) {
      const now = this.ctx.currentTime;
      const profile = ACT_PROFILES[this.actIndex];
      this.actFilter.frequency.setTargetAtTime(profile.masterCutoff, now, 0.35);
      this.chordFilter.frequency.setTargetAtTime(profile.chordCutoff, now, 0.35);
    }
  }

  /**
   * Subscribes to quarter-note beat pulses synced to audio output. Returns unsubscribe callback.
   */
  public onBeat(cb: BeatCallback): () => void {
    this.beatListeners.add(cb);
    return () => {
      this.beatListeners.delete(cb);
    };
  }

  /**
   * Real-time normalized audio energy (0..1) combining AnalyserNode spectrum & beat envelope.
   */
  public getEnergy(): number {
    if (!this.playing || this.muted || !this.ctx || !this.analyser || !this.freqData) {
      return 0;
    }

    this.analyser.getByteFrequencyData(this.freqData);

    // Weight low & mid bins (kick, sub-bass, chord warmth)
    let weightedSum = 0;
    let weightTotal = 0;
    const binCount = Math.min(28, this.freqData.length);
    for (let i = 0; i < binCount; i++) {
      const weight = i < 8 ? 1.6 : 1.0;
      weightedSum += (this.freqData[i] / 255) * weight;
      weightTotal += weight;
    }
    const spectralEnergy = weightTotal > 0 ? clamp01((weightedSum / weightTotal) * 2.1) : 0;

    // Smooth beat-phase decay envelope for crisp 60fps reactivity
    const beatAge = Math.max(0, this.ctx.currentTime - this.lastBeatTimeSec);
    const envelope = this.lastBeatIntensity * Math.exp(-beatAge * 5.2);

    return clamp01(spectralEnergy * 0.65 + envelope * 0.35);
  }

  private scheduleAhead(): void {
    if (!this.playing || !this.ctx) return;

    while (this.nextStepTime < this.ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      this.nextStepTime += SIXTEENTH_SEC;
      this.currentStep = (this.currentStep + 1) % 64;
    }
  }

  private scheduleStep(step: number, time: number): void {
    if (!this.ctx || !this.musicBus) return;

    const bar = Math.floor(step / 16);
    const stepInBar = step % 16;
    const profile = ACT_PROFILES[this.actIndex];
    const chord = profile.chords[bar];
    const bassRoot = profile.bassRoots[bar];

    // 1. Gentle 4-on-the-floor kick (with soft bar-4 turnaround ghost kick)
    if (stepInBar % 4 === 0) {
      const accent = stepInBar === 0 ? 1.0 : stepInBar === 8 ? 0.92 : 0.84;
      this.triggerKick(time, accent);
      this.emitBeatAt(time, stepInBar === 0 ? 1.0 : stepInBar === 8 ? 0.88 : 0.74, profile.energyBias);
    } else if (bar === 3 && stepInBar === 14) {
      this.triggerKick(time, 0.45);
    }

    // 2. Warm filtered sub-bass groove (syncopated house pocket)
    const bassOffsets: Record<number, { semitones: number; dur: number; vel: number }> = {
      0: { semitones: 0, dur: 0.24, vel: 0.92 },
      3: { semitones: 0, dur: 0.16, vel: 0.65 },
      6: { semitones: 7, dur: 0.18, vel: 0.74 },
      8: { semitones: 0, dur: 0.22, vel: 0.85 },
      11: { semitones: 12, dur: 0.16, vel: 0.68 },
      14: { semitones: 10, dur: 0.15, vel: 0.62 },
    };
    const bassHit = bassOffsets[stepInBar];
    if (bassHit) {
      this.triggerSubBass(time, midiToHz(bassRoot + bassHit.semitones), bassHit.dur, bassHit.vel);
    }

    // 3. Soft Rhodes / filtered saw chord stabs (classic house syncopation)
    if (stepInBar === 0) {
      this.triggerChordStab(time, chord, 0.48, 0.88);
    } else if (stepInBar === 6) {
      this.triggerChordStab(time, chord, 0.26, 0.62);
    } else if (stepInBar === 10) {
      this.triggerChordStab(time, chord, 0.34, 0.74);
    } else if (this.actIndex >= 1 && bar % 2 === 1 && stepInBar === 14) {
      this.triggerChordStab(time, chord, 0.2, 0.48);
    }

    // 4. Crisp shaker / hi-hat pulse
    if (stepInBar % 4 === 2) {
      // Offbeat open-ish silky hat
      this.triggerHat(time, true, 0.85 * profile.hatGain);
    } else if (stepInBar % 2 === 0) {
      // Soft closed pulse
      this.triggerHat(time, false, 0.42 * profile.hatGain);
    } else if (stepInBar % 4 === 3) {
      // Subtle 16th shaker ghost
      this.triggerHat(time, false, 0.24 * profile.hatGain);
    }

    // 5. Warm tucked rim/clap on beats 2 & 4
    if (stepInBar === 4 || stepInBar === 12) {
      this.triggerClap(time, stepInBar === 12 ? 0.78 : 0.68);
    }
  }

  private emitBeatAt(audioTime: number, rawIntensity: number, energyBias: number): void {
    if (!this.ctx) return;
    const delayMs = Math.max(0, (audioTime - this.ctx.currentTime) * 1000);
    const beatIndex = this.totalBeats++;
    const intensity = clamp01(rawIntensity * energyBias);

    const timerId = window.setTimeout(() => {
      this.pendingBeatTimers.delete(timerId);
      if (!this.playing) return;
      this.lastBeatTimeSec = this.ctx ? this.ctx.currentTime : 0;
      this.lastBeatIntensity = intensity;
      this.beatListeners.forEach((cb) => {
        try {
          cb(beatIndex, intensity);
        } catch {
          // Ignore listener exceptions to protect audio scheduler
        }
      });
    }, delayMs);

    this.pendingBeatTimers.add(timerId);
  }

  private triggerKick(time: number, velocity: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.09);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.95 * velocity, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.26);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);

    osc.start(time);
    osc.stop(time + 0.28);
  }

  private triggerSubBass(time: number, freq: number, duration: number, velocity: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;

    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(freq, time);

    const warmOsc = ctx.createOscillator();
    warmOsc.type = 'triangle';
    warmOsc.frequency.setValueAtTime(freq * 2, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 2.2;
    filter.frequency.setValueAtTime(190, time);
    filter.frequency.exponentialRampToValueAtTime(420, time + 0.03);
    filter.frequency.exponentialRampToValueAtTime(210, time + duration);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.72;
    const warmGain = ctx.createGain();
    warmGain.gain.value = 0.22;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.68 * velocity, time + 0.012);
    env.gain.setValueAtTime(0.56 * velocity, time + duration * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.05);

    subOsc.connect(subGain);
    warmOsc.connect(warmGain);
    subGain.connect(filter);
    warmGain.connect(filter);
    filter.connect(env);
    env.connect(this.musicBus);

    subOsc.start(time);
    warmOsc.start(time);
    subOsc.stop(time + duration + 0.07);
    warmOsc.stop(time + duration + 0.07);
  }

  private triggerChordStab(
    time: number,
    notes: readonly number[],
    duration: number,
    velocity: number
  ): void {
    if (!this.ctx || !this.chordBus) return;
    const ctx = this.ctx;

    const voiceEnv = ctx.createGain();
    voiceEnv.gain.setValueAtTime(0.0001, time);
    voiceEnv.gain.linearRampToValueAtTime(0.22 * velocity, time + 0.016);
    voiceEnv.gain.exponentialRampToValueAtTime(0.08 * velocity, time + duration * 0.65);
    voiceEnv.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.14);
    voiceEnv.connect(this.chordBus);

    notes.forEach((midi, idx) => {
      const freq = midiToHz(midi);

      // Blend warm Rhodes-like triangle with subtly detuned soft saw
      const tri = ctx.createOscillator();
      tri.type = 'triangle';
      tri.frequency.setValueAtTime(freq, time);

      const saw = ctx.createOscillator();
      saw.type = 'sawtooth';
      saw.frequency.setValueAtTime(freq, time);
      saw.detune.setValueAtTime(idx % 2 === 0 ? -5 : 5, time);

      const triGain = ctx.createGain();
      triGain.gain.value = 0.65 / notes.length;

      const sawGain = ctx.createGain();
      sawGain.gain.value = 0.25 / notes.length;

      tri.connect(triGain);
      saw.connect(sawGain);
      triGain.connect(voiceEnv);
      sawGain.connect(voiceEnv);

      tri.start(time);
      saw.start(time);
      tri.stop(time + duration + 0.16);
      saw.stop(time + duration + 0.16);
    });
  }

  private triggerHat(time: number, open: boolean, velocity: number): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const ctx = this.ctx;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(open ? 7200 : 8800, time);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(open ? 10200 : 11400, time);
    bp.Q.value = 1.1;

    const dur = open ? 0.095 : 0.035;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime((open ? 0.14 : 0.085) * velocity, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    src.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(this.musicBus);

    src.start(time);
    src.stop(time + dur + 0.01);
  }

  private triggerClap(time: number, velocity: number): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const ctx = this.ctx;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, time);
    bp.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.18 * velocity, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.musicBus);

    src.start(time);
    src.stop(time + 0.1);
  }

  // ---------------------------------------------------------------------------
  // Tactile Micro-SFX
  // ---------------------------------------------------------------------------

  /**
   * Soft airy whoosh + warm chime when swiping/navigating between Wrapped cards.
   */
  public playTransition(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || this.muted) return;

    const now = ctx.currentTime;

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.4;
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.exponentialRampToValueAtTime(2200, now + 0.16);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.14, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

      noise.connect(bp);
      bp.connect(env);
      env.connect(this.sfxBus);

      noise.start(now);
      noise.stop(now + 0.21);
    }

    // Subtle rising harmonic shimmer
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);

    const oscEnv = ctx.createGain();
    oscEnv.gain.setValueAtTime(0.0001, now);
    oscEnv.gain.linearRampToValueAtTime(0.09, now + 0.02);
    oscEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(oscEnv);
    oscEnv.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Crisp tactile glass/wood pop for buttons, pills, and card interactions.
   */
  public playTap(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || this.muted) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.035);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.2, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(env);
    env.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /**
   * Musical quiz feedback: bright Abmaj9 arpeggio shimmer on correct, warm muted drop on miss.
   */
  public playQuizReveal(correct: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || this.muted) return;

    const now = ctx.currentTime;

    if (correct) {
      const notes = [68, 72, 75, 79]; // Ab4, C5, Eb5, G5
      notes.forEach((midi, idx) => {
        const start = now + idx * 0.055;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(midiToHz(midi), start);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(0.18, start + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);

        osc.connect(env);
        env.connect(this.sfxBus!);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    } else {
      const notes = [60, 55]; // C4 -> G3 warm gentle step
      notes.forEach((midi, idx) => {
        const start = now + idx * 0.085;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(midiToHz(midi), start);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(700, start);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(0.18, start + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

        osc.connect(lp);
        lp.connect(env);
        env.connect(this.sfxBus!);
        osc.start(start);
        osc.stop(start + 0.24);
      });
    }
  }

  /**
   * Ultra-crisp mechanical counter tick for animated number rollups.
   */
  public playTick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || this.muted) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.015);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.08, now + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(env);
    env.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.025);
  }

  /**
   * Tactile dual-stage camera shutter snap for Share / Export PNG.
   */
  public playShutter(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || this.muted) return;

    const now = ctx.currentTime;
    const clicks = [0, 0.055];

    clicks.forEach((offset, idx) => {
      const t = now + offset;
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(idx === 0 ? 2800 : 3600, t);
        bp.Q.value = 1.6;

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.18, t + 0.002);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

        src.connect(bp);
        bp.connect(env);
        env.connect(this.sfxBus!);
        src.start(t);
        src.stop(t + 0.04);
      }

      const body = ctx.createOscillator();
      body.type = 'sine';
      body.frequency.setValueAtTime(idx === 0 ? 220 : 180, t);
      body.frequency.exponentialRampToValueAtTime(90, t + 0.028);

      const bodyEnv = ctx.createGain();
      bodyEnv.gain.setValueAtTime(0.0001, t);
      bodyEnv.gain.linearRampToValueAtTime(0.14, t + 0.002);
      bodyEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

      body.connect(bodyEnv);
      bodyEnv.connect(this.sfxBus!);
      body.start(t);
      body.stop(t + 0.038);
    });
  }

  public dispose(): void {
    this.pause();
    if (this.lfoOsc) {
      try {
        this.lfoOsc.stop();
      } catch {
        // Ignore if already stopped
      }
      this.lfoOsc = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const wrappedAudio = new WrappedAudioEngine();
export default wrappedAudio;
