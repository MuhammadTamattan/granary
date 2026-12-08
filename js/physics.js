export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const PHYSICS = {
  gravity: 1380,
  maxFallSpeed: 760,
  playerMoveSpeed: 265,
  playerAccelGround: 2200,
  playerAccelAir: 1450,
  playerFriction: 1950,
  jumpVelocity: -555,
  coyoteTime: 0.11,
  jumpBufferTime: 0.12
};

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

export function normalizeAngle(rad) {
  const twoPi = Math.PI * 2;
  let a = rad % twoPi;
  if (a < 0) a += twoPi;
  return a;
}

export function shortestAngleDiff(fromAngle, toAngle) {
  let diff = normalizeAngle(toAngle - fromAngle);
  if (diff > Math.PI) diff -= Math.PI * 2;
  return diff;
}

export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad) {
  return (rad * 180) / Math.PI;
}

export function integrateMotion(entity, dt) {
  entity.vy = Math.min(entity.vy + PHYSICS.gravity * dt, PHYSICS.maxFallSpeed);
  entity.x += entity.vx * dt;
  entity.y += entity.vy * dt;
}
