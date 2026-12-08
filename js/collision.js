export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function circleIntersectsRect(cx, cy, r, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= r * r;
}

export function resolveHorizontalPlatforms(entity, platforms) {
  for (const plat of platforms) {
    if (plat.oneWay) continue;
    if (!aabbOverlap(entity, plat)) continue;

    const overlapLeft = entity.x + entity.w - plat.x;
    const overlapRight = plat.x + plat.w - entity.x;
    if (overlapLeft < overlapRight) {
      entity.x = plat.x - entity.w;
    } else {
      entity.x = plat.x + plat.w;
    }
    entity.vx = 0;
  }
}

export function resolveVerticalPlatforms(entity, platforms, prevBottom) {
  entity.grounded = false;
  for (const plat of platforms) {
    if (plat.oneWay) {
      if (entity.vy < 0) continue;
      const horizontalMatch = entity.x + entity.w > plat.x + 2 && entity.x < plat.x + plat.w - 2;
      const crossedTop = prevBottom <= plat.y + 6 && entity.y + entity.h >= plat.y;
      if (horizontalMatch && crossedTop) {
        entity.y = plat.y - entity.h;
        entity.vy = 0;
        entity.grounded = true;
      }
      continue;
    }

    if (!aabbOverlap(entity, plat)) continue;
    const overlapTop = entity.y + entity.h - plat.y;
    const overlapBottom = plat.y + plat.h - entity.y;

    if (overlapTop <= overlapBottom && entity.vy >= 0) {
      entity.y = plat.y - entity.h;
      entity.vy = 0;
      entity.grounded = true;
    } else if (overlapBottom < overlapTop && entity.vy < 0) {
      entity.y = plat.y + plat.h;
      entity.vy = 0;
    }
  }
}

export function rayIntersectsRectDist(ox, oy, dx, dy, rect) {
  const invX = dx !== 0 ? 1 / dx : 1e9;
  const invY = dy !== 0 ? 1 / dy : 1e9;

  const t1 = (rect.x - ox) * invX;
  const t2 = (rect.x + rect.w - ox) * invX;
  const t3 = (rect.y - oy) * invY;
  const t4 = (rect.y + rect.h - oy) * invY;

  const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
  const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

  if (tmax < 0 || tmin > tmax) return null;
  return tmin >= 0 ? tmin : tmax;
}

export function rayIntersectsCircleDist(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / 2;
  const t2 = (-b + sqrtDisc) / 2;
  if (t1 >= 0) return t1;
  if (t2 >= 0) return t2;
  return null;
}
