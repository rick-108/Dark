// Ambient Audio Manager utilizing Web Audio API for procedural organic soundscapes

class AmbientAudioManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true;
  private volume: number = 0.35;
  
  private masterGain: GainNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  
  private lastPulseTime: number = 0;
  private initialized: boolean = false;

  public init() {
    if (this.initialized) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Deep Organism Ambient Pad Filter
      this.droneFilter = this.ctx.createBiquadFilter();
      this.droneFilter.type = 'lowpass';
      this.droneFilter.frequency.setValueAtTime(180, this.ctx.currentTime);
      this.droneFilter.connect(this.masterGain);

      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      this.droneGain.connect(this.droneFilter);

      // Warm double sine oscillators for organic hum
      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc1.type = 'sine';
      this.droneOsc1.frequency.setValueAtTime(55, this.ctx.currentTime); // A1 note
      this.droneOsc1.connect(this.droneGain);
      this.droneOsc1.start();

      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc2.type = 'triangle';
      this.droneOsc2.frequency.setValueAtTime(82.4, this.ctx.currentTime); // E2 note
      this.droneOsc2.connect(this.droneGain);
      this.droneOsc2.start();

      this.initialized = true;
    } catch {
      console.warn('Web Audio API not supported or blocked.');
    }
  }

  public ensureContextRunning() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (!this.initialized && !this.isMuted) {
      this.init();
    }
    this.ensureContextRunning();

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : this.volume, now + 0.2);
    }
    return this.isMuted;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (!this.isMuted && this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getVolume(): number {
    return this.volume;
  }

  // Update dynamic audio parameters based on active ecosystem state
  public updateState(entitiesCount: number, carnivoresCount: number, isNight: boolean, disasterActive: boolean) {
    if (this.isMuted || !this.initialized || !this.ctx || !this.droneFilter || !this.droneOsc1) return;

    this.ensureContextRunning();
    const now = this.ctx.currentTime;

    // 1. Modulate ambient pad filter cutoff frequency with population
    const baseCutoff = isNight ? 130 : 220;
    const targetCutoff = Math.min(650, baseCutoff + entitiesCount * 3.5 + (disasterActive ? 250 : 0));
    this.droneFilter.frequency.setTargetAtTime(targetCutoff, now, 0.8);

    // 2. Modulate pitch slightly based on carnivore density
    const baseFreq = 55 + Math.min(30, carnivoresCount * 2);
    this.droneOsc1.frequency.setTargetAtTime(baseFreq, now, 0.5);

    // 3. Random organic bioluminescent pops / chirps
    if (now - this.lastPulseTime > (2.5 - Math.min(2.0, entitiesCount * 0.03))) {
      this.lastPulseTime = now;
      this.playOrganicChirp(isNight, carnivoresCount > 5);
    }
  }

  private playOrganicChirp(isNight: boolean, predatorAlert: boolean) {
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = predatorAlert ? 'sawtooth' : 'sine';
      
      // Frequency calculation for soft biological chime
      const baseF = predatorAlert ? 320 : (isNight ? 440 : 580);
      const freq = baseF + (Math.random() - 0.5) * 180;
      
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.6, now + 0.25);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      // Low pass to soften sound
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(predatorAlert ? 800 : 1200, now);

      osc.connect(filter);
      filter.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // Ignore transient audio error
    }
  }
}

export const ambientAudio = new AmbientAudioManager();
