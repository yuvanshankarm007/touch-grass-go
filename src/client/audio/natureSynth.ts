/**
 * Procedural Web Audio Ambient Nature Soundscape.
 * Generates organic breeze, rustling leaves, and gentle nocturnal crickets.
 * 100% procedural, 0 external audio assets, zero latency.
 */

class NatureSoundscape {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private masterGain: GainNode | null = null;
  private chirpInterval: any = null;
  public enabled: boolean = true;

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public get active(): boolean {
    return this.isPlaying;
  }

  public toggle(isNight: boolean = false): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start(isNight);
      return true;
    }
  }

  public start(isNight: boolean = false) {
    if (this.isPlaying) return;
    const ctx = this.getContext();
    if (!ctx) return;

    this.isPlaying = true;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.01, ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.2);
    this.masterGain.connect(ctx.destination);

    // 1. Organic Wind / Canopy Breeze generator (White noise through gentle resonant bandpass)
    this.createWindBreeze(ctx, this.masterGain);

    // 2. Continuous soft warm root chord drone (F# / A# / C# natural harmony)
    this.createCanopyDrone(ctx, this.masterGain, isNight);

    // 3. Periodic procedural cricket/nightingale chirp
    this.chirpInterval = setInterval(() => {
      if (!this.isPlaying) return;
      if (Math.random() > 0.35) {
        this.playOrganicChirp(ctx, isNight);
      }
    }, 4500);
  }

  public stop() {
    this.isPlaying = false;
    if (this.chirpInterval) {
      clearInterval(this.chirpInterval);
      this.chirpInterval = null;
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);
      } catch {}
    }
  }

  private createWindBreeze(ctx: AudioContext, destination: GainNode) {
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Bandpass filter centered at 320Hz simulating wind rushing through foliage
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, ctx.currentTime);
    filter.Q.setValueAtTime(2.5, ctx.currentTime);

    // LFO to slowly modulate wind intensity
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.2, ctx.currentTime); // 5-second swell
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(140, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.08, ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(windGain);
    windGain.connect(destination);

    whiteNoise.start();
    lfo.start();
  }

  private createCanopyDrone(ctx: AudioContext, destination: GainNode, isNight: boolean) {
    // 2-tone harmonic drone (185Hz and 277Hz)
    const baseFreq = isNight ? 174.61 : 220.0; // F3 at night, A3 in daytime
    [baseFreq, baseFreq * 1.5].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);

      osc.connect(gain);
      gain.connect(destination);
      osc.start();
    });
  }

  private playOrganicChirp(ctx: AudioContext, isNight: boolean) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const startFreq = isNight ? 3800 : 2600;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(startFreq + 600, ctx.currentTime + 0.05);
    osc.frequency.exponentialRampToValueAtTime(startFreq + 200, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.02, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  }
}

export const natureSoundscape = new NatureSoundscape();
