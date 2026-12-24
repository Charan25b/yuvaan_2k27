import * as THREE from "three";
import { Kit, random } from "./kit";
import { BOARD, CAMPUS, type CampusLayout, CRICKET, inCricket, inPolygon, insideZone, MARSH, POND, ROADS, type Site, STAND_LENGTH, ZONES } from "./layout";
import { ROAD, type TrackPath } from "../trackPath";

export type Placement = { x: number; y?: number; z: number; turn?: number; size?: number; stretch?: number; color?: string };

function merge(parts: [THREE.BufferGeometry, string][]) {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  for (const [source, hex] of parts) {
    const part = source.index ? source.toNonIndexed() : source;
    const tone = new THREE.Color(hex);
    const position = part.getAttribute("position");
    part.computeBoundingBox();
    const box = part.boundingBox!;
    for (let i = 0; i < position.count; i++) {
      const lift = .74 + .26 * (position.getY(i) - box.min.y) / Math.max(.01, box.max.y - box.min.y);
      colors.push(tone.r * lift, tone.g * lift, tone.b * lift);
    }
    positions.push(...position.array);
    normals.push(...part.getAttribute("normal").array);
    source.dispose();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

const ball = (r: number, x: number, y: number, z: number, squash = 1) => new THREE.IcosahedronGeometry(r, 1).scale(1, squash, 1).translate(x, y, z);
const cone = (r: number, h: number, y: number, sides = 7) => new THREE.ConeGeometry(r, h, sides).translate(0, y + h / 2, 0);
const post = (r: number, h: number, y = 0, foot = r) => new THREE.CylinderGeometry(r, foot, h, 6).translate(0, y + h / 2, 0);

export const PROPS = {
  shade: () => merge([[post(.2, 1.8, 0, .3), "#7a5636"], [ball(1.5, 0, 2.9, 0, .85), "#ffffff"], [ball(1, .95, 2.4, .4, .85), "#eef2dd"], [ball(.95, -.8, 2.5, -.5, .85), "#e6edd0"]]),
  pine: () => merge([[post(.14, .7), "#6d4b30"], [cone(.85, 1.6, .5), "#e4ecd8"], [cone(.66, 1.5, 1.4), "#f1f6e8"], [cone(.44, 1.3, 2.3), "#ffffff"]]),
  palm: () => {
    const parts: [THREE.BufferGeometry, string][] = [[post(.11, 4.4, 0, .19), "#a08560"]];
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.ConeGeometry(.34, 2.1, 4).scale(1, 1, .3).translate(0, 1.05, 0).rotateX(1.95 + (i % 2) * .25).rotateY(i * Math.PI * 2 / 7).translate(0, 4.4, 0);
      parts.push([leaf, i % 2 ? "#ffffff" : "#e2ecd0"]);
    }
    return merge(parts);
  },
  bush: () => merge([[ball(.62, 0, .4, 0, .75), "#ffffff"], [ball(.42, .5, .3, .2, .75), "#e8efd5"]]),
  lamp: () => merge([[post(.09, 4.2, 0, .15), "#3f4350"], [new THREE.BoxGeometry(1.3, .1, .12).translate(.55, 4.2, 0), "#3f4350"], [new THREE.BoxGeometry(.7, .16, .34).translate(1, 4.1, 0), "#fff0b0"]]),
  person: () => merge([[new THREE.BoxGeometry(.42, .72, .3).translate(0, .36, 0), "#ffffff"], [new THREE.BoxGeometry(.3, .3, .3).translate(0, .9, 0), "#a5714d"]]),
  barrier: () => merge([[new THREE.BoxGeometry(1.42, .5, .26).translate(0, .3, 0), "#ffffff"]]),
  tyres: () => merge([[new THREE.CylinderGeometry(.4, .4, .3, 9).translate(0, .15, 0), "#2c2b31"], [new THREE.CylinderGeometry(.4, .4, .3, 9).translate(0, .47, 0), "#f5efe0"], [new THREE.CylinderGeometry(.4, .4, .3, 9).translate(0, .79, 0), "#d9362b"]]),
  kerb: () => merge([[new THREE.BoxGeometry(.56, .12, .86).translate(0, .06, 0), "#ffffff"]]),
  feather: () => merge([[post(.05, 4.4), "#49372a"], [new THREE.BoxGeometry(1, 3, .06).translate(.52, 2.8, 0), "#ffffff"], [new THREE.BoxGeometry(1, .4, .07).translate(.52, 1.5, 0), "#ffe9b0"]]),
  car: () => merge([[new THREE.BoxGeometry(1.2, .5, 2.4).translate(0, .42, 0), "#ffffff"], [new THREE.BoxGeometry(1.05, .42, 1.3).translate(0, .86, -.1), "#52606c"], [new THREE.BoxGeometry(1.26, .28, .5).translate(0, .2, .75), "#26252b"], [new THREE.BoxGeometry(1.26, .28, .5).translate(0, .2, -.75), "#26252b"]]),
  chevron: () => {
    const arrow = new THREE.Shape([[-.85, -.5], [0, .25], [.85, -.5], [.85, .1], [0, .85], [-.85, .1]].map(([x, y]) => new THREE.Vector2(x, y)));
    return merge([[new THREE.ShapeGeometry(arrow).rotateX(Math.PI / 2), "#ffffff"]]);
  },
};

export type PropName = keyof typeof PROPS;

const local = (site: Site, x: number, z: number) => ({
  x: site.x + (x * Math.cos(site.turn) + z * Math.sin(site.turn)) * site.size,
  z: site.z + (z * Math.cos(site.turn) - x * Math.sin(site.turn)) * site.size,
  turn: site.turn,
});

export function scatter(layout: CampusLayout, path: TrackPath, density: number) {
  const next = random(27);
  const taken = ZONES;
  const items: Record<Exclude<PropName, "chevron">, Placement[]> = { shade: [], pine: [], palm: [], bush: [], lamp: [], person: [], barrier: [], tyres: [], kerb: [], feather: [], car: [] };
  const greens = ["#5f9440", "#74a848", "#4d8443", "#8ab04a", "#6b9a55"];
  const pick = <T,>(list: T[]) => list[Math.floor(next() * list.length)];
  const paths = ROADS.flatMap((road) => road.slice(1).flatMap(([x, z], i) => Array.from({ length: 24 }, (_, step) => [road[i][0] + (x - road[i][0]) * step / 23, road[i][1] + (z - road[i][1]) * step / 23])));
  const onRoad = (x: number, z: number) => paths.some(([rx, rz]) => (rx - x) ** 2 + (rz - z) ** 2 < 11);
  const hides = (x: number, z: number, height: number) => [.35, .7, 1].some((reach) => path.distance(x - Math.sin(layout.azimuth) * height * reach, z - Math.cos(layout.azimuth) * height * reach) < 3.4);

  for (let i = 0; i < 900 * density; i++) {
    const x = BOARD.left + 3 + next() * (BOARD.right - BOARD.left - 6);
    const z = BOARD.back + 3 + next() * (BOARD.front - BOARD.back - 6);
    const edge = Math.min(x - BOARD.left, BOARD.right - x, z - BOARD.back) < 16;
    if (!edge && next() > .4) continue;
    if (path.distance(x, z) < 5 || onRoad(x, z) || taken.some((zone) => insideZone(zone, x, z, 1.4)) || inCricket(x, z, 2) || inPolygon(POND, x, z)) continue;
    if (inPolygon(MARSH, x, z)) {
      if (next() < .6) items.bush.push({ x, z, size: .4 + next() * .4, stretch: 1.6, color: pick(["#8ea352", "#a9ad5c", "#6f9450"]) });
      continue;
    }
    if (items.shade.some((tree) => (tree.x - x) ** 2 + (tree.z - z) ** 2 < 7)) continue;
    const size = .8 + next() * .65;
    const tree = { x, z, size, turn: next() * 6, color: pick(greens) };
    if (hides(x, z, 5.4)) items.bush.push({ ...tree, size: .8 + next() * .7 });
    else if (next() < .2) items.palm.push({ ...tree, size: .9 + next() * .4 });
    else items.shade.push(tree);
  }

  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) items.pine.push({ ...local(CAMPUS.academic, side * (7.6 + i * 1.75), 12.9), size: .72 + next() * .3, color: "#3f7a45" });
  [-20.6, -17.3, -14, -10.8, 9, 12.3, 15.6, 18.9].forEach((x, i) => items.car.push({ ...local(CAMPUS.academic, x, 16.6), color: ["#fffdf6", "#d5d8dc", "#a93226", "#3d4f63"][i % 4], size: .72 }));
  POND.forEach(([x, z], index) => {
    const [nx, nz] = POND[(index + 1) % POND.length];
    const steps = Math.ceil(Math.hypot(nx - x, nz - z) / 1.9);
    for (let i = 0; i < steps; i++) {
      const spot = { x: x + (nx - x) * i / steps + next() - .5, z: z + (nz - z) * i / steps + next() - .5 };
      if (path.distance(spot.x, spot.z) > 4.2 && next() < .75) items.bush.push({ ...spot, size: .35 + next() * .35, stretch: 1.8, color: pick(["#8ea352", "#a9ad5c", "#6f9450"]) });
    }
  });

  const shirts = ["#e32624", "#ffd52a", "#fffdf4", "#159bd0", "#ff812e", "#42b8a5"];
  for (let row = 0; row < 4; row++) for (let x = -STAND_LENGTH / 2 + .8; x < STAND_LENGTH / 2 - .5; x += .82) {
    if (next() < .78) items.person.push({ ...local(CAMPUS.stand, x + next() * .2, 1.6 - row * 1.05), y: .6 + row * .62, color: pick(shirts), size: .9 });
  }
  for (let i = 0; i < 130 * density; i++) items.person.push({ ...local(CAMPUS.stage, (next() - .5) * 17, 5.6 + next() * 11), y: 0, turn: CAMPUS.stage.turn + Math.PI + (next() - .5), color: pick(shirts), size: .9 + next() * .2 });
  for (const [x, z] of [[-2.2, 0], [2.2, 0], [0, 4], [-5, -3], [5, 3], [5, -3], [-6, 2], [2, -5]]) items.person.push({ x: CRICKET.x + x, z: CRICKET.z + z, y: 0, color: "#fffdf4", size: 1.05 });

  const count = path.samples.length;
  const gate = ({ x, z }: { x: number; z: number }) => path.distance(x, z);
  for (let i = 0; i < count; i += 5) {
    const sample = path.samples[i];
    if (sample.bend < .16) continue;
    for (const side of [-1, 1]) {
      const reach = side * (ROAD + .3);
      const spot = { x: sample.x - sample.tz * reach, z: sample.z + sample.tx * reach };
      if (gate(spot) > ROAD + .1) items.kerb.push({ ...spot, y: .1, turn: Math.atan2(sample.tx, sample.tz), color: Math.floor(i / 5) % 2 ? "#e32624" : "#fff8e8" });
    }
  }
  for (let i = 0; i < count; i += 7) {
    const sample = path.samples[i];
    const lap = i / count;
    if (lap < .018 || lap > .982) continue;
    for (const side of [-1, 1]) {
      const reach = side * (ROAD + 1.75);
      const spot = { x: sample.x - sample.tz * reach, z: sample.z + sample.tx * reach };
      if (gate(spot) < ROAD + 1.6 || taken.some((zone) => insideZone(zone, spot.x, spot.z, -.6))) continue;
      const turn = Math.atan2(-sample.tz, sample.tx);
      if (sample.bend > .5) items.tyres.push({ ...spot, turn });
      else if (Math.floor(i / 63) % 3 !== 2) items.barrier.push({ ...spot, turn, color: Math.floor(i / 7) % 2 ? "#e32624" : "#fffdf4" });
    }
  }
  for (let i = 20; i < count; i += 58) {
    const sample = path.samples[i];
    const side = Math.floor(i / 58) % 2 ? 1 : -1;
    for (const direction of [side, -side]) {
      const reach = direction * (ROAD + 3.7);
      const spot = { x: sample.x - sample.tz * reach, z: sample.z + sample.tx * reach };
      if (gate(spot) < ROAD + 2.4 || taken.some((zone) => insideZone(zone, spot.x, spot.z))) continue;
      const turn = Math.atan2(sample.tz * direction, -sample.tx * direction) + Math.PI / 2;
      if (Math.floor(i / 58) % 2) items.lamp.push({ ...spot, turn: Math.atan2(-sample.tx * direction, -sample.tz * direction) + Math.PI });
      else items.feather.push({ ...spot, turn, color: ["#e32624", "#ffd52a", "#159bd0", "#ff812e"][Math.floor(i / 116) % 4] });
      break;
    }
  }
  return items;
}

export function hills(seed: number) {
  const next = random(seed);
  const kit = new Kit();
  for (let i = 0; i < 10; i++) {
    const width = 20 + next() * 16;
    const height = 3.5 + next() * 4.5;
    kit.block(BOARD.left + 12 + i * 16.5, -.4, BOARD.back + 4 + next() * 2, Math.min(width, 24), height, 8, ["#86a95c", "#79a05c", "#94b266"][i % 3], { top: [width * .28, 1.4], turn: (next() - .5) * .2, shade: false });
  }
  return kit;
}
