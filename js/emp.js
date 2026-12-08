export const EMP_STATE = {
  DISABLED: "DISABLED",
  CHARGING: "CHARGING",
  WARNING: "WARNING",
  ACTIVE: "ACTIVE"
};

export class EmpController {
  constructor(config = {}) {
    this.enabled = Boolean(config.enabled);
    this.cycleDuration = config.cycleDuration ?? 13.0;
    this.warningLead = config.warningLead ?? 3.8;
    this.lockDuration = config.lockDuration ?? 8.5;
    this.reset();
  }

  configure(config = {}) {
    this.enabled = Boolean(config.enabled);
    this.cycleDuration = config.cycleDuration ?? 13.0;
    this.warningLead = config.warningLead ?? 3.8;
    this.lockDuration = config.lockDuration ?? 8.5;
    this.reset();
  }

  reset() {
    this.lastUsedShutterId = null;
    this.lockedShutterId = null;
    this.pulseWave = 0;
    this.justEnteredWarning = false;
    this.justTriggered = false;
    if (!this.enabled) {
      this.state = EMP_STATE.DISABLED;
      this.timer = 0;
      this.lockTimer = 0;
    } else {
      this.state = EMP_STATE.CHARGING;
      this.timer = this.cycleDuration;
      this.lockTimer = 0;
    }
  }

  recordSwitchUsage(shutterId) {
    this.lastUsedShutterId = shutterId;
  }

  update(dt, shutters = []) {
    this.justEnteredWarning = false;
    this.justTriggered = false;
    this.pulseWave = Math.max(0, this.pulseWave - dt * 1.4);

    if (!this.enabled) return null;

    if (this.lockTimer > 0) {
      this.lockTimer = Math.max(0, this.lockTimer - dt);
      if (this.lockTimer === 0) {
        this.lockedShutterId = null;
      }
    }

    this.timer -= dt;

    if (this.state === EMP_STATE.CHARGING && this.timer <= this.warningLead) {
      this.state = EMP_STATE.WARNING;
      this.justEnteredWarning = true;
    }

    if (this.timer <= 0) {
      this.pulseWave = 1.0;
      this.justTriggered = true;
      this.timer = this.cycleDuration;
      this.state = EMP_STATE.CHARGING;

      let lockedTarget = null;
      if (this.lastUsedShutterId) {
        lockedTarget = shutters.find((s) => s.id === this.lastUsedShutterId) || null;
      }
      if (lockedTarget) {
        lockedTarget.lockEmp(this.lockDuration);
        this.lockedShutterId = lockedTarget.id;
        this.lockTimer = this.lockDuration;
      }
      return lockedTarget;
    }

    return null;
  }

  getHudStatus() {
    if (!this.enabled) {
      return {
        enabled: false,
        state: EMP_STATE.DISABLED,
        countdown: 0,
        lockTimer: 0,
        lockedShutterId: null,
        lastUsedShutterId: null
      };
    }
    return {
      enabled: true,
      state: this.state,
      countdown: Math.max(0, this.timer),
      lockTimer: Math.max(0, this.lockTimer),
      lockedShutterId: this.lockedShutterId,
      lastUsedShutterId: this.lastUsedShutterId
    };
  }
}
