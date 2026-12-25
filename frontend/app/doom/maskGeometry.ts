import * as THREE from "three";

type Pair = [number, number];

const PROFILE: Pair[] = [[58, 10], [61, 34], [68, 56], [80, 73], [100, 87], [130, 99], [165, 105], [205, 108], [252, 111], [290, 108], [320, 100], [350, 87], [380, 71], [405, 54], [422, 40], [432, 32]];
export const SOCKET: Pair[] = [[94, 207], [18, 228], [24, 258], [46, 262], [72, 257], [90, 244]];
export const RIVETS: Pair[] = [[86, 142], [66, 104], [30, 80], [97, 284], [87, 326], [68, 364], [37, 414]];

const smooth = (from: number, to: number, value: number) => THREE.MathUtils.smoothstep(value, from, to);
const bell = (value: number, width: number) => Math.exp(-((value / width) ** 2));

function halfWidth(y: number) {
  const next = Math.max(1, PROFILE.findIndex(([at]) => at >= y));
  const [y0, w0] = PROFILE[next - 1];
  const [y1, w1] = PROFILE[next];
  return w0 + (w1 - w0) * ((y - y0) / (y1 - y0));
}

function distance([px, py]: Pair, [ax, ay]: Pair, [bx, by]: Pair) {
  const t = THREE.MathUtils.clamp(((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1);
  return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay));
}

function inside([x, y]: Pair, shape: Pair[]) {
  let hit = false;
  shape.forEach(([ax, ay], i) => {
    const [bx, by] = shape[(i + shape.length - 1) % shape.length];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  });
  return hit;
}

const grooves = (x: number, y: number) =>
  bell(distance([x, y], [107, 262], [52, 322]), 3.2)
  + bell(distance([x, y], [52, 322], [58, 398]), 2.8)
  + bell(x, 1.9) * (1 - smooth(196, 212, y) * (1 - smooth(314, 324, y))) * (1 - smooth(328, 336, y) * (1 - smooth(388, 396, y)))
  + bell(y - 402, 2.4) * (1 - smooth(32, 40, x));

export function depth(signed: number, y: number) {
  const x = Math.abs(signed);
  const width = halfWidth(y);
  const side = Math.min(1, x / width);
  let z = 92 * (width / 111) ** .7 * Math.sqrt(1 - .97 * side * side) - ((y - 235) / 190) ** 2 * (y < 235 ? 34 : 10);
  const brow = 216 - x * .34;
  z += 19 * smooth(brow - 46, brow - 9, y) * (1 - smooth(brow - 3, brow + 5, y)) * (1 - smooth(88, 110, x) * .6);
  z -= 9 * smooth(brow, brow + 8, y) * (1 - smooth(258, 276, y)) * smooth(10, 24, x);
  const bridge = 9 + 19 * smooth(208, 302, y);
  z += (13 + 28 * smooth(212, 304, y)) * Math.max(0, 1 - x / bridge) ** .8 * smooth(198, 214, y) * (1 - smooth(308, 319, y));
  z += 12 * bell(distance([x, y], [62, 276], [92, 262]), 21);
  z += 8 * (1 - smooth(45, 52, x)) * smooth(331, 339, y) * (1 - smooth(386, 393, y));
  z += 9 * bell(x, 30) * bell(y - 412, 17);
  return z - 5 * grooves(x, y);
}

export const place = (x: number, y: number, z: number) => new THREE.Vector3(x / 100, (240 - y) / 100, z / 100);

export function faceGeometry() {
  const columns = 150;
  const rows = 210;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const spots: Pair[] = [];
  for (let row = 0; row <= rows; row += 1) {
    const y = 58 + 374 * (row / rows);
    for (let column = 0; column <= columns; column += 1) {
      const x = ((column / columns) * 2 - 1) * halfWidth(y);
      spots.push([Math.abs(x), y]);
      positions.push(...place(x, y, depth(x, y)).toArray());
      const worn = 1 - .72 * Math.min(1, grooves(Math.abs(x), y)) - .3 * smooth(.8, 1, Math.abs(x) / halfWidth(y));
      colors.push(worn, worn, worn);
      uvs.push(x / 160, y / 160);
    }
  }
  const index: number[] = [];
  const open = (corners: number[]) => {
    const x = corners.reduce((sum, at) => sum + spots[at][0], 0) / corners.length;
    const y = corners.reduce((sum, at) => sum + spots[at][1], 0) / corners.length;
    return inside([x, y], SOCKET) || (x < 43 && y > 343 && y < 381);
  };
  for (let row = 0; row < rows; row += 1) for (let column = 0; column < columns; column += 1) {
    const a = row * (columns + 1) + column;
    const c = a + columns + 1;
    for (const face of [[a, c, a + 1], [c, c + 1, a + 1]]) if (!open(face)) index.push(...face);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

export function trim(points: Pair[], radius: number, closed = true, lift = 1) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const dense = points.flatMap(([ax, ay], i) => {
    if (!closed && i === points.length - 1) return [[ax, ay] as Pair];
    const [bx, by] = points[(i + 1) % points.length];
    return Array.from({ length: 10 }, (_, step): Pair => [ax + (bx - ax) * step / 10, ay + (by - ay) * step / 10]);
  }).map(([x, y]) => place(x, y, depth(x, y) + lift));
  if (closed) dense.push(dense[0]);
  dense.slice(1).forEach((point, i) => path.add(new THREE.LineCurve3(dense[i], point)));
  return new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, dense.length * 2, radius / 100, 8, closed);
}

export const rimPoints = (): Pair[] => {
  const left = Array.from({ length: 34 }, (_, i): Pair => { const y = 59 + 372 * (i / 33); return [-halfWidth(y) * .995, y]; });
  return [...left, ...left.toReversed().map(([x, y]): Pair => [-x, y])];
};

export function hoodGeometry() {
  const inner = new THREE.CatmullRomCurve3([[-150, 640], [-104, 500], [-119, 380], [-131, 270], [-130, 180], [-104, 90], [-52, 42], [0, 27], [52, 42], [104, 90], [130, 180], [131, 270], [119, 380], [104, 500], [150, 640]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const along = 180;
  const across = 34;
  const positions: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= along; i += 1) {
    const point = inner.getPoint(i / along);
    const low = smooth(230, 560, point.y);
    const crown = 1 - smooth(20, 200, point.y);
    const middle = new THREE.Vector2(point.x, (point.y - 250) * (1 - low)).normalize();
    for (let j = 0; j <= across; j += 1) {
      const v = j / across;
      const swell = Math.sin(Math.min(1, v * 1.25) * Math.PI / 2);
      const fold = Math.sin(i * .56 + v * 5) * 5 * low * smooth(0, .3, v) + Math.sin(v * 15 + i * .06) * 3.4 * (1 - v * .4);
      const out = swell * (52 + 92 * low) + fold;
      const x = point.x + middle.x * out;
      const y = point.y + middle.y * out * .8 + low * v * 24;
      const z = 74 + 16 * crown + 13 * Math.sin(v * Math.PI * .8) - 205 * v ** 1.8 + low * 14 + fold * .8;
      positions.push(...place(x, y, z).toArray());
    }
  }
  for (let i = 0; i < along; i += 1) for (let j = 0; j < across; j += 1) {
    const a = i * (across + 1) + j;
    const b = a + across + 1;
    index.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
