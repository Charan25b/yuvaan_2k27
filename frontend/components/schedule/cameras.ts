import * as THREE from "three";

export type View = { position: THREE.Vector3; target: THREE.Vector3; fov: number };
type Frame = { width: number; height: number; top: number; bottom: number; side: number };

const UP = new THREE.Vector3(0, 1, 0);

export function fitView(points: THREE.Vector3[], azimuth: number, elevation: number, fov: number, frame: Frame): View {
  const forward = new THREE.Vector3(-Math.sin(azimuth) * Math.cos(elevation), -Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation));
  const right = new THREE.Vector3().crossVectors(forward, UP).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward);
  const spread = points.map((point) => [point.dot(right), point.dot(up), point.dot(forward)]);
  const tall = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const wide = tall * frame.width / frame.height;
  const limitX = 1 - frame.side * 2 / frame.width;
  const limitY = Math.max(.3, 1 - (frame.top + frame.bottom) / frame.height);
  let x = 0;
  let y = 0;
  let back = 240;

  for (let step = 0; step < 40; step++) {
    const seen = spread.map(([px, py, pz]) => [(px - x) / ((pz + back) * wide), (py - y) / ((pz + back) * tall)]);
    const [minX, maxX] = [Math.min(...seen.map(([value]) => value)), Math.max(...seen.map(([value]) => value))];
    const [minY, maxY] = [Math.min(...seen.map(([, value]) => value)), Math.max(...seen.map(([, value]) => value))];
    x += (minX + maxX) / 2 * back * wide;
    y += (minY + maxY) / 2 * back * tall;
    back *= Math.max((maxX - minX) / 2 / limitX, (maxY - minY) / 2 / limitY) ** .7;
  }

  const position = right.clone().multiplyScalar(x).addScaledVector(up, y).addScaledVector(forward, -back);
  return { position, target: position.clone().addScaledVector(forward, back), fov };
}

export function shiftView(camera: THREE.PerspectiveCamera, frame: Frame) {
  camera.setViewOffset(frame.width, frame.height, 0, (frame.bottom - frame.top) / 2, frame.width, frame.height);
}
