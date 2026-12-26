import * as THREE from "three";

type BlockOptions = { top?: [number, number]; ink?: boolean; turn?: number; tilt?: number; shade?: boolean };

const FACES = [[4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
const EDGES = [[4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];

export class Kit {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private lines: number[] = [];
  private palette = new Map<string, THREE.Color>();

  private tone(hex: string) {
    let color = this.palette.get(hex);
    if (!color) this.palette.set(hex, color = new THREE.Color(hex));
    return color;
  }

  block(x: number, y: number, z: number, w: number, h: number, d: number, color: string, options: BlockOptions = {}) {
    const { top = [w, d], ink = false, turn = 0, tilt = 0, shade = true } = options;
    const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    const points = [0, 1].flatMap((level) => corners.map(([cx, cz]) => {
      const px = cx * (level ? top[0] : w) / 2;
      const py = level * h;
      const pz = cz * (level ? top[1] : d) / 2;
      const lx = px * Math.cos(tilt) - (py - h / 2) * Math.sin(tilt);
      const ly = px * Math.sin(tilt) + (py - h / 2) * Math.cos(tilt) + h / 2;
      return new THREE.Vector3(x + lx * Math.cos(turn) + pz * Math.sin(turn), y + ly, z - lx * Math.sin(turn) + pz * Math.cos(turn));
    }));
    const tone = this.tone(color);
    for (const face of FACES) {
      const [a, b, c, e] = face.map((i) => points[i]);
      const normal = new THREE.Vector3().subVectors(c, a).cross(new THREE.Vector3().subVectors(e, b)).normalize();
      for (const point of [a, b, c, a, c, e]) {
        const depth = shade ? Math.min(1, .72 + point.y * .11) : 1;
        this.positions.push(point.x, point.y, point.z);
        this.normals.push(normal.x, normal.y, normal.z);
        this.colors.push(tone.r * depth, tone.g * depth, tone.b * depth);
      }
    }
    if (ink) for (const [a, b] of EDGES) this.lines.push(...points[a].toArray(), ...points[b].toArray());
    return this;
  }

  geometry() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    return geometry;
  }

  ink() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.lines, 3));
    return geometry;
  }
}

export const SOLID = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: 0 });
export const INK = new THREE.LineBasicMaterial({ color: "#2b2a2c", transparent: true, opacity: .14 });

export function load(name: string, repeat = false) {
  const texture = new THREE.TextureLoader().load(`/schedule/${name}`);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function paint(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
