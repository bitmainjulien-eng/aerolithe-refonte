// Procedural, zero-latency Web Audio API Sound Design Engine
// Warm, subtle tactile micro-interactions (marimba/woodblock/chime tones)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private listeners = new Set<(enabled: boolean) => void>();

  constructor() {
    try {
      const saved = window.localStorage.getItem('aerolithe_sound');
      if (saved === 'off') this.enabled = false;
    } catch {
      // ignore storage errors
    }
  }

  private getCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    try {
      window.localStorage.setItem('aerolithe_sound', this.enabled ? 'on' : 'off');
    } catch {
      // ignore
    }
    this.listeners.forEach((cb) => cb(this.enabled));
    if (this.enabled) {
      this.playClick();
    }
    return this.enabled;
  }

  public subscribe(cb: (enabled: boolean) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.06,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Soft wooden/glass tap for buttons, filters, and pills */
  public playClick() {
    this.playTone(520, 0.055, 'triangle', 0.045, 0, 380);
  }

  /** Subtle pop when placing or rotating an item on the floor plan */
  public playPop() {
    this.playTone(340, 0.07, 'sine', 0.055, 0, 620);
  }

  /** Cheerful 2-note ascending marimba chime when adding to Quote Cart */
  public playAddCart() {
    this.playTone(587.33, 0.12, 'sine', 0.055, 0); // D5
    this.playTone(880, 0.18, 'sine', 0.06, 0.075); // A5
  }

  /** Soft muted drop when removing an item */
  public playRemove() {
    this.playTone(320, 0.09, 'triangle', 0.045, 0, 190);
  }

  /** Light ascending arpeggio when shuffling variants or auto-arranging */
  public playShuffle() {
    this.playTone(440, 0.08, 'sine', 0.04, 0);
    this.playTone(554.37, 0.08, 'sine', 0.045, 0.055);
    this.playTone(659.25, 0.12, 'sine', 0.05, 0.11);
  }

  /** Warm harmonic confirmation chord */
  public playSuccess() {
    this.playTone(523.25, 0.18, 'sine', 0.05, 0); // C5
    this.playTone(659.25, 0.2, 'sine', 0.05, 0.06); // E5
    this.playTone(783.99, 0.28, 'sine', 0.055, 0.12); // G5
  }

  /** Gentle low double pulse for ceiling height or space warning */
  public playWarning() {
    this.playTone(220, 0.11, 'triangle', 0.055, 0, 185);
    this.playTone(196, 0.14, 'triangle', 0.05, 0.12, 165);
  }
}

export const soundFX = new SoundEngine();
