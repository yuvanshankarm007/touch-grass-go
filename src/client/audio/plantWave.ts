// Procedural Web Audio Biodata Sonification (PlantWave Synth)
// Converts garden plant moisture, species, and health into soothing meditative pentatonic music

class PlantWaveSynthesizer {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private intervalId: any = null;
  private gainNode: GainNode | null = null;

  // Major pentatonic scale frequencies (C4, D4, E4, G4, A4, C5, D5, E5, G5)
  private pentatonicScale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public toggle(healthScore: number = 0.8): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start(healthScore);
      return true;
    }
  }

  public get active(): boolean {
    return this.isPlaying;
  }

  public start(healthScore: number = 0.8) {
    if (this.isPlaying) return;
    try {
      const ctx = this.getContext();
      this.isPlaying = true;

      this.gainNode = ctx.createGain();
      this.gainNode.gain.setValueAtTime(0.12, ctx.currentTime);
      this.gainNode.connect(ctx.destination);

      // Play continuous ambient drone chord
      this.playRootDrone(ctx);

      // Procedural melodic bell drops every 1.5 - 3 seconds
      const tempo = Math.max(1200, Math.floor(2800 * (1.1 - healthScore)));
      this.intervalId = setInterval(() => {
        if (!this.isPlaying) return;
        this.playMelodicPluck(ctx);
      }, tempo);
    } catch (e) {
      console.warn('PlantWave audio init failed:', e);
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.gainNode && this.ctx) {
      try {
        this.gainNode.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);
      } catch {}
    }
  }

  private playRootDrone(ctx: AudioContext) {
    if (!this.gainNode) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const droneGain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(130.81, ctx.currentTime); // C3 warm root

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(196.0, ctx.currentTime); // G3 gentle fifth

    droneGain.gain.setValueAtTime(0.04, ctx.currentTime);
    osc1.connect(droneGain);
    osc2.connect(droneGain);
    droneGain.connect(this.gainNode);

    osc1.start();
    osc2.start();
  }

  private playMelodicPluck(ctx: AudioContext) {
    if (!this.gainNode) return;
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();

    // Select random pentatonic pitch
    const freq = this.pentatonicScale[Math.floor(Math.random() * this.pentatonicScale.length)];
    osc.type = Math.random() > 0.5 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    // Warm envelope
    const now = ctx.currentTime;
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(0.08, now + 0.15);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

    osc.connect(noteGain);
    noteGain.connect(this.gainNode);

    osc.start(now);
    osc.stop(now + 2.3);
  }
}

export const plantWave = new PlantWaveSynthesizer();
