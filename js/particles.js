import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./physics.js";

export class ParticleSystem {
  constructor() {
    this.dust = [];
    this.grain = [];
    this.bursts = [];
    this._seedDust(55);
  }

  _seedDust(count) {
    this.dust = [];
    for (let i = 0; i < count; i++) {
      this.dust.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        vx: (Math.random() - 0.5) * 14,
        vy: -4 - Math.random() * 10,
        size: 1 + Math.random() * 2.2,
        alpha: 0.14 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  reset() {
    this.grain = [];
    this.bursts = [];
    this._seedDust(55);
  }

  update(dt, chutes = []) {
    for (const d of this.dust) {
      d.phase += dt * 1.4;
      d.x += (d.vx + Math.sin(d.phase) * 6) * dt;
      d.y += d.vy * dt;
      if (d.y < -10) d.y = CANVAS_HEIGHT + 8;
      if (d.x < -10) d.x = CANVAS_WIDTH + 8;
      if (d.x > CANVAS_WIDTH + 10) d.x = -8;
    }

    for (const chute of chutes) {
      const rate = chute.flowRate ?? 28;
      const count = Math.random() < rate * dt ? 1 : 0;
      if (count > 0) {
        this.grain.push({
          x: chute.x + (Math.random() - 0.5) * (chute.width * 0.55),
          y: chute.y + chute.height,
          vx: (Math.random() - 0.5) * 26,
          vy: 95 + Math.random() * 75,
          life: 0,
          maxLife: chute.fallTime ?? 1.8,
          size: 1.8 + Math.random() * 1.8
        });
      }
    }

    for (let i = this.grain.length - 1; i >= 0; i--) {
      const g = this.grain[i];
      g.life += dt;
      g.vy += 120 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      if (g.life >= g.maxLife || g.y > CANVAS_HEIGHT) {
        this.grain.splice(i, 1);
      }
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i];
      p.life += dt;
      if (p.kind === "ring") {
        p.radius += p.expandSpeed * dt;
      } else {
        p.vy += (p.gravity ?? 0) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      if (p.life >= p.maxLife) {
        this.bursts.splice(i, 1);
      }
    }
  }

  emitSparks(x, y, color = "#f3b34c", count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 190;
      this.bursts.push({
        kind: "spark",
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        gravity: 380,
        size: 1.5 + Math.random() * 2.2,
        color,
        life: 0,
        maxLife: 0.25 + Math.random() * 0.35
      });
    }
  }

  emitSmoke(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      this.bursts.push({
        kind: "smoke",
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 24,
        vy: -22 - Math.random() * 30,
        gravity: -8,
        size: 10 + Math.random() * 14,
        color: "rgba(95, 82, 70, 0.35)",
        life: 0,
        maxLife: 0.65 + Math.random() * 0.5
      });
    }
  }

  emitStrobeRing(x, y, color = "#f7d47c", maxRadius = 140) {
    this.bursts.push({
      kind: "ring",
      x,
      y,
      radius: 12,
      expandSpeed: maxRadius * 2.8,
      color,
      life: 0,
      maxLife: 0.36
    });
  }

  emitEmpArcs(x, y) {
    this.emitStrobeRing(x, y, "#65d8ea", 180);
    this.emitSparks(x, y, "#7ee8f7", 18);
  }
}
