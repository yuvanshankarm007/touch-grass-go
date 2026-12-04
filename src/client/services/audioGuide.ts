// Hands-free "David Attenborough" style ambient audio walking guide
// Uses Web Speech API to provide audio proximity cues while walking outside

class AudioWalkingGuide {
  private enabled = false;
  private lastSpokenDistance = 0;
  private lastAlertTime = 0;
  private locale = 'en-US';

  public setLocale(bcp47: string) {
    this.locale = bcp47;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.speak('Botanical audio guide engaged. Stay alert of your surroundings while touching grass.');
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
    return this.enabled;
  }

  public get isEnabled(): boolean {
    return this.enabled;
  }

  public notifyPlantProximity(plantName: string, distanceMeters: number, variant: string) {
    if (!this.enabled) return;
    const now = Date.now();
    // Don't spam notifications more than once every 12 seconds
    if (now - this.lastAlertTime < 12000) return;
    this.lastAlertTime = now;

    const variantNote = variant !== 'Normal' ? `A rare ${variant} variant!` : '';
    const text = `Attention explorer. You are ${distanceMeters} meters from a wild ${plantName}. ${variantNote}`;
    this.speak(text);
  }

  public notifyIncubatorMilestone(meters: number, target: number, plantName: string) {
    if (!this.enabled) return;
    if (meters >= target) {
      this.speak(`Spore incubation complete! 500 meters achieved. Your ${plantName} has germinated!`);
    } else if (meters > 0 && meters % 200 === 0 && meters !== this.lastSpokenDistance) {
      this.lastSpokenDistance = meters;
      this.speak(`Expedition checkpoint: ${meters} meters traveled towards spore germination.`);
    }
  }

  public notifyRainWatering() {
    if (!this.enabled) return;
    this.speak('Atmospheric update: Natural rainfall detected. Your garden plants have received free moisture.');
  }

  private speak(text: string) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = this.locale;
      utterance.rate = 0.95;
      utterance.pitch = 0.95;

      const voices = window.speechSynthesis.getVoices();
      const langPrefix = this.locale.slice(0, 2).toLowerCase();
      const preferred =
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix) && v.name.includes('Natural')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (preferred) {
        utterance.voice = preferred;
      }

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  }
}

export const audioGuide = new AudioWalkingGuide();
