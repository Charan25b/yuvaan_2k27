import * as THREE from "three";

const SAMPLES = 1600;

export const ROAD = 1.62;

export type PathSample = { x: number; z: number; tx: number; tz: number; bend: number };
export type TrackPath = {
  samples: PathSample[];
  at: (t: number) => PathSample;
  distance: (x: number, z: number) => number;
};

export function createTrackPath(circuit: [number, number][]): TrackPath {
  const points = circuit.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(points, true, "centripetal");
  curve.arcLengthDivisions = 2400;
  const spaced = curve.getSpacedPoints(SAMPLES).slice(0, SAMPLES);
  const wrap = (index: number) => spaced[((index % SAMPLES) + SAMPLES) % SAMPLES];
  const direction = (index: number, reach: number) => wrap(index + reach).clone().sub(wrap(index - reach)).normalize();

  const samples = spaced.map((point, index) => {
    const tangent = direction(index, 5);
    return { x: point.x, z: point.z, tx: tangent.x, tz: tangent.z, bend: direction(index - 10, 4).angleTo(direction(index + 10, 4)) };
  });

  const at = (t: number) => {
    const place = (((t % 1) + 1) % 1) * SAMPLES;
    const index = Math.floor(place) % SAMPLES;
    const a = samples[index];
    const b = samples[(index + 1) % SAMPLES];
    const mix = place - Math.floor(place);
    const blend = (from: number, to: number) => from + (to - from) * mix;
    return { x: blend(a.x, b.x), z: blend(a.z, b.z), tx: blend(a.tx, b.tx), tz: blend(a.tz, b.tz), bend: a.bend };
  };

  const distance = (x: number, z: number) => {
    let best = Infinity;
    for (let i = 0; i < SAMPLES; i += 4) best = Math.min(best, (samples[i].x - x) ** 2 + (samples[i].z - z) ** 2);
    return Math.sqrt(best);
  };

  return { samples, at, distance };
}

export function ribbon(path: TrackPath, from: number, to: number, inner: number, outer: number, y: number) {
  const steps = Math.max(2, Math.round((to - from) * SAMPLES));
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const { x, z, tx, tz } = path.at(from + (to - from) * i / steps);
    positions.push(x - tz * inner, y, z + tx * inner, x - tz * outer, y, z + tx * outer);
    if (i < steps) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(positions.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(positions.flatMap((value, i) => (i % 3 === 0 ? [value / 5, positions[i + 2] / 5] : [])), 2));
  geometry.setIndex(indices);
  return geometry;
}
