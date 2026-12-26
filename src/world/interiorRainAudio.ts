import type { AmeInteriorThemeId } from './buildAmegakureInteriorStage';

/**
 * 100% procedural Web Audio API soundscape generator for Amegakure interiors.
 * Synthesizes muffled perpetual rain against steel tower walls + venue-specific
 * ambient undertone (citadel resonance, hot-spring steam hiss, or warm hearth/broth hum).
 * Zero external audio files.
 */
export class InteriorRainAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private enabled = false;
  private theme: AmeInteriorThemeId = 'pain-citadel-sanctum';

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setTheme(theme: AmeInteriorThemeId): void {
    this.theme = theme;
    this.applyThemeProfile();
  }

  public setEnabled(next: boolean): boolean {
    if (next === this.enabled) return this.enabled;
    if (next) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  private start(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // 3-second seamless pink/brown rain noise loop
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 3;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.04) * 0.65;
      }

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = buffer;
      noiseSrc.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 680;
      rainFilter.Q.value = 0.65;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.36;

      // Subtle atmospheric room undertone
      const droneOsc = ctx.createOscillator();
      droneOsc.type = 'sine';
      droneOsc.frequency.value = 68;

      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.024;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      noiseSrc.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(masterGain);

      droneOsc.connect(droneGain);
      droneGain.connect(masterGain);

      masterGain.connect(ctx.destination);

      noiseSrc.start();
      droneOsc.start();

      this.masterGain = masterGain;
      this.rainFilter = rainFilter;
      this.droneOsc = droneOsc;
      this.droneGain = droneGain;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.enabled = true;
    this.applyThemeProfile();
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.32, now, 0.25);
    }
  }

  private applyThemeProfile(): void {
    if (!this.ctx || !this.rainFilter || !this.droneOsc || !this.droneGain) return;
    const now = this.ctx.currentTime;
    const isBath = this.theme === 'steam-boiler-bathhouse';
    const isSanctum = this.theme === 'pain-citadel-sanctum' || this.theme === 'konan-origami-sanctum';
    const filterFreq = isBath ? 1150 : isSanctum ? 560 : 740;
    const droneFreq = isSanctum ? 58 : isBath ? 82 : 70;
    const droneVol = isSanctum ? 0.032 : isBath ? 0.018 : 0.02;

    this.rainFilter.frequency.setTargetAtTime(filterFreq, now, 0.3);
    this.droneOsc.frequency.setTargetAtTime(droneFreq, now, 0.3);
    this.droneGain.gain.setTargetAtTime(droneVol, now, 0.3);
  }

  private stop(): void {
    this.enabled = false;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.16);
    }
  }

  public dispose(): void {
    this.enabled = false;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.rainFilter = null;
      this.droneOsc = null;
      this.droneGain = null;
    }
  }
}
