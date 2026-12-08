import { Player } from "./player.js";
import { StroboscopeSystem } from "./stroboscope.js";
import { EmpController } from "./emp.js";
import { ParticleSystem } from "./particles.js";
import { buildLevelInstance } from "./levels.js";
import { aabbOverlap } from "./collision.js";
import { HOPPER_STATE } from "./hoppers.js";

export const GAME_STATE = {
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  WIN: "WIN",
  LOSE: "LOSE"
};

const SETTINGS_STORAGE_KEY = "g0736_granary_settings_v1";
const RECORDS_STORAGE_KEY = "g0736_granary_records_v1";

export class Game {
  constructor({ canvas, input, renderer, audio, ui }) {
    this.canvas = canvas;
    this.input = input;
    this.renderer = renderer;
    this.audio = audio;
    this.ui = ui;

    this.state = GAME_STATE.MENU;
    this.currentLevelNumber = 1;
    this.level = buildLevelInstance(1);
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.stroboscope = new StroboscopeSystem();
    this.emp = new EmpController(this.level.emp);
    this.particles = new ParticleSystem();

    this.selectedShutterId = this.level.shutters[0]?.id || null;
    this.draggingShutterId = null;
    this.hoverShutterId = null;
    this.currentAim = null;
    this.elapsed = 0;
    this.levelTimer = 0;
    this.loseReason = "";
    this.statusMessage = "";
    this.lastTimestamp = 0;
    this.rafId = null;

    this.settings = this._loadSettings();
    this.records = this._loadRecords();
    this._applySettings();
  }

  _loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          music: parsed.music !== false,
          sfx: parsed.sfx !== false,
          reducedFlash: Boolean(parsed.reducedFlash)
        };
      }
    } catch {
      // Ignore storage failures
    }
    return { music: true, sfx: true, reducedFlash: false };
  }

  _saveSettings() {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore storage failures
    }
  }

  _loadRecords() {
    try {
      const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage failures
    }
    return { bestTimes: {} };
  }

  _saveBestTime(levelId, timeSec) {
    const prev = this.records.bestTimes[levelId];
    if (prev === undefined || timeSec < prev) {
      this.records.bestTimes[levelId] = Number(timeSec.toFixed(2));
      try {
        localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(this.records));
      } catch {
        // Ignore storage failures
      }
    }
  }

  _applySettings() {
    this.audio.setMusicEnabled(this.settings.music);
    this.audio.setSfxEnabled(this.settings.sfx);
    document.body.classList.toggle("reduced-flash", this.settings.reducedFlash);
  }

  updateSetting(key, value) {
    this.settings[key] = Boolean(value);
    this._applySettings();
    this._saveSettings();
  }

  start() {
    this.ui.showMainMenu();
    this.lastTimestamp = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));
      this.update(dt);
      this.render();
      this.input.endFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  startLevel(levelNumber) {
    this.audio.initOnInteraction();
    this.currentLevelNumber = levelNumber;
    this.level = buildLevelInstance(levelNumber);
    this.player.setSpawn(this.level.spawn.x, this.level.spawn.y);
    this.stroboscope.reset();
    this.emp.configure(this.level.emp);
    this.particles.reset();

    this.selectedShutterId = this.level.shutters[0]?.id || null;
    this.draggingShutterId = null;
    this.levelTimer = 0;
    this.loseReason = "";
    this.statusMessage =
      levelNumber === 1
        ? "Click & drag Shutter A toward the spinning gear, then press [E] near the switch."
        : "Dual-target sector active. Plan shutter usage around EMP lock pulses!";
    this.state = GAME_STATE.PLAYING;
    this.audio.setPaused(false);
    this.ui.hideOverlay();
    this.ui.setHudVisible(true);
    this._syncAimPreview();
  }

  restartLevel() {
    this.startLevel(this.currentLevelNumber);
  }

  togglePause() {
    if (this.state === GAME_STATE.PLAYING) {
      this.state = GAME_STATE.PAUSED;
      this.audio.setPaused(true);
      this.ui.showPauseMenu();
    } else if (this.state === GAME_STATE.PAUSED) {
      this.state = GAME_STATE.PLAYING;
      this.audio.setPaused(false);
      this.ui.hideOverlay();
    }
  }

  returnToMenu() {
    this.state = GAME_STATE.MENU;
    this.audio.setPaused(true);
    this.ui.setHudVisible(false);
    this.ui.showMainMenu();
  }

  update(dt) {
    this.elapsed += dt;

    if (this.input.wasPressed("Escape")) {
      if (this.state === GAME_STATE.PLAYING || this.state === GAME_STATE.PAUSED) {
        this.togglePause();
        return;
      }
    }

    if (this.input.wasPressed("KeyR")) {
      if (
        this.state === GAME_STATE.PLAYING ||
        this.state === GAME_STATE.PAUSED ||
        this.state === GAME_STATE.LOSE ||
        this.state === GAME_STATE.WIN
      ) {
        this.restartLevel();
        return;
      }
    }

    if (this.state !== GAME_STATE.PLAYING) {
      this.particles.update(dt * 0.35, this.level.chutes);
      return;
    }

    this.levelTimer += dt;
    this._handleShutterControls(dt);
    this._updateWorldSystems(dt);
    this._checkGameplayOutcomes();
    this.ui.updateHud(this.getHudSnapshot());
  }

  _handleShutterControls(dt) {
    const mouse = this.input.mouse;
    const shutters = this.level.shutters;

    const hovered = shutters.find((s) => s.containsPoint(mouse.x, mouse.y)) || null;
    this.hoverShutterId = hovered ? hovered.id : null;

    if (this.draggingShutterId) {
      this.canvas.style.cursor = "grabbing";
    } else if (hovered) {
      this.canvas.style.cursor = hovered.lockedByEmp ? "not-allowed" : "grab";
    } else {
      this.canvas.style.cursor = "crosshair";
    }

    if (mouse.justDown) {
      this.audio.initOnInteraction();
      const hit = shutters.find((s) => s.containsPoint(mouse.x, mouse.y));
      if (hit) {
        this.selectedShutterId = hit.id;
        if (hit.lockedByEmp) {
          this.statusMessage = `${hit.label} is EMP-LOCKED (${hit.empLockTimer.toFixed(1)}s remaining)!`;
          this.audio.playEmpSwitchLock();
        } else {
          this.draggingShutterId = hit.id;
          this.audio.playShutterClick();
        }
      }
    }

    if (mouse.down && this.draggingShutterId) {
      const dragged = shutters.find((s) => s.id === this.draggingShutterId);
      if (dragged && !dragged.lockedByEmp) {
        dragged.aimToward(mouse.x, mouse.y);
      } else {
        this.draggingShutterId = null;
      }
    }

    if (mouse.justUp) {
      this.draggingShutterId = null;
    }

    const activeShutter =
      shutters.find((s) => s.id === this.selectedShutterId) || shutters[0] || null;

    if (activeShutter && !activeShutter.lockedByEmp) {
      if (this.input.keysDown.has("BracketLeft") || this.input.keysDown.has("KeyJ")) {
        activeShutter.rotateBy(-1.85 * dt);
      }
      if (this.input.keysDown.has("BracketRight") || this.input.keysDown.has("KeyL")) {
        activeShutter.rotateBy(1.85 * dt);
      }
    }

    if (this.input.wasPressed("Tab") && shutters.length > 1) {
      const idx = shutters.findIndex((s) => s.id === this.selectedShutterId);
      const next = shutters[(idx + 1) % shutters.length];
      this.selectedShutterId = next.id;
      this.audio.playShutterClick();
      this.statusMessage = `Selected ${next.label} (${next.getAngleDegrees()}°)`;
    }

    if (this.input.wasPressed("KeyQ") && activeShutter) {
      this.audio.initOnInteraction();
      const mode = activeShutter.toggleMode();
      this.audio.playShutterClick();
      this.statusMessage = `${activeShutter.label} mode: ${mode.label} (±${mode.spreadDeg}° spread, ${mode.freezeDuration.toFixed(1)}s freeze)`;
    }

    if (this.input.wasPressed("KeyE")) {
      this.audio.initOnInteraction();
      const nearby = this._findNearestShutterInRange();
      if (!nearby) {
        this.statusMessage = "Stand next to a shutter switch to fire its stroboscope [E].";
      } else {
        this.selectedShutterId = nearby.id;
        if (nearby.lockedByEmp) {
          this.statusMessage = `${nearby.label} is EMP-LOCKED (${nearby.empLockTimer.toFixed(1)}s)! Use another switch.`;
          this.audio.playEmpSwitchLock();
        } else if (!nearby.canFire()) {
          this.statusMessage = `${nearby.label} recharging (${nearby.cooldownTimer.toFixed(1)}s)...`;
        } else {
          this._fireShutter(nearby);
        }
      }
    }

    this._syncAimPreview();
  }

  _findNearestShutterInRange() {
    const pc = this.player.getCenter();
    let best = null;
    let bestDist = Infinity;
    for (const s of this.level.shutters) {
      if (!s.isPlayerInRange(this.player)) continue;
      const d = Math.hypot(pc.x - s.x, pc.y - s.y);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  _fireShutter(shutter) {
    this.emp.recordSwitchUsage(shutter.id);
    const result = this.stroboscope.firePulse(
      shutter,
      this.level.gears,
      this.level.platforms,
      this.settings.reducedFlash
    );
    this.audio.playStrobeFlash(result.aligned);

    if (result.aligned && result.frozenGear) {
      this.audio.playGearFreeze();
      this.particles.emitStrobeRing(result.frozenGear.x, result.frozenGear.y, "#9be69d", 145);
      this.particles.emitSparks(result.frozenGear.x, result.frozenGear.y, "#f7dc84", 18);

      for (const h of this.level.hoppers) {
        if (h.state === HOPPER_STATE.IDLE) {
          h.activate();
        }
      }
      this.statusMessage = `${result.frozenGear.label} FROZEN! Cross the Safe Boarding Gap (${result.frozenGear.freezeTimer.toFixed(1)}s)!`;
    } else {
      this.particles.emitSparks(result.aim.endX, result.aim.endY, "#e89c41", 10);
      this.statusMessage = "Strobe misaligned — drag the shutter disc until the beam turns green on a gear.";
    }
  }
  _updateWorldSystems(dt) {
    const dynamicPlatforms = [...this.level.platforms];
    let spinningCount = 0;

    for (const gear of this.level.gears) {
      gear.update(dt);
      if (!gear.frozen) spinningCount++;
      if (gear.isExpiringSoon() && gear.grindWarnCooldown <= 0) {
        gear.grindWarnCooldown = 0.45;
        this.audio.playShutterClick();
      }
      const deck = gear.getBoardingPlatform();
      if (deck) dynamicPlatforms.push(deck);
    }

    const gearActivity = this.level.gears.length
      ? spinningCount / this.level.gears.length
      : 0;
    this.audio.setGearActivity(gearActivity);

    for (const shutter of this.level.shutters) {
      shutter.update(dt);
    }

    this.stroboscope.update(dt);

    for (const hopper of this.level.hoppers) {
      hopper.update(dt);
      if (hopper.justEnteredWarning) {
        this.audio.playHopperWarning();
        this.particles.emitSmoke(hopper.x + hopper.w * 0.5, hopper.y, 4);
      }
    }

    const lockedShutter = this.emp.update(dt, this.level.shutters);
    if (this.emp.justEnteredWarning) {
      this.audio.playEmpWarning();
      this.statusMessage = "EMP SURGE INCOMING — Switch lock imminent!";
    }
    if (this.emp.justTriggered) {
      this.audio.playEmpActivation();
      if (lockedShutter) {
        this.audio.playEmpSwitchLock();
        this.particles.emitEmpArcs(lockedShutter.x, lockedShutter.y);
        this.statusMessage = `EMP LOCKED ${lockedShutter.label} for ${this.emp.lockDuration.toFixed(0)}s! Use another shutter.`;
      }
    }

    this.player.update(dt, this.input, dynamicPlatforms, this.audio);
    this.particles.update(dt, this.level.chutes);
  }

  _checkGameplayOutcomes() {
    if (!this.player.alive) {
      this._triggerLose("FELL INTO THE SILO ABYSS");
      return;
    }

    for (const gear of this.level.gears) {
      if (gear.collidesWithPlayer(this.player)) {
        this.audio.playMetalGrind();
        this.particles.emitSparks(
          this.player.x + this.player.w * 0.5,
          this.player.y + this.player.h * 0.5,
          "#e65c40",
          20
        );
        this._triggerLose(`CAUGHT IN ${gear.label}`);
        return;
      }
    }

    for (const hopper of this.level.hoppers) {
      if (hopper.collidesWithPlayer(this.player)) {
        this.audio.playMetalGrind();
        this.particles.emitSparks(
          this.player.x + this.player.w * 0.5,
          this.player.y + this.player.h,
          "#e65c40",
          18
        );
        this._triggerLose(`SHREDDED BY ${hopper.label}`);
        return;
      }
    }

    if (aabbOverlap(this.player, this.level.exitDoor)) {
      const allSynced = this.level.gears.every((g) => g.wasFrozenOnce);
      if (allSynced) {
        this._triggerWin();
      } else {
        this.statusMessage = "All target gears must be frozen & synced before escaping!";
      }
    }
  }

  _triggerWin() {
    this.state = GAME_STATE.WIN;
    this.audio.setPaused(true);
    this.audio.playVictory();
    this._saveBestTime(this.level.id, this.levelTimer);
    this.ui.showWinScreen({
      level: this.level,
      time: this.levelTimer,
      bestTime: this.records.bestTimes[this.level.id],
      hasNextLevel: this.level.id < 2
    });
  }

  _triggerLose(reason) {
    this.player.alive = false;
    this.loseReason = reason;
    this.state = GAME_STATE.LOSE;
    this.audio.setPaused(true);
    this.audio.playDefeat();
    this.ui.showLoseScreen({
      level: this.level,
      time: this.levelTimer,
      reason
    });
  }

  _syncAimPreview() {
    const selected = this.level.shutters.find((s) => s.id === this.selectedShutterId);
    this.currentAim = selected
      ? this.stroboscope.evaluateAim(selected, this.level.gears, this.level.platforms)
      : null;
  }

  getHudSnapshot() {
    return {
      level: this.level,
      timer: this.levelTimer,
      gears: this.level.gears,
      shutters: this.level.shutters,
      selectedShutterId: this.selectedShutterId,
      currentAim: this.currentAim,
      hoppers: this.level.hoppers,
      emp: this.emp.getHudStatus(),
      statusMessage: this.statusMessage
    };
  }

  render() {
    this.renderer.render({
      elapsed: this.elapsed,
      level: this.level,
      player: this.player,
      selectedShutterId: this.selectedShutterId,
      hoverShutterId: this.hoverShutterId,
      currentAim: this.currentAim,
      stroboscope: this.stroboscope,
      particles: this.particles,
      emp: this.emp,
      reducedFlash: this.settings.reducedFlash
    });
  }
}
