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
}
