// Procedural Web Audio API foley synthesizer (zero external sound files).

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration = 0.14, type = 'triangle', gainPeak = 0.12, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  cardSelect() {
    this.playTone(540, 0.07, 'sine', 0.06, 660);
  }

  cardSnap() {
    this.playTone(170, 0.11, 'triangle', 0.14, 92);
    this.playTone(390, 0.08, 'sine', 0.06, 320);
  }

  comboChime() {
    this.playTone(523.25, 0.22, 'triangle', 0.1);
    setTimeout(() => this.playTone(659.25, 0.22, 'triangle', 0.09), 55);
    setTimeout(() => this.playTone(783.99, 0.28, 'sine', 0.1), 110);
  }

  parryRing() {
    this.playTone(980, 0.18, 'sine', 0.09, 740);
  }

  dialTurn() {
    this.playTone(440, 0.12, 'triangle', 0.08, 554);
  }

  clashHit(heavy = false) {
    this.playTone(heavy ? 115 : 155, 0.18, 'sawtooth', heavy ? 0.12 : 0.08, 58);
  }

  victoryFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.34, 'triangle', 0.11), idx * 95);
    });
  }

  defeatCadence() {
    const notes = [329.63, 293.66, 246.94];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.32, 'sine', 0.09), idx * 140);
    });
  }
}

export const audio = new SoundEngine();
