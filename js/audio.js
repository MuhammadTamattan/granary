export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.ambienceNodes = null;
    this.ambienceGain = null;
    this.gearHumGain = null;
    this.initialized = false;
    this.paused = false;
  }

  initOnInteraction() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!this.initialized && this.ctx) {
      this._setupAmbience();
      this.initialized = true;
    }
    this._syncGains();
  }

  _setupAmbience() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const droneOsc = ctx.createOscillator();
    droneOsc.type = "sawtooth";
    droneOsc.frequency.setValueAtTime(48, now);

    const subOsc = ctx.createOscillator();
    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(32, now);

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.18, now);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(14, now);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(145, now);
    filter.Q.setValueAtTime(2.5, now);

    this.ambienceGain = ctx.createGain();
    this.ambienceGain.gain.setValueAtTime(0, now);

    const gearOsc = ctx.createOscillator();
    gearOsc.type = "square";
    gearOsc.frequency.setValueAtTime(64, now);
    const gearFilter = ctx.createBiquadFilter();
    gearFilter.type = "bandpass";
    gearFilter.frequency.setValueAtTime(130, now);
    gearFilter.Q.setValueAtTime(3, now);
    this.gearHumGain = ctx.createGain();
    this.gearHumGain.gain.setValueAtTime(0, now);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    droneOsc.connect(filter);
    subOsc.connect(filter);
    filter.connect(this.ambienceGain);
    this.ambienceGain.connect(ctx.destination);

    gearOsc.connect(gearFilter);
    gearFilter.connect(this.gearHumGain);
    this.gearHumGain.connect(ctx.destination);

    droneOsc.start(now);
    subOsc.start(now);
    lfo.start(now);
    gearOsc.start(now);

    this.ambienceNodes = { droneOsc, subOsc, lfo, gearOsc };
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    this._syncGains();
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    this._syncGains();
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    this._syncGains();
  }

  setGearActivity(activeRatio) {
    if (!this.ctx || !this.gearHumGain) return;
    const now = this.ctx.currentTime;
    const target = !this.paused && this.sfxEnabled ? Math.max(0, Math.min(1, activeRatio)) * 0.032 : 0;
    this.gearHumGain.gain.setTargetAtTime(target, now, 0.08);
  }

  _syncGains() {
    if (!this.ctx || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    const target = !this.paused && this.musicEnabled ? 0.055 : 0;
    this.ambienceGain.gain.setTargetAtTime(target, now, 0.12);
    if (this.paused && this.gearHumGain) {
      this.gearHumGain.gain.setTargetAtTime(0, now, 0.05);
    }
  }

  _canPlaySfx() {
    return Boolean(this.ctx && this.sfxEnabled && !this.paused && this.ctx.state === "running");
  }
}
