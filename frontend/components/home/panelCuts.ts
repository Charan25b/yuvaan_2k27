import type { CSSProperties } from "react";

type Point = [number, number];
type Quad = [Point, Point, Point, Point];
type Cut = { quad: Quad; scene: number; figure: number; name: Point; lean: number };

const cut = (quad: Quad, scene: number, figure: number, name: Point = [50, 50], lean = 0): Cut => ({ quad, scene, figure, name, lean });

const wide: Record<string, Cut> = {
  "0": cut([[30, -3], [73.5, -3], [69, 103], [24.5, 103]], 1, 1),
  "-1": cut([[14.5, -3], [32, -3], [26.5, 103], [7.5, 103]], 1, .7, [21.6, 25], -1.5),
  "-2": cut([[-4, -3], [16.5, -3], [9.5, 103], [-4, 103]], 1, .66, [6.5, 25]),
  "1": cut([[71.5, -3], [104, -3], [104, 50], [69.2, 58]], .72, .52, [87, 47.5]),
  "2": cut([[69, 57], [104, 49], [104, 103], [67, 103]], .72, .5, [93, 58], -2),
  behind: cut([[42, 22], [60, 18], [58, 80], [39, 82]], .8, .5),
};

const tall: Record<string, Cut> = {
  "0": cut([[13, 5], [92, -2], [87, 100], [8, 96]], 1, 1),
  "-1": cut([[-5, 0], [22, 8], [16, 97], [-5, 93]], .9, .6),
  "1": cut([[83, 5], [105, 0], [105, 94], [79, 101]], .9, .6),
  "-2": cut([[-48, 2], [-14, 6], [-18, 97], [-48, 94]], .9, .6),
  "2": cut([[116, 6], [148, 2], [148, 94], [112, 98]], .9, .6),
  behind: cut([[38, 22], [62, 18], [60, 80], [37, 82]], .7, .5),
};

function free([, , [rx, ry], [lx, ly]]: Quad): Quad {
  const slope = (ry - ly) / (rx - lx);
  return [[-40, -40], [140, -40], [140, ry + slope * (140 - rx)], [-40, ly - slope * (lx + 40)]];
}

const inward: Point[] = [[1, 1], [0, 1], [0, 1], [-1, 1], [-1, 0], [-1, 0], [-1, -1], [0, -1], [0, -1], [1, -1], [1, 0], [1, 0]];

function wobble(seed: number, i: number) {
  const n = Math.sin(seed * 57.3 + i * 91.7) * 4371.13;
  return n - Math.floor(n);
}

const CORNERS = ["a", "b", "c", "d"];

function outline(corner: string, inset: number, rough: number, seed: number) {
  const points = CORNERS.flatMap((from, side) => {
    const to = CORNERS[(side + 1) % 4];
    const along = (axis: string, t: number) => `var(--cut-${corner}${from}${axis}) * ${(1 - t).toFixed(2)}% + var(--cut-${corner}${to}${axis}) * ${t.toFixed(2)}%`;
    return [0, .31, .68].map((t) => [along("x", t), along("y", t)]);
  });
  return `polygon(${points.map(([x, y], i) => {
    const [dx, dy] = inward[i];
    const depth = inset + rough * wobble(seed, i);
    return `calc(${x} + ${(dx * depth).toFixed(1)}px) calc(${y} + ${(dy * depth).toFixed(1)}px)`;
  }).join(",")})`;
}

function shape(cuts: Record<string, Cut>, offset: number, prefix: string) {
  const key = String(offset) in cuts ? String(offset) : "behind";
  const { quad, scene, figure, name, lean } = cuts[key];
  const middle = (at: number, bottom: number) => (Math.max(0, quad[0][at] * (1 - bottom) + quad[3][at] * bottom) + Math.min(100, quad[1][at] * (1 - bottom) + quad[2][at] * bottom)) / 2;
  const parked = quad[1][0] < 0 || quad[0][0] > 100;
  const x = parked ? (quad[0][0] + quad[1][0] + quad[2][0] + quad[3][0]) / 4 : middle(0, .5);
  const corners = (points: Quad, layer: string) => points.flatMap(([px, py], i) => [[`--${prefix}-${layer}${CORNERS[i]}x`, px], [`--${prefix}-${layer}${CORNERS[i]}y`, py]]);
  return Object.fromEntries([
    ...corners(quad, "q"),
    ...corners(offset === 0 ? free(quad) : quad, "f"),
    [`--${prefix}-x`, x + lean],
    [`--${prefix}-y`, (quad[0][1] + quad[1][1] + quad[2][1] + quad[3][1]) / 4],
    [`--${prefix}-foot`, Math.max(quad[2][1], quad[3][1])],
    [`--${prefix}-name-x`, name[0]],
    [`--${prefix}-name-y`, name[1]],
    [`--${prefix}-scene`, scene],
    [`--${prefix}-figure`, figure],
  ].map(([name, value]) => [name, typeof value === "number" ? Number(value.toFixed(2)) : value]));
}

const outlines = {
  "--gutter": outline("q", 0, 4, 5),
  "--line": outline("q", 5, 4, 6),
  "--edge": outline("q", 11, 7, 7),
  "--free": outline("f", 11, 7, 7),
};

export const panelStyle = (offset: number) => ({ ...shape(wide, offset, "w"), ...shape(tall, offset, "t"), ...outlines }) as CSSProperties;
