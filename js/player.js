import { PHYSICS, CANVAS_WIDTH, CANVAS_HEIGHT } from "./physics.js";
import { resolveHorizontalPlatforms, resolveVerticalPlatforms } from "./collision.js";

export class Player {
  constructor(spawnX, spawnY) {
    this.spawnX = spawnX;
    this.spawnY = spawnY;
    this.w = 26;
    this.h = 44;
    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.walkCycle = 0;
    this.stepTimer = 0;
    this.alive = true;
    this.lanternFlicker = 0;
  }

  setSpawn(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.reset();
  }

  update(dt, input, platforms, audio) {
    if (!this.alive) return;

    this.lanternFlicker += dt * 9.5;

    const moveDir = (input.isRight() ? 1 : 0) - (input.isLeft() ? 1 : 0);
    if (moveDir !== 0) {
      this.facing = moveDir;
      const accel = this.grounded ? PHYSICS.playerAccelGround : PHYSICS.playerAccelAir;
      this.vx += moveDir * accel * dt;
      if (Math.abs(this.vx) > PHYSICS.playerMoveSpeed) {
        this.vx = moveDir * PHYSICS.playerMoveSpeed;
      }
    } else {
      const decel = (this.grounded ? PHYSICS.playerFriction : PHYSICS.playerFriction * 0.45) * dt;
      if (Math.abs(this.vx) <= decel) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * decel;
      }
    }

    if (this.grounded) {
      this.coyoteTimer = PHYSICS.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.wasJumpPressed()) {
      this.jumpBuffer = PHYSICS.jumpBufferTime;
    } else {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    }

    if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
      this.vy = PHYSICS.jumpVelocity;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      audio?.playJump();
    }

    // Separate X and Y axis integration/resolution to prevent floor overlap from triggering horizontal push-out
    this.x += this.vx * dt;

    if (this.x < 12) {
      this.x = 12;
      this.vx = 0;
    } else if (this.x + this.w > CANVAS_WIDTH - 12) {
      this.x = CANVAS_WIDTH - 12 - this.w;
      this.vx = 0;
    }

    resolveHorizontalPlatforms(this, platforms);

    const prevBottom = this.y + this.h;
    this.vy = Math.min(this.vy + PHYSICS.gravity * dt, PHYSICS.maxFallSpeed);
    this.y += this.vy * dt;

    resolveVerticalPlatforms(this, platforms, prevBottom);

    if (this.y > CANVAS_HEIGHT + 60) {
      this.alive = false;
    }

    if (this.grounded && Math.abs(this.vx) > 30) {
      this.walkCycle += dt * 11;
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.28;
        audio?.playFootstep();
      }
    } else {
      this.stepTimer = 0.05;
    }
  }

  getCenter() {
    return {
      x: this.x + this.w * 0.5,
      y: this.y + this.h * 0.5
    };
  }
}
