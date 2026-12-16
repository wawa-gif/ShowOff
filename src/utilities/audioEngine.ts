/**
 * Procedural Web Audio API foley, retro game-show SFX, and ambient jazz-broadcast synth.
 * Generates tactile cardstock snaps, deal riffles, discard whooshes,
 * ascending Balatro-style scoring pops, and late-night studio pads with zero external assets.
 */
export type ScorePopKind = 'points' | 'mult' | 'combo' | 'final';

const AMBIENT_CHORDS: readonly number[][] = [
  [130.81, 196.0, 246.94, 293.66], // Cmaj9
  [110.0, 164.81, 220.0, 246.94], // Am9
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 349.23], // G7
];

// Upbeat 16-step A minor synthwave bass & arcade arpeggio sequence
const PROCTOR_BASS_PATTERN: readonly number[] = [
  110.0, 0, 110.0, 110.0, 130.81, 0, 146.83, 0,
  164.81, 0, 146.83, 130.81, 98.0, 0, 110.0, 123.47,
];

const PROCTOR_ARP_PATTERN: readonly number[] = [
  440.0, 523.25, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25,
  880.0, 659.25, 587.33, 523.25, 392.0, 493.88, 587.33, 659.25,
];

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private volume = 0.65;
  private musicVolume = 0.3;
  private muted = false;
  private lastHoverAtMs = 0;
  private musicTimer: number | null = null;
  private resumeTimer: number | null = null;
  private musicWanted = false;
  private visibilityHooked = false;
  private chordIndex = 0;
  private musicMode: 'ambient' | 'proctor' = 'ambient';
  private proctorCorruption = 0;
  private proctorStep = 0;

  private ensureVisibilityListener(): void {
    if (this.visibilityHooked || typeof document === 'undefined') return;
    this.visibilityHooked = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.resumeTimer !== null && typeof window !== 'undefined') {
          window.clearTimeout(this.resumeTimer);
          this.resumeTimer = null;
        }
        if (this.musicTimer !== null && typeof window !== 'undefined') {
          window.clearInterval(this.musicTimer);
          this.musicTimer = null;
        }
        return;
      }

      if (
        this.musicWanted &&
        !this.muted &&
        this.musicVolume > 0.001 &&
        this.musicTimer === null &&
        typeof window !== 'undefined'
      ) {
        if (this.resumeTimer !== null) {
          window.clearTimeout(this.resumeTimer);
        }
        // Let Chromium finish restoring/painting the tab before restarting Web Audio loops
        this.resumeTimer = window.setTimeout(() => {
          this.resumeTimer = null;
          if (
            typeof document !== 'undefined' &&
            !document.hidden &&
            this.musicWanted
          ) {
            this.startAmbientMusic();
          }
        }, 120);
      }
    });
  }

  setMusicMode(mode: 'ambient' | 'proctor', corruptionLevel = 0): void {
    const clamped = Math.max(0, Math.min(5, Math.floor(corruptionLevel)));
    if (this.musicMode === mode && this.proctorCorruption === clamped) {
      return;
    }
    const shouldBeActive = this.musicTimer !== null || this.musicWanted;
    this.musicMode = mode;
    this.proctorCorruption = clamped;
    if (shouldBeActive) {
      this.stopAmbientMusic();
      this.startAmbientMusic();
    }
  }

  setSettings(volume: number, muted: boolean, musicVolume = this.musicVolume): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    this.muted = muted;

    if (this.muted || this.musicVolume <= 0.001) {
      this.stopAmbientMusic();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getContext(): AudioContext | null {
    if (this.muted || this.volume <= 0.001) return null;
    return this.ensureContext();
  }

  startAmbientMusic(): void {
    if (this.muted || this.musicVolume <= 0.001) return;
    if (typeof window === 'undefined') return;
    this.ensureVisibilityListener();
    this.musicWanted = true;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (this.musicTimer !== null) return;

    if (this.musicMode === 'proctor') {
      const stepMs = Math.max(
        92,
        Math.round(118 - this.proctorCorruption * 4.5)
      );
      const dur = stepMs / 1000;

      const playProctorStep = () => {
        if (this.muted || this.musicVolume <= 0.001) {
          this.stopAmbientMusic();
          return;
        }
        if (typeof document !== 'undefined' && document.hidden) return;
        const ctx = this.ensureContext();
        if (!ctx || ctx.state !== 'running') return;

        const step = this.proctorStep % 16;
        this.proctorStep += 1;
        const now = ctx.currentTime;
        const mVol = this.musicVolume;

        // Driving kick pulse on quarter beats
        if (step % 4 === 0) {
          const kickOsc = ctx.createOscillator();
          const kickGain = ctx.createGain();
          kickOsc.type = 'sine';
          kickOsc.frequency.setValueAtTime(128, now);
          kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
          kickGain.gain.setValueAtTime(0.11 * mVol, now);
          kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
          kickOsc.connect(kickGain);
          kickGain.connect(ctx.destination);
          kickOsc.start(now);
          kickOsc.stop(now + 0.11);
        }

        // Crisp off-beat hi-hat
        if (step % 2 === 1) {
          const hat = ctx.createBufferSource();
          hat.buffer = this.getNoiseBuffer(ctx);
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(5200, now);
          const hatGain = ctx.createGain();
          hatGain.gain.setValueAtTime(
            (step % 4 === 2 ? 0.045 : 0.025) * mVol,
            now
          );
          hatGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
          hat.connect(hp);
          hp.connect(hatGain);
          hatGain.connect(ctx.destination);
          hat.start(now);
          hat.stop(now + 0.04);
        }

        // Syncopated synthwave bassline
        const bassFreq = PROCTOR_BASS_PATTERN[step];
        if (bassFreq > 0) {
          const bassOsc = ctx.createOscillator();
          const bassFilter = ctx.createBiquadFilter();
          const bassGain = ctx.createGain();
          bassOsc.type = 'sawtooth';
          bassOsc.frequency.setValueAtTime(bassFreq, now);
          bassFilter.type = 'lowpass';
          bassFilter.frequency.setValueAtTime(
            420 + this.proctorCorruption * 55,
            now
          );
          bassGain.gain.setValueAtTime(0.055 * mVol, now);
          bassGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.92);
          bassOsc.connect(bassFilter);
          bassFilter.connect(bassGain);
          bassGain.connect(ctx.destination);
          bassOsc.start(now);
          bassOsc.stop(now + dur + 0.01);
        }

        // Upbeat driving arcade arpeggio
        const arpFreq = PROCTOR_ARP_PATTERN[step];
        const arpOsc = ctx.createOscillator();
        const arpGain = ctx.createGain();
        arpOsc.type = step % 2 === 0 ? 'triangle' : 'square';
        arpOsc.frequency.setValueAtTime(arpFreq, now);
        arpGain.gain.setValueAtTime(
          (step % 2 === 0 ? 0.034 : 0.02) * mVol,
          now
        );
        arpGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.85);
        arpOsc.connect(arpGain);
        arpGain.connect(ctx.destination);
        arpOsc.start(now);
        arpOsc.stop(now + dur + 0.01);
      };

      playProctorStep();
      this.musicTimer = window.setInterval(playProctorStep, stepMs);
      return;
    }

    const playNextChord = () => {
      if (this.muted || this.musicVolume <= 0.001) {
        this.stopAmbientMusic();
        return;
      }
      if (typeof document !== 'undefined' && document.hidden) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const chord = AMBIENT_CHORDS[this.chordIndex % AMBIENT_CHORDS.length];
      this.chordIndex += 1;

      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.connect(ctx.destination);

      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        const level = (idx === 0 ? 0.032 : 0.018) * this.musicVolume;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(level, now + 0.9);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

        osc.connect(gain);
        gain.connect(filter);
        osc.start(now);
        osc.stop(now + 3.9);
      });
    };

    playNextChord();
    this.musicTimer = window.setInterval(playNextChord, 3800);
  }

  stopAmbientMusic(): void {
    this.musicWanted = false;
    if (this.resumeTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.resumeTimer);
      this.resumeTimer = null;
    }
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.16,
    delaySec = 0
  ): void {
    if (typeof document !== 'undefined' && document.hidden) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        startTime + durationSec
      );
    }

    const peak = Math.max(0.0005, gainLevel * this.volume);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  }

  private playNoiseBurst(params: {
    durationSec: number;
    filterType: BiquadFilterType;
    freqStart: number;
    freqEnd?: number;
    q?: number;
    gainLevel?: number;
    delaySec?: number;
  }): void {
    if (typeof document !== 'undefined' && document.hidden) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const {
      durationSec,
      filterType,
      freqStart,
      freqEnd,
      q = 1.8,
      gainLevel = 0.1,
      delaySec = 0,
    } = params;

    const startTime = ctx.currentTime + delaySec;
    const source = ctx.createBufferSource();
    source.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, startTime);
    filter.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd && freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, freqEnd),
        startTime + durationSec
      );
    }

    const gain = ctx.createGain();
    const peak = Math.max(0.0005, gainLevel * this.volume);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(startTime);
    source.stop(startTime + durationSec + 0.02);
  }

  playMenuHover(): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastHoverAtMs < 55) return;
    this.lastHoverAtMs = now;
    this.playTone(580, 740, 0.045, 'sine', 0.05);
  }

  playCardHover(cardIndex = 0): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastHoverAtMs < 38) return;
    this.lastHoverAtMs = now;

    const clamped = Math.max(0, Math.min(12, cardIndex));
    const basePitch = 460 + clamped * 24;
    this.playNoiseBurst({
      durationSec: 0.032,
      filterType: 'highpass',
      freqStart: 2200,
      q: 0.9,
      gainLevel: 0.035,
    });
    this.playTone(basePitch, basePitch * 1.14, 0.04, 'sine', 0.042);
  }

  playCardSelect(selectionCount = 1): void {
    this.startAmbientMusic();
    const step = Math.max(1, Math.min(12, selectionCount));
    const pitch = 470 + step * 38;
    this.playNoiseBurst({
      durationSec: 0.045,
      filterType: 'bandpass',
      freqStart: 1950,
      freqEnd: 2800,
      q: 2.2,
      gainLevel: 0.095,
    });
    this.playTone(pitch, pitch * 1.32, 0.075, 'triangle', 0.13);
    this.playTone(pitch * 1.5, pitch * 1.5, 0.055, 'sine', 0.05, 0.015);
  }

  playCardDeselect(): void {
    this.playNoiseBurst({
      durationSec: 0.038,
      filterType: 'bandpass',
      freqStart: 1400,
      freqEnd: 900,
      q: 1.6,
      gainLevel: 0.07,
    });
    this.playTone(430, 260, 0.075, 'triangle', 0.1);
  }

  playCardReorder(): void {
    this.playNoiseBurst({
      durationSec: 0.03,
      filterType: 'bandpass',
      freqStart: 2400,
      q: 2.0,
      gainLevel: 0.06,
    });
    this.playTone(620, 760, 0.045, 'triangle', 0.08);
  }

  playCardDeal(count = 10): void {
    const flicks = Math.max(1, Math.min(10, count));
    for (let i = 0; i < flicks; i++) {
      const delay = i * 0.034;
      const pitch = 300 + i * 24;
      this.playNoiseBurst({
        durationSec: 0.038,
        filterType: 'bandpass',
        freqStart: 1600 + i * 90,
        freqEnd: 2400 + i * 90,
        q: 1.8,
        gainLevel: 0.065,
        delaySec: delay,
      });
      this.playTone(pitch, pitch * 1.25, 0.045, 'sine', 0.055, delay);
    }
  }

  playDiscard(count = 3): void {
    const tosses = Math.max(1, Math.min(5, count));
    this.playNoiseBurst({
      durationSec: 0.18,
      filterType: 'bandpass',
      freqStart: 1850,
      freqEnd: 420,
      q: 1.4,
      gainLevel: 0.14,
    });
    for (let i = 0; i < tosses; i++) {
      const delay = i * 0.045;
      this.playTone(340 - i * 25, 160, 0.09, 'triangle', 0.08, delay);
    }
  }

  playButtonClick(): void {
    this.startAmbientMusic();
    this.playTone(640, 480, 0.045, 'triangle', 0.07);
  }

  playSlotReelSpin(): void {
    // 3 mechanical drum ratchets followed by staggered reel-lock chimes
    for (let i = 0; i < 4; i++) {
      this.playNoiseBurst({
        durationSec: 0.025,
        filterType: 'bandpass',
        freqStart: 1300 + i * 180,
        q: 2.5,
        gainLevel: 0.055,
        delaySec: i * 0.035,
      });
    }
    this.playTone(520, 620, 0.06, 'triangle', 0.09, 0.08);
    this.playTone(660, 780, 0.06, 'triangle', 0.09, 0.155);
    this.playTone(880, 1046, 0.08, 'triangle', 0.11, 0.23);
  }

  playCardScorePop(stepIndex = 0, kind: ScorePopKind = 'points'): void {
    if (kind === 'points') {
      const semitone = Math.min(18, Math.max(0, stepIndex));
      const freq = 370 * Math.pow(2, semitone / 12);
      this.playNoiseBurst({
        durationSec: 0.028,
        filterType: 'highpass',
        freqStart: 2500,
        q: 1.0,
        gainLevel: 0.05,
      });
      this.playTone(freq, freq * 1.15, 0.085, 'triangle', 0.14);
      this.playTone(freq * 2, freq * 2, 0.06, 'sine', 0.055, 0.01);
      return;
    }

    if (kind === 'mult') {
      const freq = 440 + Math.min(10, stepIndex) * 28;
      this.playTone(130, 85, 0.11, 'sine', 0.14);
      this.playTone(freq, freq * 1.25, 0.12, 'sawtooth', 0.09);
      this.playTone(freq * 1.5, freq * 1.5, 0.12, 'triangle', 0.09, 0.02);
      return;
    }

    if (kind === 'combo') {
      const chord = [523.25, 659.25, 783.99, 987.77];
      chord.forEach((n, idx) => {
        this.playTone(n, n * 1.02, 0.16, 'triangle', 0.11, idx * 0.025);
      });
      return;
    }

    this.playTone(110, 75, 0.18, 'sine', 0.18);
    this.playTone(523.25, 523.25, 0.16, 'triangle', 0.14, 0);
    this.playTone(783.99, 783.99, 0.2, 'triangle', 0.15, 0.05);
    this.playTone(1046.5, 1046.5, 0.28, 'triangle', 0.17, 0.11);
  }

  playScoreTick(stepIndex = 0): void {
    this.playCardScorePop(stepIndex, 'points');
  }

  playBossEncounter(): void {
    this.playNoiseBurst({
      durationSec: 0.25,
      filterType: 'bandpass',
      freqStart: 420,
      freqEnd: 180,
      q: 2.0,
      gainLevel: 0.12,
    });
    this.playTone(110, 82.41, 0.35, 'sawtooth', 0.13, 0);
    this.playTone(164.81, 155.56, 0.35, 'triangle', 0.11, 0.1);
  }

  playSignalLost(): void {
    this.playNoiseBurst({
      durationSec: 0.38,
      filterType: 'bandpass',
      freqStart: 2200,
      freqEnd: 500,
      q: 0.9,
      gainLevel: 0.16,
    });
    this.playTone(220, 75, 0.4, 'sawtooth', 0.12, 0.05);
  }

  playCorrect(): void {
    this.playTone(523.25, 523.25, 0.11, 'triangle', 0.15, 0);
    this.playTone(659.25, 659.25, 0.11, 'triangle', 0.15, 0.07);
    this.playTone(783.99, 783.99, 0.14, 'triangle', 0.17, 0.14);
    this.playTone(1046.5, 1046.5, 0.24, 'triangle', 0.19, 0.21);
  }

  playIncorrect(): void {
    this.playNoiseBurst({
      durationSec: 0.12,
      filterType: 'lowpass',
      freqStart: 700,
      q: 1.2,
      gainLevel: 0.08,
    });
    this.playTone(165, 128, 0.22, 'sawtooth', 0.15, 0);
    this.playTone(138, 102, 0.28, 'sawtooth', 0.14, 0.13);
  }

  playRoundWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.18, 'triangle', 0.16, idx * 0.075);
    });
  }

  playRoundLoss(): void {
    this.playSignalLost();
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.96, 0.22, 'sawtooth', 0.12, idx * 0.13);
    });
  }

  playShopBuy(): void {
    this.playTone(783.99, 1046.5, 0.08, 'triangle', 0.14, 0);
    this.playTone(1046.5, 1318.5, 0.14, 'triangle', 0.16, 0.06);
  }

  playShopSell(): void {
    this.playTone(659.25, 523.25, 0.08, 'triangle', 0.12, 0);
    this.playTone(523.25, 392.0, 0.12, 'triangle', 0.12, 0.06);
  }

  playShopReroll(): void {
    this.playNoiseBurst({
      durationSec: 0.11,
      filterType: 'bandpass',
      freqStart: 1500,
      freqEnd: 2400,
      q: 1.8,
      gainLevel: 0.09,
    });
    this.playTone(440, 620, 0.06, 'triangle', 0.08, 0.02);
    this.playTone(550, 740, 0.07, 'triangle', 0.09, 0.07);
  }

  playItemUse(): void {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.03, 0.11, 'sine', 0.12, idx * 0.035);
    });
  }

  playEntityAwaken(): void {
    this.playNoiseBurst({
      durationSec: 0.42,
      filterType: 'bandpass',
      freqStart: 950,
      freqEnd: 240,
      q: 2.4,
      gainLevel: 0.18,
    });
    // Dissonant tritone drone + eerie broadcast toll
    this.playTone(55, 49, 0.75, 'sawtooth', 0.14, 0);
    this.playTone(77.78, 73.42, 0.75, 'sine', 0.16, 0.02);
    this.playTone(233.08, 220, 0.55, 'triangle', 0.1, 0.14);
  }

  playEntityTick(secondsLeft: number): void {
    const urgent = secondsLeft <= 5;
    const freq = urgent ? 1080 : 760;
    this.playNoiseBurst({
      durationSec: 0.022,
      filterType: 'highpass',
      freqStart: 2800,
      q: 1.4,
      gainLevel: urgent ? 0.07 : 0.04,
    });
    this.playTone(freq, freq * 0.85, 0.045, 'triangle', urgent ? 0.09 : 0.05);
  }

  playCorruptionSpike(level: number): void {
    this.playNoiseBurst({
      durationSec: 0.24,
      filterType: 'bandpass',
      freqStart: 1200 + level * 220,
      freqEnd: 340,
      q: 2.2,
      gainLevel: 0.14,
    });
    this.playTone(73.42 + level * 9, 146.83 + level * 14, 0.28, 'sawtooth', 0.11);
  }
}

export const audioEngine = new RetroAudioEngine();
