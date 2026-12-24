export type Box = { left: number; right: number; bottom: number; top: number };
export type Ball = { x: number; y: number; radius: number };
export type Obstacle = Box | Ball;
export type Drifter = { x: number; y: number; vx: number; vy: number; spin: number };
export type Hit = { index: number; nx: number; ny: number; speed: number };

const isBall = (obstacle: Obstacle): obstacle is Ball => "radius" in obstacle;

export function contact(obstacle: Obstacle, x: number, y: number, radius: number) {
  if (isBall(obstacle)) {
    const dx = x - obstacle.x;
    const dy = y - obstacle.y;
    const distance = Math.hypot(dx, dy);
    const depth = radius + obstacle.radius - distance;
    if (depth <= 0) return null;
    return distance < 1e-6 ? { nx: -1, ny: 0, depth } : { nx: dx / distance, ny: dy / distance, depth };
  }
  const dx = x - Math.min(obstacle.right, Math.max(obstacle.left, x));
  const dy = y - Math.min(obstacle.top, Math.max(obstacle.bottom, y));
  const distance = Math.hypot(dx, dy);
  if (distance >= radius) return null;
  if (distance > 1e-6) return { nx: dx / distance, ny: dy / distance, depth: radius - distance };
  const exits = [
    { nx: -1, ny: 0, depth: x - obstacle.left },
    { nx: 1, ny: 0, depth: obstacle.right - x },
    { nx: 0, ny: -1, depth: y - obstacle.bottom },
    { nx: 0, ny: 1, depth: obstacle.top - y },
  ].sort((a, b) => a.depth - b.depth);
  return { ...exits[0], depth: exits[0].depth + radius };
}

export function drift(body: Drifter, obstacles: Obstacle[], radius: number, delta: number, bounce: number) {
  const hits: Hit[] = [];
  const steps = Math.min(40, Math.max(1, Math.ceil(Math.hypot(body.vx, body.vy) * delta / (radius * 0.4))));
  for (let step = 0; step < steps; step++) {
    body.x += body.vx * delta / steps;
    body.y += body.vy * delta / steps;
    for (let pass = 0; pass < 3; pass++) {
      let touching = false;
      obstacles.forEach((obstacle, index) => {
        const touch = contact(obstacle, body.x, body.y, radius);
        if (!touch) return;
        touching = true;
        const { nx, ny, depth } = touch;
        body.x += nx * depth;
        body.y += ny * depth;
        const inward = body.vx * nx + body.vy * ny;
        if (inward >= 0) return;
        const along = body.vy * nx - body.vx * ny;
        const grip = (along - body.spin * radius) * 0.18;
        body.vx -= (1 + bounce) * inward * nx - grip * ny;
        body.vy -= (1 + bounce) * inward * ny + grip * nx;
        body.spin += grip * 2 / radius;
        hits.push({ index, nx, ny, speed: -inward });
      });
      if (!touching) break;
    }
  }
  return hits;
}

export function openLane(obstacles: Obstacle[], side: -1 | 1, halfWidth: number, bottom: number, top: number, radius: number, random = Math.random) {
  const lanes: { y: number; run: number }[] = [];
  for (let i = 0; i <= 24; i++) {
    const y = bottom + (top - bottom) * i / 24;
    let run = 0;
    while (run < halfWidth * 2 && !obstacles.some((obstacle) => contact(obstacle, side * (halfWidth + radius - run), y, radius))) run += radius * 0.5;
    if (run > radius * 1.6) lanes.push({ y, run });
  }
  const longest = Math.max(0, ...lanes.map((lane) => lane.run));
  const best = lanes.filter((lane) => lane.run >= longest * 0.7);
  return best.length ? best[Math.floor(random() * best.length)].y : null;
}
