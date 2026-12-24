export type Point = [number, number];
export type Site = { x: number; z: number; turn: number; size: number };
export type CampusLayout = { azimuth: number; upright: number; circuit: Point[] };

export const BOARD = { left: -88, right: 86, back: -62, front: 64 };

export const CAMPUS = {
  academic: { x: 34.8, z: 4.8, turn: -.963, size: .74 },
  green: { x: -61, z: 33, turn: -.275, size: .8 },
  cream: { x: -33, z: -22, turn: -.21, size: .76 },
  quarters: { x: -25.4, z: -46.2, turn: -.21, size: 1 },
  gate: { x: 73, z: 12, turn: .3, size: .8 },
  stage: { x: 24, z: 41, turn: -.2, size: .9 },
  court: { x: -14, z: 55, turn: -.1, size: 1 },
  stand: { x: 5, z: -42.4, turn: -.14, size: 1 },
  pavilion: { x: 10.4, z: 8.6, turn: -.57, size: 1 },
  nets: { x: -56, z: 11, turn: -.2, size: 1 },
} satisfies Record<string, Site>;

export const STAND_LENGTH = 24;
export const CRICKET = { x: -41.3, z: 20.1, rx: 8.4, rz: 6.8 };

export const POND: Point[] = [[-10.5, -27], [-1.1, -26.4], [38, -19.8], [36, -10.5], [32, -9.4], [28, -6.4], [23.6, -4], [17, 1], [20, 8], [13.6, 14.4], [3.4, 20.8], [-5.1, 26.9], [-12, 33], [-13.8, 33.4], [-10.8, 20.5], [-7.4, -10.2], [-9.6, -22.2]];
export const MARSH: Point[] = [[-43.6, -11], [-20.4, -10.3], [-15.4, -24], [-12.6, -24], [-11.1, -11.7], [-15.5, 33], [-27.7, 30.8], [-23, 6], [-45.8, 2]];

export const ROADS: Point[][] = [
  [[86, -18], [73.1, -16], [41.5, -21.1], [29.2, -23.5], [-1.3, -28.3], [-13, -29], [-28.5, -33.8], [-37.3, -36], [-42.6, -34.5], [-47, -26], [-48, -13], [-49.6, -2], [-56.8, -3.6], [-61.2, -4.5], [-63, -1.8], [-66.4, 11], [-71.5, 24], [-76, 34], [-74, 43], [-64.4, 46], [-29.2, 53], [-20, 64]],
  [[73.1, -16], [72, 4], [66, 7.5], [48.6, 5.8]],
  [[80, 34], [73, 12], [72, 4]],
  [[41.5, -21.1], [39.4, -13]],
];

const LAYOUTS: Record<string, CampusLayout> = {
  pond: {
    azimuth: -.34,
    upright: -.62,
    circuit: [[22, -31], [10, -33], [-4, -35], [-14, -33], [-17.5, -25], [-15, -14], [-19, -4], [-24.5, 4], [-21, 14], [-20, 25], [-23, 35], [-17, 43.5], [-6, 40], [4, 32], [15, 27], [25, 29], [36, 32.5], [48, 29], [57.5, 19], [61.5, 6], [57.5, -8], [49, -20], [36, -28.5]],
  },
  hostel: {
    azimuth: -.34,
    upright: -1.2,
    circuit: [[22, -33.5], [10, -34], [-4, -36], [-16, -37.4], [-28, -36.6], [-43, -39], [-51, -33], [-51.5, -20], [-54, -8], [-64, -5], [-73, 4], [-78, 18], [-80, 34], [-74, 47], [-58, 49], [-43, 46], [-32, 39], [-26.5, 27], [-25, 13], [-18, 4], [-7, -1], [4, -7], [13, -15], [24, -21], [34, -23.6], [38, -28.5], [33, -33]],
  },
};

export const layoutFor = (track: string) => LAYOUTS[track] ?? LAYOUTS.pond;

type Zone = { x: number; z: number; w: number; d: number; turn: number };

const footprint = ({ x, z, turn, size }: Site, w: number, d: number, shift = 0): Zone => ({ x: x + Math.sin(turn) * shift * size, z: z + Math.cos(turn) * shift * size, w: w * size, d: d * size, turn });

export const ZONES: Zone[] = [
  footprint(CAMPUS.academic, 50, 36, 4),
  footprint(CAMPUS.green, 33, 22, 3),
  footprint(CAMPUS.cream, 34, 18, 1),
  footprint(CAMPUS.quarters, 22, 12),
  footprint(CAMPUS.gate, 34, 9),
  footprint(CAMPUS.stage, 22, 24, 7),
  footprint(CAMPUS.court, 17, 11),
  footprint(CAMPUS.stand, STAND_LENGTH + 3, 7),
  footprint(CAMPUS.nets, 10, 6),
];

export function insideZone(zone: Zone, x: number, z: number, pad = 0) {
  const dx = x - zone.x;
  const dz = z - zone.z;
  const localX = dx * Math.cos(zone.turn) - dz * Math.sin(zone.turn);
  const localZ = dx * Math.sin(zone.turn) + dz * Math.cos(zone.turn);
  return Math.abs(localX) < zone.w / 2 + pad && Math.abs(localZ) < zone.d / 2 + pad;
}

export const inCricket = (x: number, z: number, pad: number) => ((x - CRICKET.x) / (CRICKET.rx + pad)) ** 2 + ((z - CRICKET.z) / (CRICKET.rz + pad)) ** 2 < 1;

export function inPolygon(points: Point[], x: number, z: number) {
  let inside = false;
  points.forEach(([ax, az], index) => {
    const [bx, bz] = points[(index + 1) % points.length];
    if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
  });
  return inside;
}
