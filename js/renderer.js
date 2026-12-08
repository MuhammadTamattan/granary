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
    this._drawShutters(ctx, state.level.shutters, state.selectedShutterId, state.player);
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
  _drawHoppers() {}
  _drawShutters() {}
  _drawAimPreview() {}
  _drawActiveBeams() {}
  _drawPlayer() {}
  _drawParticles() {}
  _drawLightingAndFog() {}
  _drawTutorialCallouts() {}
}
