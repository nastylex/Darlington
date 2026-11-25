// Web Audio API synthesizer for an upbeat, energetic 118 BPM motivational pop preview
// representing Darlington's debut single "Story of My Life".

export class PopPreviewEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private isMuted = false;
  private timerId: number | null = null;
  private startTime = 0;
  private pausedAt = 0;
  private readonly duration = 32; // 32-second seamless loop preview
  private onTick?: (currentTime: number, duration: number, playing: boolean) => void;
  private rafId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;

  // 118 BPM -> 16th note = 60 / 118 / 4 ≈ 0.1271s
  private readonly stepDuration = 60 / 118 / 4;

  // Uplifting pop progression in F# Major / Ab Major feel (Bright, energetic: F# - C# - D#m - B)
  // Frequencies in Hz
  private readonly chords = [
    [369.99, 466.16, 554.37], // F# major
    [277.18, 349.23, 415.30], // C# major
    [311.13, 369.99, 466.16], // D# minor
    [246.94, 311.13, 369.99], // B major
  ];

  private readonly bassNotes = [92.5, 138.59, 155.56, 123.47]; // F#2, C#3, D#3, B2

  private readonly leadPattern = [
    739.99, 0, 622.25, 0, 554.37, 622.25, 739.99, 0,
    830.61, 0, 739.99, 0, 622.25, 0, 554.37, 0,
    622.25, 0, 554.37, 0, 466.16, 554.37, 622.25, 0,
    554.37, 0, 466.16, 0, 493.88, 554.37, 622.25, 0,
  ];

  constructor(onTick?: (currentTime: number, duration: number, playing: boolean) => void) {
    this.onTick = onTick;
  }

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.42;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public togglePlay(): boolean {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  public play(fromSeconds?: number) {
    this.ensureContext();
    if (!this.ctx) return;

    if (typeof fromSeconds === 'number') {
      this.pausedAt = Math.max(0, Math.min(fromSeconds, this.duration));
    }

    this.isPlaying = true;
    this.startTime = this.ctx.currentTime - this.pausedAt;
    this.currentStep = Math.floor(this.pausedAt / this.stepDuration);
    this.nextStepTime = this.ctx.currentTime + 0.03;

    this.scheduler();
    this.tickLoop();
  }

  public pause() {
    if (!this.isPlaying || !this.ctx) return;
    this.pausedAt = (this.ctx.currentTime - this.startTime) % this.duration;
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.onTick?.(this.pausedAt, this.duration, false);
  }

  public seek(seconds: number) {
    const clamped = Math.max(0, Math.min(seconds, this.duration));
    if (this.isPlaying) {
      if (this.timerId !== null) window.clearTimeout(this.timerId);
      if (this.rafId !== null) cancelAnimationFrame(this.rafId);
      this.play(clamped);
    } else {
      this.pausedAt = clamped;
      this.onTick?.(this.pausedAt, this.duration, false);
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.03);
    }
  }

  public getDuration() {
    return this.duration;
  }

  public destroy() {
    this.pause();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private scheduler = () => {
    if (!this.isPlaying || !this.ctx) return;
    while (this.nextStepTime < this.ctx.currentTime + 0.12) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      this.nextStepTime += this.stepDuration;
      this.currentStep += 1;
    }
    this.timerId = window.setTimeout(this.scheduler, 25);
  };

  private tickLoop = () => {
    if (!this.isPlaying || !this.ctx) return;
    const elapsed = this.ctx.currentTime - this.startTime;
    if (elapsed >= this.duration) {
      this.pausedAt = 0;
      this.startTime = this.ctx.currentTime;
    }
    const displayTime = (this.ctx.currentTime - this.startTime) % this.duration;
    this.onTick?.(displayTime, this.duration, true);
    this.rafId = requestAnimationFrame(this.tickLoop);
  };

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.masterGain) return;
    const stepInBar = step % 16;
    const barIndex = Math.floor(step / 16) % 4;

    // 4-on-the-floor pop kick
    if (stepInBar % 4 === 0) {
      this.triggerKick(time);
    }

    // Crisp pop clap/snare on beats 2 & 4
    if (stepInBar === 4 || stepInBar === 12) {
      this.triggerSnare(time);
    }

    // Energetic 8th-note hi-hat
    if (stepInBar % 2 === 1) {
      this.triggerHat(time);
    }

    // Warm rhythmic synth chords
    if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10) {
      this.triggerChord(this.chords[barIndex], time, stepInBar === 0 ? 0.38 : 0.22);
    }

    // Driving octave bass
    if (stepInBar === 0 || stepInBar === 3 || stepInBar === 8 || stepInBar === 11) {
      const freq = this.bassNotes[barIndex] * (stepInBar === 11 ? 2 : 1);
      this.triggerBass(freq, time);
    }

    // Uplifting pop melody hook
    const leadFreq = this.leadPattern[step % this.leadPattern.length];
    if (leadFreq > 0) {
      this.triggerLead(leadFreq, time);
    }
  }

  private triggerKick(time: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    gain.gain.setValueAtTime(0.65, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.19);
  }

  private triggerSnare(time: number) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * 0.14;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.045));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1100;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
  }

  private triggerHat(time: number) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * 0.04;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.012));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6800;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.09, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
  }

  private triggerChord(freqs: number[], time: number, dur: number) {
    if (!this.ctx || !this.masterGain) return;
    freqs.forEach((f) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1900, time);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.085, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    });
  }

  private triggerBass(freq: number, time: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);

    gain.gain.setValueAtTime(0.22, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.22);
  }

  private triggerLead(freq: number, time: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.11, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.25);
  }
}
