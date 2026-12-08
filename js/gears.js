import { normalizeAngle, shortestAngleDiff } from "./physics.js";
import { circleIntersectsRect } from "./collision.js";

export class IndustrialGear {
  constructor(config) {
    this.id = config.id;
    this.label = config.label || config.id;
    this.x = config.x;
    this.y = config.y;
    this.radius = config.radius ?? 88;
    this.teeth = config.teeth ?? 14;
    this.angularSpeed = config.angularSpeed ?? 2.2;
    this.initialAngle = config.initialAngle ?? 0;
    this.gapLocalAngle = config.gapLocalAngle ?? 0;
    this.targetStopAngle = -Math.PI / 2 - this.gapLocalAngle;
    this.deckHalfWidth = config.deckHalfWidth ?? Math.round(this.radius * 0.88);
    this.deckOffsetY = config.deckOffsetY ?? -this.radius + 18;
    this.reset();
  }

  reset() {
    this.angle = this.initialAngle;
    this.frozen = false;
    this.braking = false;
    this.safeGapAligned = false;
    this.freezeTimer = 0;
    this.freezeDuration = 0;
    this.flashIntensity = 0;
    this.wasFrozenOnce = false;
    this.grindWarnCooldown = 0;
  }

  update(dt) {
    this.flashIntensity = Math.max(0, this.flashIntensity - dt * 2.8);
    this.grindWarnCooldown = Math.max(0, this.grindWarnCooldown - dt);

    if (this.frozen) {
      if (this.braking) {
        const diff = shortestAngleDiff(this.angle, this.targetStopAngle);
        const step = Math.sign(diff) * Math.min(Math.abs(diff), 16 * dt);
        this.angle = normalizeAngle(this.angle + step);
        if (Math.abs(diff) < 0.04) {
          this.angle = normalizeAngle(this.targetStopAngle);
          this.braking = false;
          this.safeGapAligned = true;
        }
      }

      this.freezeTimer -= dt;
      if (this.freezeTimer <= 0) {
        this.frozen = false;
        this.braking = false;
        this.safeGapAligned = false;
        this.freezeTimer = 0;
      }
      return;
    }

    this.angle = normalizeAngle(this.angle + this.angularSpeed * dt);
  }

  isHazardous() {
    return !(this.frozen && this.safeGapAligned);
  }

  collidesWithPlayer(player) {
    if (!this.isHazardous()) return false;
    const hitRadius = this.radius * 0.86;
    return circleIntersectsRect(this.x, this.y, hitRadius, player);
  }

  triggerStrobeFreeze(duration = 5.0) {
    this.frozen = true;
    this.braking = true;
    this.safeGapAligned = false;
    this.freezeDuration = duration;
    this.freezeTimer = duration;
    this.flashIntensity = 1.0;
    this.wasFrozenOnce = true;

    const diff = Math.abs(shortestAngleDiff(this.angle, this.targetStopAngle));
    if (diff < 0.08) {
      this.angle = normalizeAngle(this.targetStopAngle);
      this.braking = false;
      this.safeGapAligned = true;
    }
  }

  getBoardingPlatform() {
    if (!this.frozen || !this.safeGapAligned) return null;
    return {
      x: this.x - this.deckHalfWidth,
      y: this.y + this.deckOffsetY,
      w: this.deckHalfWidth * 2,
      h: 16,
      oneWay: false,
      isGearDeck: true,
      gearId: this.id
    };
  }

  getGapWorldAngle() {
    return normalizeAngle(this.angle + this.gapLocalAngle);
  }

  isExpiringSoon() {
    return this.frozen && this.freezeTimer > 0 && this.freezeTimer <= 1.5;
  }

  getFreezeRatio() {
    if (!this.frozen || this.freezeDuration <= 0) return 0;
    return Math.max(0, Math.min(1, this.freezeTimer / this.freezeDuration));
  }
}
