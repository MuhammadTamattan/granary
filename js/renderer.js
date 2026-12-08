import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./physics.js";
import { HOPPER_STATE } from "./hoppers.js";
import { EMP_STATE } from "./emp.js";

export class GameRenderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.time = 0;
  }

  render(state) {
    const ctx = this.ctx;
    this.time = state.elapsed || 0;

    ctx.save();
    this._drawBackdrop(ctx, state.level);
    this._drawConduits(ctx, state.level.conduits);
    this._drawChutes(ctx, state.level.chutes);
    this._drawPlatforms(ctx, state.level.platforms);
    this._drawExitDoor(ctx, state.level.exitDoor, state.level.gears);
    this._drawGears(ctx, state.level.gears);
    this._drawHoppers(ctx, state.level.hoppers);
    this._drawShutters(ctx, state.level.shutters, state.selectedShutterId, state.hoverShutterId, state.player);
    this._drawAimPreview(ctx, state);
    this._drawActiveBeams(ctx, state.stroboscope.activeBeams);
    this._drawPlayer(ctx, state.player);
    this._drawParticles(ctx, state.particles);
    this._drawLightingAndFog(ctx, state);
    this._drawTutorialCallouts(ctx, state);
    ctx.restore();
  }

  _drawBackdrop(ctx, level) {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    grad.addColorStop(0, level.id === 2 ? "#0d0907" : "#120d09");
    grad.addColorStop(0.55, "#19120d");
    grad.addColorStop(1, "#090705");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Background grain silos
    const silos = [150, 430, 740, 1050];
    for (let i = 0; i < silos.length; i++) {
      const sx = silos[i];
      const sw = 128;
      const sGrad = ctx.createLinearGradient(sx, 0, sx + sw, 0);
      sGrad.addColorStop(0, "rgba(18, 13, 10, 0.85)");
      sGrad.addColorStop(0.5, "rgba(44, 31, 22, 0.42)");
      sGrad.addColorStop(1, "rgba(14, 10, 8, 0.9)");
      ctx.fillStyle = sGrad;
      ctx.fillRect(sx, 20, sw, CANVAS_HEIGHT - 40);

      ctx.strokeStyle = "rgba(86, 56, 33, 0.25)";
      ctx.lineWidth = 2;
      for (let ry = 80; ry < CANVAS_HEIGHT; ry += 90) {
        ctx.beginPath();
        ctx.moveTo(sx, ry);
        ctx.lineTo(sx + sw, ry);
        ctx.stroke();
      }
    }

    // Steel cross-trusses
    ctx.strokeStyle = "rgba(52, 37, 25, 0.45)";
    ctx.lineWidth = 3;
    for (let x = 60; x < CANVAS_WIDTH; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, 40);
      ctx.lineTo(x + 240, 180);
      ctx.moveTo(x + 240, 40);
      ctx.lineTo(x, 180);
      ctx.stroke();
    }

    // Grain dust hazard floor abyss warning gradient
    const pitGrad = ctx.createLinearGradient(0, CANVAS_HEIGHT - 85, 0, CANVAS_HEIGHT);
    pitGrad.addColorStop(0, "rgba(10, 7, 5, 0)");
    pitGrad.addColorStop(1, "rgba(5, 3, 2, 0.95)");
    ctx.fillStyle = pitGrad;
    ctx.fillRect(0, CANVAS_HEIGHT - 85, CANVAS_WIDTH, 85);
  }

  _drawConduits(ctx, conduits = []) {
    if (!conduits.length) return;
    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(226, 164, 59, 0.18)";
    for (const c of conduits) {
      ctx.beginPath();
      ctx.moveTo(c.from[0], c.from[1]);
      ctx.lineTo(c.to[0], c.to[1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawChutes(ctx, chutes = []) {
    for (const chute of chutes) {
      const x = chute.x - chute.width * 0.5;
      const y = chute.y;
      const g = ctx.createLinearGradient(x, y, x + chute.width, y);
      g.addColorStop(0, "#2b1d14");
      g.addColorStop(0.5, "#4d3423");
      g.addColorStop(1, "#22170f");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, chute.width, chute.height);

      ctx.strokeStyle = "#7a4e2a";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, chute.width, chute.height);

      // Tapered hopper nozzle
      ctx.fillStyle = "#352419";
      ctx.beginPath();
      ctx.moveTo(x - 4, y + chute.height);
      ctx.lineTo(x + chute.width + 4, y + chute.height);
      ctx.lineTo(x + chute.width - 8, y + chute.height + 16);
      ctx.lineTo(x + 8, y + chute.height + 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  _drawPlatforms(ctx, platforms) {
    for (const p of platforms) {
      if (p.oneWay) {
        // Steel grated catwalk
        ctx.fillStyle = "#3a2a1e";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "#8a5a32";
        ctx.fillRect(p.x, p.y, p.w, 4);
        ctx.strokeStyle = "#1c130d";
        ctx.lineWidth = 1.5;
        for (let gx = p.x + 10; gx < p.x + p.w - 4; gx += 16) {
          ctx.beginPath();
          ctx.moveTo(gx, p.y + 4);
          ctx.lineTo(gx - 6, p.y + p.h);
          ctx.stroke();
        }
        ctx.strokeStyle = "#6c4526";
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      } else {
        // Heavy concrete / rusted iron terrace
        const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
        grad.addColorStop(0, "#3a2c22");
        grad.addColorStop(0.12, "#261d17");
        grad.addColorStop(1, "#120d0a");
        ctx.fillStyle = grad;
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.fillStyle = "#9c6231";
        ctx.fillRect(p.x, p.y, p.w, 5);

        ctx.strokeStyle = "#5c3b21";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.w, p.h);

        // Rivets along top beam
        ctx.fillStyle = "#c98b49";
        for (let rx = p.x + 12; rx < p.x + p.w - 8; rx += 28) {
          ctx.beginPath();
          ctx.arc(rx, p.y + 11, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  _drawExitDoor(ctx, door, gears = []) {
    const allSynced = gears.every((g) => g.wasFrozenOnce);
    ctx.save();

    // Door frame
    ctx.fillStyle = "#221811";
    ctx.fillRect(door.x - 6, door.y - 10, door.w + 12, door.h + 10);
    ctx.strokeStyle = allSynced ? "#68b86a" : "#9c5c29";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(door.x - 6, door.y - 10, door.w + 12, door.h + 10);

    // Door body
    const doorGrad = ctx.createLinearGradient(door.x, door.y, door.x + door.w, door.y + door.h);
    doorGrad.addColorStop(0, allSynced ? "#244028" : "#2f2219");
    doorGrad.addColorStop(1, allSynced ? "#142416" : "#18110c");
    ctx.fillStyle = doorGrad;
    ctx.fillRect(door.x, door.y, door.w, door.h);

    // Inner hatch bars
    ctx.strokeStyle = allSynced ? "#7cd97f" : "#6b4324";
    ctx.lineWidth = 2;
    ctx.strokeRect(door.x + 7, door.y + 8, door.w - 14, door.h - 14);

    // Wheel handle
    ctx.beginPath();
    ctx.arc(door.x + door.w * 0.5, door.y + door.h * 0.54, 10, 0, Math.PI * 2);
    ctx.stroke();

    // Gear sync indicator LEDs above exit
    const spacing = 16;
    const startX = door.x + door.w * 0.5 - ((gears.length - 1) * spacing) / 2;
    gears.forEach((g, idx) => {
      const lx = startX + idx * spacing;
      const ly = door.y - 20;
      ctx.beginPath();
      ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = g.wasFrozenOnce ? "#68b86a" : "#c65322";
      ctx.fill();
      ctx.strokeStyle = "#0e0a08";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";
    ctx.fillStyle = allSynced ? "#9be69d" : "#e2a43b";
    ctx.fillText("EXIT", door.x + door.w * 0.5, door.y - 30);
    ctx.restore();
  }
  _drawGears(ctx, gears) {
    for (const gear of gears) {
      ctx.save();
      ctx.translate(gear.x, gear.y);

      const safe = gear.frozen && gear.safeGapAligned;
      const expiring = gear.isExpiringSoon();
      const jitterX = expiring ? Math.sin(this.time * 48) * 1.8 : 0;
      ctx.translate(jitterX, 0);

      // Subtle danger or safe aura
      const aura = ctx.createRadialGradient(0, 0, gear.radius * 0.4, 0, 0, gear.radius + 26);
      if (safe) {
        aura.addColorStop(0, "rgba(104, 184, 106, 0.2)");
        aura.addColorStop(1, "rgba(104, 184, 106, 0)");
      } else {
        aura.addColorStop(0, "rgba(198, 83, 34, 0.16)");
        aura.addColorStop(1, "rgba(198, 83, 34, 0)");
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, gear.radius + 26, 0, Math.PI * 2);
      ctx.fill();

      // Rotating gear wheel body
      ctx.save();
      ctx.rotate(gear.angle);

      const teeth = gear.teeth;
      const outerR = gear.radius;
      const rootR = gear.radius - 13;
      const innerR = gear.radius - 26;

      // Draw gear teeth around perimeter, skipping the safe boarding gap arc
      const gapHalfArc = 0.56;
      ctx.fillStyle = safe ? "#4f5946" : "#5a3d28";
      ctx.strokeStyle = safe ? "#97d992" : "#b86b35";
      ctx.lineWidth = 2;

      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        let diff = Math.abs(Math.atan2(Math.sin(a - gear.gapLocalAngle), Math.cos(a - gear.gapLocalAngle)));
        if (diff < gapHalfArc) continue;

        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(-7, -rootR);
        ctx.lineTo(-5, -outerR);
        ctx.lineTo(5, -outerR);
        ctx.lineTo(7, -rootR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Main gear rim
      ctx.beginPath();
      ctx.arc(0, 0, rootR, 0, Math.PI * 2);
      ctx.fillStyle = "#2b2018";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = safe ? "#68b86a" : "#7c4c27";
      ctx.stroke();

      // Inner spokes
      ctx.strokeStyle = "#4b3525";
      ctx.lineWidth = 8;
      for (let s = 0; s < 5; s++) {
        const sa = (s / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sa) * innerR, Math.sin(sa) * innerR);
        ctx.stroke();
      }

      // Safe Boarding Gap notch built into the gear wheel
      ctx.save();
      ctx.rotate(gear.gapLocalAngle + Math.PI / 2);
      ctx.fillStyle = safe ? "#2d4c2f" : "#3a2e1b";
      ctx.strokeStyle = safe ? "#98f09b" : "#e2a43b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.rect(-gear.deckHalfWidth * 0.72, -rootR - 3, gear.deckHalfWidth * 1.44, 18);
      ctx.fill();
      ctx.stroke();

      // Boarding chevron stripes
      ctx.fillStyle = safe ? "#7ce080" : "#e2a43b";
      for (let cx = -gear.deckHalfWidth * 0.52; cx <= gear.deckHalfWidth * 0.44; cx += 22) {
        ctx.fillRect(cx, -rootR + 2, 10, 6);
      }
      ctx.restore();

      // Center axle hub
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#19130f";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = safe ? "#82d985" : "#c77a32";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = safe ? "#98f09b" : "#e2a43b";
      ctx.fill();

      ctx.restore(); // end rotation

      // Strobe flash highlight ring when just struck
      if (gear.flashIntensity > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, gear.radius + 6, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 232, 165, ${gear.flashIntensity * 0.85})`;
        ctx.lineWidth = 6;
        ctx.stroke();
      }

      // Solid illuminated boarding deck when frozen & aligned
      const deck = gear.getBoardingPlatform();
      if (deck) {
        const blinkOff = expiring && Math.floor(this.time * 10) % 2 === 0;
        const dx = deck.x - gear.x;
        const dy = deck.y - gear.y;
        ctx.fillStyle = blinkOff ? "#705324" : "#2d5932";
        ctx.fillRect(dx, dy, deck.w, deck.h);
        ctx.strokeStyle = blinkOff ? "#f2b84b" : "#8df090";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(dx, dy, deck.w, deck.h);

        // Freeze countdown arc around hub
        const ratio = gear.getFreezeRatio();
        ctx.beginPath();
        ctx.arc(0, 0, 29, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.strokeStyle = expiring ? "#f09c38" : "#8df090";
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      if (!safe) {
        const dir = Math.sign(gear.angularSpeed) || 1;
        ctx.strokeStyle = "rgba(226, 164, 59, 0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, gear.radius + 11, -0.5, 0.5);
        ctx.stroke();
        const tipA = dir > 0 ? 0.5 : -0.5;
        ctx.beginPath();
        ctx.arc(Math.cos(tipA) * (gear.radius + 11), Math.sin(tipA) * (gear.radius + 11), 3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(226, 164, 59, 0.6)";
        ctx.fill();
      }

      // Gear label & status badge
      ctx.font = "bold 11px Courier New";
      ctx.textAlign = "center";
      ctx.fillStyle = safe ? "#9be69d" : "#e2a43b";
      const statusText = safe
        ? `${gear.label} [SAFE ${gear.freezeTimer.toFixed(1)}s]`
        : `${gear.label} [SPINNING]`;
      ctx.fillText(statusText, 0, gear.radius + 22);

      ctx.restore();
    }
  }
  _drawHoppers(ctx, hoppers = []) {
    for (const h of hoppers) {
      ctx.save();
      const isWarn = h.state === HOPPER_STATE.WARNING;
      const isDanger = h.state === HOPPER_STATE.DANGEROUS;
      const isIdle = h.state === HOPPER_STATE.IDLE;

      if (isDanger) {
        const g = ctx.createLinearGradient(h.x, h.y - 18, h.x, h.y + h.h);
        g.addColorStop(0, "rgba(217, 67, 54, 0.36)");
        g.addColorStop(1, "rgba(217, 67, 54, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(h.x - 4, h.y - 18, h.w + 8, h.h + 18);
      }

      ctx.fillStyle = "#221712";
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.strokeStyle = isDanger ? "#e05245" : isWarn ? "#e8a538" : "#6b472b";
      ctx.lineWidth = 2;
      ctx.strokeRect(h.x, h.y, h.w, h.h);

      const coils = 6;
      const phase = (h.augerSpin % (Math.PI * 2)) / (Math.PI * 2);
      ctx.strokeStyle = isDanger ? "#f28d79" : isWarn ? "#e6b865" : "#876346";
      ctx.lineWidth = 3;
      for (let i = 0; i <= coils; i++) {
        const sx = h.x + ((i + phase) % (coils + 1)) * (h.w / (coils + 1));
        ctx.beginPath();
        ctx.moveTo(sx - 4, h.y + h.h - 4);
        ctx.lineTo(sx + 5, h.y + 4);
        ctx.stroke();

        if (isDanger) {
          ctx.fillStyle = "#d94336";
          ctx.beginPath();
          ctx.moveTo(sx - 5, h.y);
          ctx.lineTo(sx, h.y - 10);
          ctx.lineTo(sx + 5, h.y);
          ctx.closePath();
          ctx.fill();
        }
      }

      const blink = Math.floor(this.time * 8) % 2 === 0;
      const lampColor = isIdle
        ? "#5c5347"
        : isDanger
          ? "#ff4a3d"
          : isWarn
            ? (blink ? "#ffca4f" : "#6e4b16")
            : "#68b86a";

      for (const lx of [h.x + 6, h.x + h.w - 6]) {
        ctx.beginPath();
        ctx.arc(lx, h.y - 4, 4, 0, Math.PI * 2);
        ctx.fillStyle = lampColor;
        ctx.fill();
      }

      ctx.font = "bold 10px Courier New";
      ctx.textAlign = "center";
      ctx.fillStyle = isDanger ? "#ff8275" : isWarn ? "#ffd578" : "#9be69d";
      const label = isIdle
        ? "AUGER [STANDBY]"
        : isDanger
          ? `AUGER DANGER ${h.timer.toFixed(1)}s`
          : isWarn
            ? `AUGER WARN ${h.timer.toFixed(1)}s`
            : `AUGER SAFE ${h.timer.toFixed(1)}s`;
      ctx.fillText(label, h.x + h.w * 0.5, h.y - 14);

      ctx.restore();
    }
  }
  _drawShutters(ctx, shutters, selectedShutterId, hoverShutterId, player) {
    for (const shutter of shutters) {
      const isSelected = shutter.id === selectedShutterId;
      const isHovered = shutter.id === hoverShutterId;
      const inRange = player ? shutter.isPlayerInRange(player) : false;

      ctx.save();
      ctx.translate(shutter.x, shutter.y);

      // Pedestal mount down to platform
      ctx.fillStyle = "#2b1f17";
      ctx.fillRect(-8, 12, 16, 32);
      ctx.strokeStyle = "#664125";
      ctx.lineWidth = 2;
      ctx.strokeRect(-8, 12, 16, 32);

      // Interaction range indicator when player approaches
      if (inRange && !shutter.lockedByEmp) {
        ctx.beginPath();
        ctx.arc(0, 0, shutter.radius + 11, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(226, 164, 59, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Selection & hover reticles
      if (isSelected || isHovered) {
        ctx.beginPath();
        ctx.arc(0, 0, shutter.radius + (isHovered ? 9 : 7), 0, Math.PI * 2);
        ctx.strokeStyle = shutter.lockedByEmp ? "#5dc4d6" : isHovered ? "#ffe99f" : "#f5d37a";
        ctx.lineWidth = isHovered ? 2.6 : 2;
        ctx.stroke();
      }

      // Shutter disc housing
      ctx.beginPath();
      ctx.arc(0, 0, shutter.radius, 0, Math.PI * 2);
      ctx.fillStyle = shutter.lockedByEmp ? "#18272b" : "#2e2118";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = shutter.lockedByEmp
        ? "#5dc4d6"
        : isSelected
          ? "#f5d37a"
          : "#9c6836";
      ctx.stroke();

      // Rotatable aperture & lens barrel
      ctx.save();
      ctx.rotate(shutter.angle);

      // Shutter slit blades
      ctx.strokeStyle = shutter.lockedByEmp ? "#467d87" : "#704d2c";
      ctx.lineWidth = 2;
      for (let b = -10; b <= 10; b += 7) {
        ctx.beginPath();
        ctx.moveTo(-14, b);
        ctx.lineTo(10, b);
        ctx.stroke();
      }

      // Projector snout & drag handle knob
      ctx.fillStyle = shutter.lockedByEmp ? "#386b75" : "#c7863a";
      ctx.fillRect(shutter.radius - 8, -5, 14, 10);
      ctx.beginPath();
      ctx.arc(shutter.radius + 7, 0, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = shutter.lockedByEmp ? "#7be2f2" : "#ffdf85";
      ctx.fill();
      ctx.strokeStyle = "#140e09";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();

      // Center bulb flash glow
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = shutter.lockedByEmp
        ? "#5dc4d6"
        : shutter.pulseGlow > 0
          ? "#fff3be"
          : "#e2a43b";
      ctx.fill();

      // EMP lock icon & timer
      if (shutter.lockedByEmp) {
        ctx.strokeStyle = "#7ce7f7";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, -14);
        ctx.lineTo(14, 14);
        ctx.moveTo(14, -14);
        ctx.lineTo(-14, 14);
        ctx.stroke();

        ctx.font = "bold 10px Courier New";
        ctx.textAlign = "center";
        ctx.fillStyle = "#7ce7f7";
        ctx.fillText(`EMP LOCK ${shutter.empLockTimer.toFixed(1)}s`, 0, -shutter.radius - 14);
      } else {
        ctx.font = "bold 10px Courier New";
        ctx.textAlign = "center";
        ctx.fillStyle = inRange ? "#ffe596" : "#d1b38a";
        const tag = inRange
          ? `${shutter.label} [E] FIRE`
          : `${shutter.label} (${shutter.getAngleDegrees()}°)`;
        ctx.fillText(tag, 0, -shutter.radius - 13);
      }

      ctx.restore();
    }
  }

  _drawAimPreview(ctx, state) {
    const shutter = state.level.shutters.find((s) => s.id === state.selectedShutterId);
    if (!shutter || shutter.lockedByEmp) return;

    const aim = state.currentAim;
    if (!aim) return;

    ctx.save();
    const aligned = Boolean(aim.alignedGear);
    const len = Math.min(aim.hitDist, 720);

    // Translucent sight cone
    ctx.beginPath();
    ctx.moveTo(aim.originX, aim.originY);
    ctx.arc(aim.originX, aim.originY, len, aim.angle - aim.spreadRad, aim.angle + aim.spreadRad);
    ctx.closePath();
    ctx.fillStyle = aligned
      ? "rgba(104, 184, 106, 0.14)"
      : "rgba(226, 164, 59, 0.08)";
    ctx.fill();

    // Dashed centerline guide
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = aligned
      ? "rgba(142, 240, 144, 0.72)"
      : "rgba(245, 206, 110, 0.45)";
    ctx.lineWidth = aligned ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(aim.originX, aim.originY);
    ctx.lineTo(aim.endX, aim.endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Target lock reticle on gear when aligned
    if (aligned) {
      ctx.beginPath();
      ctx.arc(aim.alignedGear.x, aim.alignedGear.y, 16, 0, Math.PI * 2);
      ctx.strokeStyle = "#8df090";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawActiveBeams(ctx, beams = []) {
    for (const beam of beams) {
      const alpha = Math.max(0, 1 - beam.life / beam.maxLife);
      const len = Math.hypot(beam.x2 - beam.x1, beam.y2 - beam.y1);
      ctx.save();

      ctx.beginPath();
      ctx.moveTo(beam.x1, beam.y1);
      ctx.arc(beam.x1, beam.y1, len, beam.angle - beam.spreadRad, beam.angle + beam.spreadRad);
      ctx.closePath();
      ctx.fillStyle = beam.aligned
        ? `rgba(255, 244, 184, ${alpha * 0.42})`
        : `rgba(235, 178, 86, ${alpha * 0.25})`;
      ctx.fill();

      ctx.strokeStyle = beam.aligned
        ? `rgba(255, 250, 224, ${alpha * 0.95})`
        : `rgba(245, 194, 98, ${alpha * 0.7})`;
      ctx.lineWidth = beam.aligned ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(beam.x1, beam.y1);
      ctx.lineTo(beam.x2, beam.y2);
      ctx.stroke();

      ctx.restore();
    }
  }
  _drawPlayer(ctx, player) {
    if (!player.alive) return;

    ctx.save();
    const cx = player.x + player.w * 0.5;
    const cy = player.y + player.h * 0.5;

    const flicker = 0.92 + Math.sin(player.lanternFlicker) * 0.08;
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 78 * flicker);
    halo.addColorStop(0, "rgba(247, 209, 128, 0.24)");
    halo.addColorStop(1, "rgba(247, 209, 128, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.fill();

    const headX = cx + player.facing * 7;
    const headY = player.y + 8;
    const coneLen = 145;
    const dirAngle = player.facing === 1 ? 0 : Math.PI;
    const coneGrad = ctx.createRadialGradient(headX, headY, 4, headX, headY, coneLen);
    coneGrad.addColorStop(0, "rgba(255, 232, 165, 0.26)");
    coneGrad.addColorStop(1, "rgba(255, 232, 165, 0)");
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(headX, headY);
    ctx.arc(headX, headY, coneLen, dirAngle - 0.34, dirAngle + 0.34);
    ctx.closePath();
    ctx.fill();

    const stride = player.grounded && Math.abs(player.vx) > 25 ? Math.sin(player.walkCycle) * 5 : 0;
    ctx.strokeStyle = "#3c322b";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 4, player.y + 30);
    ctx.lineTo(cx - 5 - stride, player.y + player.h - 2);
    ctx.moveTo(cx + 4, player.y + 30);
    ctx.lineTo(cx + 5 + stride, player.y + player.h - 2);
    ctx.stroke();

    ctx.fillStyle = "#c98b3e";
    ctx.strokeStyle = "#f2ce85";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(player.x + 3, player.y + 13, player.w - 6, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#4d392b";
    const packX = player.facing === 1 ? player.x + 1 : player.x + player.w - 7;
    ctx.fillRect(packX, player.y + 15, 6, 14);

    ctx.beginPath();
    ctx.arc(cx, player.y + 9, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = "#e5caa2";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, player.y + 7, 9, Math.PI, 0);
    ctx.fillStyle = "#e8af3c";
    ctx.fill();
    ctx.fillRect(cx - 11, player.y + 6, 22, 3);

    ctx.beginPath();
    ctx.arc(headX, headY, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#fff4bd";
    ctx.fill();

    ctx.restore();
  }
  _drawParticles(ctx, particles) {
    ctx.save();
    for (const d of particles.dust) {
      ctx.fillStyle = `rgba(222, 188, 132, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const g of particles.grain) {
      const fade = 1 - g.life / g.maxLife;
      ctx.fillStyle = `rgba(218, 174, 88, ${fade * 0.72})`;
      ctx.fillRect(g.x, g.y, g.size, g.size * 1.4);
    }

    for (const p of particles.bursts) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.kind === "ring") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = alpha * 0.7;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (p.kind === "smoke") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + p.life), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(92, 78, 65, ${alpha * 0.28})`;
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  _drawLightingAndFog(ctx, state) {
    ctx.save();

    // Flickering overhead industrial lamps
    for (const light of state.level.lights) {
      const flickerNoise = Math.sin(this.time * 13 + light.x) * Math.cos(this.time * 7.3 + light.y);
      const dim = state.reducedFlash ? 0.94 : 1 - Math.max(0, flickerNoise) * (light.flicker ?? 0.3);

      // Lamp fixture
      ctx.fillStyle = "#3c2a1c";
      ctx.fillRect(light.x - 14, light.y - 10, 28, 10);
      ctx.beginPath();
      ctx.arc(light.x, light.y + 2, 5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 224, 150, ${0.85 * dim})`;
      ctx.fill();

      // Light cone
      const lg = ctx.createRadialGradient(light.x, light.y + 4, 8, light.x, light.y + 80, light.radius);
      lg.addColorStop(0, light.color);
      lg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(light.x, light.y + 70, light.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle atmospheric fog drift near pit floor
    const fogOffset = Math.sin(this.time * 0.45) * 40;
    const fogGrad = ctx.createLinearGradient(0, CANVAS_HEIGHT - 140, 0, CANVAS_HEIGHT);
    fogGrad.addColorStop(0, "rgba(38, 28, 20, 0)");
    fogGrad.addColorStop(1, "rgba(28, 20, 14, 0.55)");
    ctx.fillStyle = fogGrad;
    ctx.fillRect(fogOffset - 40, CANVAS_HEIGHT - 140, CANVAS_WIDTH + 80, 140);

    // EMP warning & wave effect
    if (state.emp && state.emp.enabled) {
      if (state.emp.state === EMP_STATE.WARNING) {
        const pulse = state.reducedFlash ? 0.14 : 0.08 + Math.abs(Math.sin(this.time * 9)) * 0.12;
        ctx.strokeStyle = `rgba(93, 196, 214, ${pulse * 2.2})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, CANVAS_WIDTH - 8, CANVAS_HEIGHT - 8);
      }
      if (state.emp.pulseWave > 0) {
        const r = (1 - state.emp.pulseWave) * 900;
        ctx.beginPath();
        ctx.arc(CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.45, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(110, 226, 245, ${state.emp.pulseWave * (state.reducedFlash ? 0.35 : 0.7)})`;
        ctx.lineWidth = 6;
        ctx.stroke();
      }
    }

    // Stroboscope screen flash overlay (respects reducedFlash)
    if (state.stroboscope.screenFlash > 0) {
      ctx.fillStyle = `rgba(255, 242, 198, ${state.stroboscope.screenFlash})`;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    ctx.restore();
  }
  _drawTutorialCallouts(ctx, state) {
    ctx.save();
    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";

    if (state.level.id === 1) {
      this._drawStencilSign(ctx, 165, 535, "A / D: MOVE  |  W / SPACE: JUMP");
      this._drawStencilSign(ctx, 405, 412, "DRAG DISC TO AIM  |  Q: BEAM MODE");
      const gearFrozen = state.level.gears[0]?.wasFrozenOnce;
      if (gearFrozen) {
        this._drawStencilSign(ctx, 685, 345, "SAFE BOARDING GAP ACTIVE — CROSS NOW!");
        this._drawStencilSign(ctx, 985, 370, "WATCH AUGER BEACON — JUMP WHEN SAFE!");
      } else {
        this._drawStencilSign(ctx, 685, 360, "AIM SHUTTER A HERE & PRESS [E]");
      }
    } else if (state.level.id === 2) {
      this._drawStencilSign(ctx, 190, 650, "S1 / S2 -> TARGET GEAR ALPHA");
      this._drawStencilSign(ctx, 610, 385, "UPPER LANE: S3 -> GEAR BETA");
      this._drawStencilSign(ctx, 915, 515, "LOWER LANE: S4 -> GEAR BETA");
    }

    ctx.restore();
  }

  _drawStencilSign(ctx, x, y, text) {
    const padX = 10;
    const width = ctx.measureText(text).width + padX * 2;
    ctx.fillStyle = "rgba(15, 11, 8, 0.78)";
    ctx.fillRect(x - width * 0.5, y - 14, width, 20);
    ctx.strokeStyle = "rgba(198, 128, 56, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x - width * 0.5, y - 14, width, 20);
    ctx.fillStyle = "#e8cfa2";
    ctx.fillText(text, x, y);
  }
}
