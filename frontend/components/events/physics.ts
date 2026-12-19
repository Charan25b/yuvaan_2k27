// World units are CSS pixels and seconds. The layout defines the rest positions.
export type Point = { x: number; y: number };
export type Corners = [Point, Point, Point, Point];
export type Body = { position: Point; velocity: Point };
export type Grab = { index: number; target: Point };

export function body(): Body {
  return { position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 } };
}

const clearance = 15; // Page edges, binding and the inset corner markers.
const axes = ["x", "y"] as const;
const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y;
const edges = [[0, 1], [1, 3], [3, 2], [2, 0]];

// Separating axis test on the actual projected covers, including hover and tilt.
// Return the shortest push from A to B. Allow space for the exposed page edges.
function contact(a: Corners, b: Corners) {
  // Reject distant covers before testing all eight projected edges.
  for (const axis of axes) {
    const a0 = a[0][axis], a1 = a[1][axis], a2 = a[2][axis], a3 = a[3][axis];
    const b0 = b[0][axis], b1 = b[1][axis], b2 = b[2][axis], b3 = b[3][axis];
    if (Math.max(a0, a1, a2, a3) + clearance <= Math.min(b0, b1, b2, b3) ||
        Math.max(b0, b1, b2, b3) + clearance <= Math.min(a0, a1, a2, a3)) return null;
  }
  let depth = Infinity;
  let normal = { x: 0, y: 0 };
  for (const quad of [a, b]) {
    for (const [i, j] of edges) {
      const dx = quad[j].x - quad[i].x;
      const dy = quad[j].y - quad[i].y;
      const length = Math.hypot(dx, dy);
      if (!length) return null;
      const axis = { x: -dy / length, y: dx / length };
      const pa = a.map(p => dot(p, axis));
      const pb = b.map(p => dot(p, axis));
      const forward = Math.max(...pa) - Math.min(...pb) + clearance;
      const back = Math.max(...pb) - Math.min(...pa) + clearance;
      const overlap = Math.min(forward, back);
      if (overlap <= 0) return null;
      if (overlap < depth) {
        depth = overlap;
        normal = forward < back ? axis : { x: -axis.x, y: -axis.y };
      }
    }
  }
  return { depth, normal };
}

function move(state: Body, quad: Corners, axis: "x" | "y", delta: number) {
  state.position[axis] += delta;
  for (const corner of quad) corner[axis] += delta;
}

// Each link spans the centers of two consecutive books (or a rafter and
// the first book). Each link carries the weight of the books below it.
export type Link = { parent: number; length: number; load: number };
export function suspension(centers: number[], columns: number): Link[] {
  return centers.map((y, i) => ({
    parent: i - columns,
    length: y - (centers[i - columns] ?? 0),
    load: Math.ceil((centers.length - i) / columns),
  }));
}

export function simulate(states: Body[], books: Corners[], links: Link[], grab: Grab | null,
  seconds: number, bounds: { left: number; right: number; top: number; bottom: number }) {
  const gravity = 2900;
  // Small steps keep the stiffest, most heavily loaded top strands stable.
  // At zero elapsed time, project the opening poses into the available space.
  const steps = Math.max(1, Math.ceil(seconds * Math.max(180, (links[0]?.load ?? 1) * 60)));
  const dt = seconds / steps;
  for (let step = 0; step < steps; step++) {
    const acceleration = states.map(({ velocity }) => ({
      x: -3.1 * velocity.x, y: gravity - 2 * velocity.y,
    }));
    links.forEach(({ parent, length, load }, i) => {
      const child = states[i];
      const above = states[parent];
      const dx = child.position.x - (above?.position.x ?? 0);
      const dy = length + child.position.y - (above?.position.y ?? 0);
      const distance = Math.hypot(dx, dy);
      if (!distance) return;
      const direction = { x: dx / distance, y: dy / distance };
      const speed = dot(child.velocity, direction) - (above ? dot(above.velocity, direction) : 0);
      // Preload balances gravity at the intended hanging length. Slack silk
      // never pushes. The opposite impulse travels back up this column only.
      const extension = distance - length + gravity / 480;
      if (extension <= 0) return;
      const tension = Math.max(0, 480 * extension + 22 * speed) * load;
      for (const axis of axes) {
        const force = direction[axis] * tension;
        acceleration[i][axis] -= force;
        if (above) acceleration[parent][axis] += force;
      }
    });
    states.forEach((state, i) => {
      for (const axis of axes) {
        state.velocity[axis] += acceleration[i][axis] * dt;
        if (i === grab?.index) {
          const delta = grab.target[axis] - state.position[axis];
          state.velocity[axis] += (2400 * delta - 74 * state.velocity[axis]) * dt;
        }
        state.velocity[axis] = Math.max(-1500, Math.min(1500, state.velocity[axis]));
        move(state, books[i], axis, state.velocity[axis] * dt);
      }
    });

    // Give the held book priority on first contact. Share subsequent corrections
    // so a pinned neighbor can stop the drag instead of being crushed against a wall.
    for (let pass = 0; pass < 12; pass++) {
      let touched = false;
      for (let i = 0; i < books.length; i++) {
        for (let j = i + 1; j < books.length; j++) {
          const hit = contact(books[i], books[j]);
          if (!hit) continue;
          touched = true;
          const a = states[i], b = states[j];
          const weight = pass > 0 ? .5 : i === grab?.index ? 0 : j === grab?.index ? 1 : .5;
          const speed = Math.max(0, dot(a.velocity, hit.normal) - dot(b.velocity, hit.normal));
          for (const axis of axes) {
            const push = (hit.depth + .01) * hit.normal[axis];
            const impulse = speed * 1.22 * hit.normal[axis];
            move(a, books[i], axis, -push * weight);
            move(b, books[j], axis, push * (1 - weight));
            a.velocity[axis] -= impulse * weight;
            b.velocity[axis] += impulse * (1 - weight);
          }
        }
        for (const axis of axes) {
          const values = books[i].map(p => p[axis]);
          const min = axis === "x" ? bounds.left : bounds.top;
          const max = axis === "x" ? bounds.right : bounds.bottom;
          const shift = Math.max(0, min - Math.min(...values)) + Math.min(0, max - Math.max(...values));
          if (shift) {
            touched = true;
            move(states[i], books[i], axis, shift);
            states[i].velocity[axis] *= -.15;
          }
        }
      }
      if (!touched) break;
    }
  }
}
