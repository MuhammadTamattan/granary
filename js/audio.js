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

  _playTone({ freq = 220, endFreq = 110, duration = 0.14, type = "sine", gain = 0.12, delay = 0 }) {
    if (!this._canPlaySfx()) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  _playNoiseBurst(duration = 0.12, filterFreq = 800, gain = 0.08) {
    if (!this._canPlaySfx()) return;
    const ctx = this.ctx;
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  playStrobeFlash(aligned) {
    if (aligned) {
      this._playNoiseBurst(0.14, 2400, 0.12);
      this._playTone({ freq: 880, endFreq: 240, duration: 0.18, type: "triangle", gain: 0.14 });
    } else {
      this._playNoiseBurst(0.09, 950, 0.07);
      this._playTone({ freq: 210, endFreq: 130, duration: 0.12, type: "sawtooth", gain: 0.07 });
    }
  }

  playGearFreeze() {
    this._playNoiseBurst(0.2, 520, 0.13);
    this._playTone({ freq: 145, endFreq: 52, duration: 0.28, type: "square", gain: 0.14 });
    this._playTone({ freq: 440, endFreq: 660, duration: 0.22, type: "sine", gain: 0.08, delay: 0.05 });
  }

  playMetalGrind() {
    this._playNoiseBurst(0.24, 340, 0.11);
    this._playTone({ freq: 92, endFreq: 68, duration: 0.24, type: "sawtooth", gain: 0.08 });
  }

  playHopperWarning() {
    this._playTone({ freq: 520, endFreq: 490, duration: 0.09, type: "square", gain: 0.06 });
  }

  playEmpWarning() {
    this._playTone({ freq: 310, endFreq: 620, duration: 0.22, type: "sine", gain: 0.07 });
  }

  playEmpActivation() {
    this._playNoiseBurst(0.32, 1600, 0.14);
    this._playTone({ freq: 740, endFreq: 55, duration: 0.42, type: "sawtooth", gain: 0.15 });
  }

  playEmpSwitchLock() {
    this._playTone({ freq: 920, endFreq: 180, duration: 0.16, type: "square", gain: 0.11 });
    this._playTone({ freq: 280, endFreq: 110, duration: 0.2, type: "sawtooth", gain: 0.09, delay: 0.06 });
  }

  playFootstep() {
    this._playNoiseBurst(0.045, 420, 0.035);
  }

  playJump() {
    this._playTone({ freq: 160, endFreq: 270, duration: 0.1, type: "triangle", gain: 0.06 });
  }

  playShutterClick() {
    this._playTone({ freq: 620, endFreq: 440, duration: 0.04, type: "triangle", gain: 0.05 });
  }

  playVictory() {
    if (!this.ctx || !this.sfxEnabled) return;
    this._playTone({ freq: 330, endFreq: 330, duration: 0.18, type: "triangle", gain: 0.1, delay: 0 });
    this._playTone({ freq: 440, endFreq: 440, duration: 0.2, type: "triangle", gain: 0.1, delay: 0.12 });
    this._playTone({ freq: 659, endFreq: 659, duration: 0.38, type: "triangle", gain: 0.12, delay: 0.25 });
  }

  playDefeat() {
    if (!this.ctx || !this.sfxEnabled) return;
    this._playNoiseBurst(0.28, 300, 0.15);
    this._playTone({ freq: 180, endFreq: 48, duration: 0.48, type: "sawtooth", gain: 0.16 });
  }
}
