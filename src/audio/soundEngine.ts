/**
 * Procedural cinematic horror soundtrack & SFX engine built with Web Audio API.
 * 100% original, zero external asset dependencies, loops seamlessly,
 * and respects separate Music / SFX toggles and master volume control.
 */

export type MusicMood = 'off' | 'ambient' | 'tension' | 'high_tension' | 'victory';

interface AudioSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number; // 0 to 1
}

class CyberSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private droneNodes: { osc: OscillatorNode; gain: GainNode }[] = [];
  private droneFilter: BiquadFilterNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private pulseTimer: number | null = null;
  private echoTimer: number | null = null;
  private pulseStep = 0;

  private currentMood: MusicMood = 'off';
  private settings: AudioSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    volume: 0.65,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.settings.volume;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      // Keep background music quieter than dialogue and SFX as requested
      this.musicGain.gain.value = this.settings.musicEnabled ? 0.36 : 0;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.settings.sfxEnabled ? 0.85 : 0;
      this.sfxGain.connect(this.masterGain);

      // Generate reusable soft white noise buffer for wind, pneumatics, static
      const sampleRate = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, sampleRate * 2, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public updateSettings(next: Partial<AudioSettings>): void {
    this.settings = { ...this.settings, ...next };
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, this.settings.volume)), now, 0.06);
    this.musicGain.gain.setTargetAtTime(this.settings.musicEnabled ? 0.36 : 0, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxEnabled ? 0.85 : 0, now, 0.05);
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  private clearLoops(): void {
    if (this.pulseTimer !== null) {
      window.clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }
    if (this.echoTimer !== null) {
      window.clearInterval(this.echoTimer);
      this.echoTimer = null;
    }
  }

  private stopDrone(fadeSeconds = 0.6): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const node of this.droneNodes) {
      try {
        node.gain.gain.cancelScheduledValues(now);
        node.gain.gain.setTargetAtTime(0.0001, now, fadeSeconds / 4);
        node.osc.stop(now + fadeSeconds + 0.1);
      } catch {
        // oscillator may already be stopped
      }
    }
    this.droneNodes = [];
    if (this.lfoOsc) {
      try {
        this.lfoOsc.stop(now + fadeSeconds + 0.1);
      } catch {
        // ignore
      }
      this.lfoOsc = null;
    }
    this.droneFilter = null;
  }

  public setMusicMood(mood: MusicMood): void {
    if (mood === this.currentMood) return;
    this.currentMood = mood;

    if (mood === 'off') {
      this.clearLoops();
      this.stopDrone(0.5);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    this.clearLoops();

    if (mood === 'victory') {
      this.stopDrone(0.35);
      this.startVictoryMusic();
      return;
    }

    // Start dark cinematic drone bed if not already active
    if (this.droneNodes.length === 0) {
      this.startDarkDrone(ctx);
    }

    const now = ctx.currentTime;
    if (this.droneFilter) {
      const targetCutoff =
        mood === 'ambient' ? 190 : mood === 'tension' ? 280 : 410;
      this.droneFilter.frequency.setTargetAtTime(targetCutoff, now, 0.8);
    }

    // Suspenseful electronic heartbeat & subtle clockwork pulse
    this.pulseStep = 0;
    const intervalMs =
      mood === 'ambient' ? 950 : mood === 'tension' ? 620 : 430;

    this.pulseTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled || !this.ctx || !this.musicGain) return;
      this.triggerMusicPulse(mood);
    }, intervalMs);

    // Distant metallic echoes & eerie laboratory resonance
    this.echoTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled || !this.ctx || !this.musicGain) return;
      if (Math.random() < 0.72) {
        this.triggerMetallicEcho(mood === 'high_tension');
      }
    }, mood === 'ambient' ? 6200 : 4600);
  }

  private startDarkDrone(ctx: AudioContext): void {
    if (!this.musicGain) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    filter.Q.value = 2.4;
    filter.connect(this.musicGain);
    this.droneFilter = filter;

    // Subtle slow breathing LFO on the filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.085;
    lfoGain.gain.value = 65;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);
    this.lfoOsc = lfo;

    // Layered deep mysterious drones (C1, G1, slightly detuned C2, eerie Eb2)
    const freqs: { f: number; type: OscillatorType; vol: number; detune: number }[] = [
      { f: 32.7, type: 'sawtooth', vol: 0.24, detune: -4 },
      { f: 49.0, type: 'triangle', vol: 0.2, detune: 5 },
      { f: 65.41, type: 'sawtooth', vol: 0.09, detune: 8 },
      { f: 77.78, type: 'sine', vol: 0.08, detune: -6 },
    ];

    for (const item of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = item.type;
      osc.frequency.value = item.f;
      osc.detune.value = item.detune;
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      gain.gain.setTargetAtTime(item.vol, now, 1.4);
      this.droneNodes.push({ osc, gain });
    }
  }

  private triggerMusicPulse(mood: MusicMood): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    const now = ctx.currentTime;
    const step = this.pulseStep % 8;
    this.pulseStep++;

    // Deep suspenseful low electronic pulse on beats
    if (mood === 'ambient') {
      if (step === 0 || step === 4) {
        this.playSubPulse(ctx, 55, 0.22, 0.35);
      }
      if (step % 2 === 1) {
        this.playAmbientTick(ctx, 0.045);
      }
    } else if (mood === 'tension') {
      if (step === 0 || step === 3 || step === 6) {
        this.playSubPulse(ctx, step === 6 ? 61.74 : 55, 0.26, 0.28);
      }
      this.playAmbientTick(ctx, step % 2 === 0 ? 0.065 : 0.035);
      if (step === 2 || step === 7) {
        this.playEerieStringNote(ctx, step === 2 ? 155.56 : 146.83, 0.05, 0.9);
      }
    } else if (mood === 'high_tension') {
      if (step % 2 === 0) {
        this.playSubPulse(ctx, step === 6 ? 65.41 : 55, 0.32, 0.2);
      }
      this.playAmbientTick(ctx, 0.08);
      if (step === 1 || step === 5) {
        this.playEerieStringNote(ctx, step === 1 ? 164.81 : 155.56, 0.06, 0.65);
      }
    }
  }

  private playSubPulse(ctx: AudioContext, freq: number, volume: number, decay: number): void {
    if (!this.musicGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.4, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + decay);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + decay + 0.04);
  }

  private playAmbientTick(ctx: AudioContext, volume: number): void {
    if (!this.musicGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3400;
    filter.Q.value = 5.5;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(now);
    src.stop(now + 0.035);
  }

  private playEerieStringNote(ctx: AudioContext, freq: number, volume: number, duration: number): void {
    if (!this.musicGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    filter.type = 'bandpass';
    filter.frequency.value = freq * 2.5;
    filter.Q.value = 3;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private triggerMetallicEcho(intense: boolean): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    const now = ctx.currentTime;
    const baseFreq = intense ? 520 + Math.random() * 240 : 280 + Math.random() * 190;

    for (let tap = 0; tap < 3; tap++) {
      const start = now + tap * 0.42;
      const amp = (0.045 / (tap + 1)) * (intense ? 1.25 : 1);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.86, start + 0.7);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(amp, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(start);
      osc.stop(start + 0.8);
    }
  }

  private startVictoryMusic(): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    const now = ctx.currentTime;

    // Warm, epic cinematic C major 9 chord swell
    const chord = [65.41, 130.81, 164.81, 196.0, 246.94, 293.66];
    for (let i = 0; i < chord.length; i++) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = i < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.value = chord[i];
      osc.detune.value = (i % 2 === 0 ? -1 : 1) * 3;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(1600, now + 3.2);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(i < 2 ? 0.14 : 0.09, now + 1.4);
      gain.gain.setTargetAtTime(i < 2 ? 0.1 : 0.065, now + 3.5, 1.5);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      this.droneNodes.push({ osc, gain });
    }

    // Gentle triumphant arpeggio chime loop
    const arpNotes = [261.63, 329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63];
    let idx = 0;
    this.pulseTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled || !this.ctx || !this.musicGain) return;
      const t = this.ctx.currentTime;
      const freq = arpNotes[idx % arpNotes.length];
      idx++;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 1.15);
    }, 520);
  }

  // ---- Sound Effects ----

  public playMonitorBoot(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.settings.sfxEnabled) return;
    const now = ctx.currentTime;

    // Relay click
    this.playButtonClick();

    // Subtle rising phosphor tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.55);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  public playGameStart(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.settings.sfxEnabled) return;
    const now = ctx.currentTime;

    // Deep cinematic sub-boom / trailer BRAAM
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(82.41, now);
    osc1.frequency.exponentialRampToValueAtTime(41.2, now + 1.8);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(110, now);
    osc2.frequency.exponentialRampToValueAtTime(32.7, now + 2.0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 1.9);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.2);
    osc2.stop(now + 2.2);
  }

  public playCorrect(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.settings.sfxEnabled) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const start = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.52);
    });
  }

  public playWrong(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.settings.sfxEnabled) return;
    const now = ctx.currentTime;

    // Dissonant suspenseful digital error pulse
    [138.59, 130.81].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      osc.frequency.linearRampToValueAtTime(freq * 0.85, now + 0.55);
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      gain.gain.setValueAtTime(0.0001, now + i * 0.05);
      gain.gain.linearRampToValueAtTime(0.18, now + i * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + i * 0.05);
      osc.stop(now + 0.62);
    });
  }

  public playTick(urgent: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.settings.sfxEnabled) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = urgent ? 'square' : 'sine';
    osc.frequency.setValueAtTime(urgent ? 980 : 580, now);
    osc.frequency.exponentialRampToValueAtTime(urgent ? 640 : 420, now + 0.08);
    gain.gain.setValueAtTime(urgent ? 0.14 : 0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (urgent ? 0.14 : 0.05));
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playDoorUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.settings.sfxEnabled) return;
    const now = ctx.currentTime;

    // 1. Electronic unlock latch chime
    const latch = ctx.createOscillator();
    const lGain = ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(440, now);
    latch.frequency.setValueAtTime(660, now + 0.12);
    lGain.gain.setValueAtTime(0.16, now);
    lGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    latch.connect(lGain);
    lGain.connect(this.sfxGain);
    latch.start(now);
    latch.stop(now + 0.35);

    // 2. Pneumatic air hiss release
    if (this.noiseBuffer) {
      const hiss = ctx.createBufferSource();
      hiss.buffer = this.noiseBuffer;
      const hFilter = ctx.createBiquadFilter();
      hFilter.type = 'bandpass';
      hFilter.frequency.setValueAtTime(2200, now + 0.18);
      hFilter.frequency.exponentialRampToValueAtTime(650, now + 1.4);
      hFilter.Q.value = 1.6;
      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.0001, now + 0.18);
      hGain.gain.linearRampToValueAtTime(0.22, now + 0.28);
      hGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      hiss.connect(hFilter);
      hFilter.connect(hGain);
      hGain.connect(this.sfxGain);
      hiss.start(now + 0.18);
      hiss.stop(now + 1.5);
    }

    // 3. Heavy metallic sliding rumble
    const rumble = ctx.createOscillator();
    const rFilter = ctx.createBiquadFilter();
    const rGain = ctx.createGain();
    rumble.type = 'sawtooth';
    rumble.frequency.setValueAtTime(62, now + 0.22);
    rumble.frequency.linearRampToValueAtTime(36, now + 1.75);
    rFilter.type = 'lowpass';
    rFilter.frequency.value = 140;
    rGain.gain.setValueAtTime(0.0001, now + 0.22);
    rGain.gain.linearRampToValueAtTime(0.32, now + 0.38);
    rGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
    rumble.connect(rFilter);
    rFilter.connect(rGain);
    rGain.connect(this.sfxGain);
    rumble.start(now + 0.22);
    rumble.stop(now + 1.9);
  }

  public playVaultFinaleImpact(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.settings.sfxEnabled) return;
    const now = ctx.currentTime;

    // Dramatic electronic vault impact & resonant tail
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 2.2);
    subGain.gain.setValueAtTime(0.55, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    sub.connect(subGain);
    subGain.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 2.5);

    this.playDoorUnlock();
  }

  public playHint(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.settings.sfxEnabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.22);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  public playButtonClick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.settings.sfxEnabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }
}

export const soundEngine = new CyberSoundEngine();
