import { aabbOverlap } from "./collision.js";

export const HOPPER_STATE = {
  IDLE: "IDLE",
  SAFE: "SAFE",
  WARNING: "WARNING",
  DANGEROUS: "DANGEROUS"
};

export class AugerHopper {
  constructor(config) {
    this.id = config.id;
    this.label = config.label || "AUGER";
    this.x = config.x;
    this.y = config.y;
    this.w = config.w ?? 96;
    this.h = config.h ?? 36;
    this.safeDuration = config.safeDuration ?? 3.0;
    this.warningDuration = config.warningDuration ?? 1.4;
    this.dangerDuration = config.dangerDuration ?? 2.0;
    this.startsIdle = Boolean(config.startsIdle);
    this.initialOffset = config.initialOffset ?? 0;
    this.reset();
  }

  reset() {
    this.augerSpin = 0;
    this.justEnteredWarning = false;
    this.state = this.startsIdle ? HOPPER_STATE.IDLE : HOPPER_STATE.SAFE;
    this.timer = this.startsIdle ? 0 : this.safeDuration;

    if (!this.startsIdle && this.initialOffset > 0) {
      let remaining = this.initialOffset;
      while (remaining > 0) {
        const step = Math.min(remaining, 0.1);
        this.update(step);
        remaining -= step;
      }
      this.justEnteredWarning = false;
    }
  }

  activate() {
    if (this.state === HOPPER_STATE.IDLE) {
      this.state = HOPPER_STATE.SAFE;
      this.timer = Math.min(1.6, this.safeDuration);
    }
  }

  update(dt) {
    this.justEnteredWarning = false;

    if (this.state === HOPPER_STATE.IDLE) {
      return;
    }

    if (this.state === HOPPER_STATE.WARNING) {
      this.augerSpin += dt * 5;
    } else if (this.state === HOPPER_STATE.DANGEROUS) {
      this.augerSpin += dt * 22;
    } else {
      this.augerSpin += dt * 0.8;
    }

    this.timer -= dt;
    if (this.timer <= 0) {
      if (this.state === HOPPER_STATE.SAFE) {
        this.state = HOPPER_STATE.WARNING;
        this.timer = this.warningDuration;
        this.justEnteredWarning = true;
      } else if (this.state === HOPPER_STATE.WARNING) {
        this.state = HOPPER_STATE.DANGEROUS;
        this.timer = this.dangerDuration;
      } else if (this.state === HOPPER_STATE.DANGEROUS) {
        this.state = HOPPER_STATE.SAFE;
        this.timer = this.safeDuration;
      }
    }
  }

  isDangerous() {
    return this.state === HOPPER_STATE.DANGEROUS;
  }

  collidesWithPlayer(player) {
    if (!this.isDangerous()) return false;
    const hazardRect = {
      x: this.x + 6,
      y: this.y - 10,
      w: this.w - 12,
      h: this.h + 4
    };
    return aabbOverlap(player, hazardRect);
  }

  getPhaseRatio() {
    const total =
      this.state === HOPPER_STATE.SAFE
        ? this.safeDuration
        : this.state === HOPPER_STATE.WARNING
          ? this.warningDuration
          : this.state === HOPPER_STATE.DANGEROUS
            ? this.dangerDuration
            : 1;
    return Math.max(0, Math.min(1, this.timer / total));
  }
}
