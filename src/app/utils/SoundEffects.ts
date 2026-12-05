"use client";

const STORAGE_KEY = "soundEnabled";
const INTERACTIVE = "a[href], button";

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private unlocked: boolean = false;

  constructor() {
    if (typeof window !== "undefined") {
      const unlock = () => {
        this.initCtx();
        if (this.ctx && this.ctx.state === "running") {
          this.unlocked = true;
          window.removeEventListener("pointerdown", unlock);
          window.removeEventListener("click", unlock);
          window.removeEventListener("keydown", unlock);
        }
      };
      window.addEventListener("pointerdown", unlock);
      window.addEventListener("click", unlock);
      window.addEventListener("keydown", unlock);

      // Remember the visitor's choice across reloads
      try {
        this.enabled = sessionStorage.getItem(STORAGE_KEY) !== "false";
      } catch {
        // Storage may be blocked
      }
      this.bindUiSounds();
    }
  }

  /** Gives every link and button a hover and click sound. */
  private bindUiSounds() {
    // The intro overlay plays its own sounds
    const control = (target: EventTarget | null) => {
      const el = target instanceof Element ? target.closest(INTERACTIVE) : null;
      return el && !el.closest("#intro-overlay") ? el : null;
    };
    document.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse" || !this.unlocked) return;
      const el = control(e.target);
      // Ignore moves between children of the same control
      if (el && !(e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) this.playHover();
    });
    // Capture phase, so handlers that stop propagation still make a sound.
    // Deferred, so the sound toggle has flipped before we play.
    document.addEventListener(
      "click",
      (e) => {
        if (control(e.target)) setTimeout(() => this.playClick(), 0);
      },
      true
    );
  }

  private initCtx() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  public toggleSound(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  /** Sets sound on/off and notifies listeners (e.g. the navbar toggle). */
  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    try {
      sessionStorage.setItem(STORAGE_KEY, String(enabled));
    } catch {
      // Storage may be blocked
    }
    if (enabled) this.initCtx();
    window.dispatchEvent(new CustomEvent("sound-change", { detail: enabled }));
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public playHover() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(520, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1040, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {
      // Ignore audio errors if audio context is blocked
    }
  }

  /** Rising sweep that accompanies the intro's exit wipe. */
  public playWhoosh() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const start = this.ctx.currentTime + 0.5;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(160, start);
      osc.frequency.exponentialRampToValueAtTime(880, start + 0.7);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.75);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(start);
      osc.stop(start + 0.75);
    } catch {
      // Ignore audio errors
    }
  }

  public playClick() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(750, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(250, this.ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch {
      // Ignore audio errors
    }
  }
}

export const soundManager = new SoundManager();
