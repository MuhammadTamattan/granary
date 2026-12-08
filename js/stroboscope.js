import { degToRad, radToDeg, shortestAngleDiff } from "./physics.js";
import { rayIntersectsRectDist } from "./collision.js";

export class StroboscopeSystem {
  constructor() {
    this.activeBeams = [];
    this.screenFlash = 0;
  }

  reset() {
    this.activeBeams = [];
    this.screenFlash = 0;
  }

  evaluateAim(shutter, gears, blockers = []) {
    const mode = shutter.getMode();
    const dx = Math.cos(shutter.angle);
    const dy = Math.sin(shutter.angle);
    let maxDist = mode.range;
    let blocked = false;

    for (const rect of blockers) {
      if (!rect.blocksLight) continue;
      const dist = rayIntersectsRectDist(shutter.x, shutter.y, dx, dy, rect);
      if (dist !== null && dist > 6 && dist < maxDist) {
        maxDist = dist;
        blocked = true;
      }
    }

    let alignedGear = null;
    let bestGearDist = maxDist;
    let bestAngleErrorDeg = 180;
    const maxSpreadRad = degToRad(mode.spreadDeg);

    for (const gear of gears) {
      const gx = gear.x - shutter.x;
      const gy = gear.y - shutter.y;
      const centerDist = Math.hypot(gx, gy);
      if (centerDist > mode.range || centerDist > maxDist + gear.radius * 0.4) {
        continue;
      }
      const targetAngle = Math.atan2(gy, gx);
      const errRad = Math.abs(shortestAngleDiff(shutter.angle, targetAngle));
      const errDeg = radToDeg(errRad);

      if (errRad <= maxSpreadRad && centerDist < bestGearDist + gear.radius) {
        alignedGear = gear;
        bestGearDist = centerDist;
        bestAngleErrorDeg = errDeg;
      } else if (errDeg < bestAngleErrorDeg) {
        bestAngleErrorDeg = errDeg;
      }
    }

    const hitDist = alignedGear ? bestGearDist : maxDist;
    return {
      originX: shutter.x,
      originY: shutter.y,
      angle: shutter.angle,
      spreadRad: maxSpreadRad,
      endX: shutter.x + dx * hitDist,
      endY: shutter.y + dy * hitDist,
      hitDist,
      blocked: blocked && !alignedGear,
      alignedGear,
      angleErrorDeg: Math.round(bestAngleErrorDeg)
    };
  }

  firePulse(shutter, gears, blockers = [], reducedFlash = false) {
    const aim = this.evaluateAim(shutter, gears, blockers);
    const mode = shutter.getMode();
    shutter.triggerFireCooldown();

    let frozenGear = null;
    if (aim.alignedGear) {
      aim.alignedGear.triggerStrobeFreeze(mode.freezeDuration);
      frozenGear = aim.alignedGear;
    }

    this.activeBeams.push({
      x1: aim.originX,
      y1: aim.originY,
      x2: aim.endX,
      y2: aim.endY,
      angle: aim.angle,
      spreadRad: aim.spreadRad,
      aligned: Boolean(frozenGear),
      life: 0,
      maxLife: frozenGear ? 0.55 : 0.34
    });

    this.screenFlash = reducedFlash
      ? (frozenGear ? 0.14 : 0.08)
      : (frozenGear ? 0.42 : 0.24);

    return {
      aim,
      frozenGear,
      aligned: Boolean(frozenGear)
    };
  }

  update(dt) {
    this.screenFlash = Math.max(0, this.screenFlash - dt * 1.9);
    for (let i = this.activeBeams.length - 1; i >= 0; i--) {
      const b = this.activeBeams[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        this.activeBeams.splice(i, 1);
      }
    }
  }
}
