import { normalizeAngle, radToDeg } from "./physics.js";

export const SHUTTER_MODES = {
  FOCUSED: {
    key: "FOCUSED",
    label: "FOCUSED",
    spreadDeg: 11,
    freezeDuration: 6.2,
    cooldown: 0.9,
    range: 920
  },
  BROAD: {
    key: "BROAD",
    label: "BROAD",
    spreadDeg: 20,
    freezeDuration: 4.0,
    cooldown: 1.1,
    range: 760
  }
};

export class ShutterDisc {
  constructor(config) {
    this.id = config.id;
    this.label = config.label || config.id;
    this.x = config.x;
    this.y = config.y;
    this.radius = config.radius ?? 24;
    this.initialAngle = normalizeAngle(config.initialAngle ?? 0);
    this.interactRadius = config.interactRadius ?? 96;
    this.reset();
  }

  reset() {
    this.angle = this.initialAngle;
    this.modeKey = "FOCUSED";
    this.selected = false;
    this.dragging = false;
    this.cooldownTimer = 0;
    this.lockedByEmp = false;
    this.empLockTimer = 0;
    this.pulseGlow = 0;
  }

  getMode() {
    return SHUTTER_MODES[this.modeKey] || SHUTTER_MODES.FOCUSED;
  }

  toggleMode() {
    this.modeKey = this.modeKey === "FOCUSED" ? "BROAD" : "FOCUSED";
    return this.getMode();
  }

  canInteract() {
    return !this.lockedByEmp;
  }

  canFire() {
    return !this.lockedByEmp && this.cooldownTimer <= 0;
  }

  isPlayerInRange(player) {
    const pc = player.getCenter();
    const dx = pc.x - this.x;
    const dy = pc.y - this.y;
    return dx * dx + dy * dy <= this.interactRadius * this.interactRadius;
  }

  containsPoint(px, py) {
    const dx = px - this.x;
    const dy = py - this.y;
    const hitR = this.radius + 16;
    return dx * dx + dy * dy <= hitR * hitR;
  }

  aimToward(px, py) {
    if (this.lockedByEmp) return;
    const dx = px - this.x;
    const dy = py - this.y;
    if (dx * dx + dy * dy < 16) return;
    this.angle = normalizeAngle(Math.atan2(dy, dx));
  }

  rotateBy(deltaRad) {
    if (this.lockedByEmp) return;
    this.angle = normalizeAngle(this.angle + deltaRad);
  }

  lockEmp(duration) {
    this.lockedByEmp = true;
    this.empLockTimer = duration;
    this.dragging = false;
  }

  triggerFireCooldown() {
    const mode = this.getMode();
    this.cooldownTimer = mode.cooldown;
    this.pulseGlow = 1.0;
  }

  update(dt) {
    if (this.cooldownTimer > 0) {
      this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
    }
    if (this.pulseGlow > 0) {
      this.pulseGlow = Math.max(0, this.pulseGlow - dt * 2.5);
    }
    if (this.lockedByEmp) {
      this.empLockTimer -= dt;
      if (this.empLockTimer <= 0) {
        this.lockedByEmp = false;
        this.empLockTimer = 0;
      }
    }
  }

  getAngleDegrees() {
    return Math.round(radToDeg(this.angle));
  }
}
