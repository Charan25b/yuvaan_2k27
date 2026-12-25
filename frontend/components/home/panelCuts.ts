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

function outline(quad: Quad, inset: number, rough: number, seed: number) {
  const points = quad.flatMap(([x, y], side) => {
    const [nx, ny] = quad[(side + 1) % 4];
    return [0, .31, .68].map((t) => [x + (nx - x) * t, y + (ny - y) * t]);
  });
  return `polygon(${points.map(([x, y], i) => {
    const [dx, dy] = inward[i];
    const depth = inset + rough * wobble(seed, i);
    return `calc(${x.toFixed(2)}% + ${(dx * depth).toFixed(1)}px) calc(${y.toFixed(2)}% + ${(dy * depth).toFixed(1)}px)`;
  }).join(",")})`;
}

function shape(cuts: Record<string, Cut>, offset: number, prefix: string) {
  const key = String(offset) in cuts ? String(offset) : "behind";
  const { quad, scene, figure, name, lean } = cuts[key];
  const seed = offset + 5;
  const middle = (at: number, bottom: number) => (Math.max(0, quad[0][at] * (1 - bottom) + quad[3][at] * bottom) + Math.min(100, quad[1][at] * (1 - bottom) + quad[2][at] * bottom)) / 2;
  const face = outline(quad, 11, 7, seed + 2);
  return {
    [`--${prefix}-gutter`]: outline(quad, 0, 4, seed),
    [`--${prefix}-ink`]: outline(quad, 5, 4, seed + 1),
    [`--${prefix}-face`]: face,
    [`--${prefix}-free`]: offset === 0 ? outline(free(quad), 15, 0, seed) : face,
    [`--${prefix}-x`]: `${(middle(0, .5) + lean).toFixed(2)}cqw`,
    [`--${prefix}-y`]: `${((quad[0][1] + quad[1][1] + quad[2][1] + quad[3][1]) / 4).toFixed(2)}cqh`,
    [`--${prefix}-foot`]: `${Math.max(quad[2][1], quad[3][1]).toFixed(2)}cqh`,
    [`--${prefix}-name-x`]: `${name[0]}cqw`,
    [`--${prefix}-name-y`]: `${name[1]}cqh`,
    [`--${prefix}-scene`]: scene,
    [`--${prefix}-figure`]: figure,
  };
}

export const panelStyle = (offset: number) => ({ ...shape(wide, offset, "w"), ...shape(tall, offset, "t") }) as CSSProperties;
