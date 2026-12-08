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

  _drawPlatforms() {}
  _drawExitDoor() {}
  _drawGears() {}
  _drawHoppers() {}
  _drawShutters() {}
  _drawAimPreview() {}
  _drawActiveBeams() {}
  _drawPlayer() {}
  _drawParticles() {}
  _drawLightingAndFog() {}
  _drawTutorialCallouts() {}
}
