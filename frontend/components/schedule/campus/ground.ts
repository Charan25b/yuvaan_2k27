import * as THREE from "three";
import { paint, random } from "./kit";
import { BOARD, CAMPUS, CRICKET, MARSH, POND, type Point, ROADS, type Site, STAND_LENGTH } from "./layout";
import type { TrackPath } from "../trackPath";

const WIDTH = BOARD.right - BOARD.left;
const DEPTH = BOARD.front - BOARD.back;

export function groundTexture(path: TrackPath, size: number) {
  return paint(size, Math.round(size * DEPTH / WIDTH), (ctx) => {
    const unit = size / WIDTH;
    const next = random(27);
    ctx.scale(unit, unit);
    ctx.translate(-BOARD.left, -BOARD.back);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = "#6d8a43";
    ctx.fillRect(BOARD.left, BOARD.back, WIDTH, DEPTH);
    for (let i = 0; i < 150; i++) {
      ctx.fillStyle = ["#7f9a4d", "#5d7a3a", "#8f9f58", "#a39a63"][i % 4] + "70";
      ctx.beginPath();
      ctx.ellipse(BOARD.left + next() * WIDTH, BOARD.back + next() * DEPTH, 2 + next() * 9, 1.5 + next() * 5, next() * 3, 0, 7);
      ctx.fill();
    }

    const placed = ({ x, z, turn, size: scale }: Site, draw: () => void) => {
      ctx.save();
      ctx.translate(x, z);
      ctx.rotate(-turn);
      ctx.scale(scale, scale);
      draw();
      ctx.restore();
    };
    const cricket = (grow: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(CRICKET.x, CRICKET.z, CRICKET.rx + grow, CRICKET.rz + grow, 0, 0, 7);
      ctx.fill();
    };
    const shore = (points: Point[]) => {
      ctx.beginPath();
      points.forEach(([x, z], index) => {
        const [nx, nz] = points[(index + 1) % points.length];
        if (!index) ctx.moveTo((x + nx) / 2, (z + nz) / 2);
        const [ax, az] = points[(index + 1) % points.length];
        const [bx, bz] = points[(index + 2) % points.length];
        ctx.quadraticCurveTo(ax, az, (ax + bx) / 2, (az + bz) / 2);
      });
      ctx.closePath();
    };
    const trace = (points: [number, number][], width: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      points.forEach(([x, z]) => ctx.lineTo(x, z));
      ctx.stroke();
    };

shore(MARSH);
    ctx.fillStyle = "#5f7a3c";
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = ["#4e6a31", "#7b9047", "#4f756c", "#8a9450"][i % 4];
      ctx.beginPath();
      ctx.ellipse(-46 + next() * 38, -26 + next() * 62, .5 + next() * 1.6, .2 + next() * .5, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
    shore(POND);
    ctx.strokeStyle = "#8f7d55";
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = "#6b7544";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = "#23392f";
    ctx.fill();

        for (const road of ROADS) trace(road, 5, "#b9a98a");
    for (const road of ROADS) trace(road, 3.7, "#6d6b69");
    for (const road of ROADS) {
      ctx.setLineDash([1.4, 1.8]);
      trace(road, .2, "#fff1d7");
      ctx.setLineDash([]);
    }

    placed(CAMPUS.academic, () => {
      ctx.fillStyle = "#d9cfbb";
      ctx.fillRect(-24.5, -14, 49, 33);
      ctx.fillStyle = "#6d6b69";
      ctx.fillRect(-24.5, 15, 49, 4.2);
      ctx.fillStyle = "#fff8e8";
      for (let i = 0; i < 15; i++) if (Math.abs(i - 7) > 1) ctx.fillRect(-23.4 + i * 3.3, 15.2, .16, 2);
    });
    placed(CAMPUS.stage, () => {
      ctx.fillStyle = "#b0946c";
      ctx.fillRect(-10.5, -4.5, 21, 23);
      ctx.fillStyle = "#c99f6d55";
      for (let i = 0; i < 40; i++) ctx.fillRect(-10 + next() * 19, -4 + next() * 21, 1.6, .4);
    });
    placed(CAMPUS.court, () => {
      ctx.fillStyle = "#c4553c";
      ctx.fillRect(-7.5, -4.6, 15, 9.2);
      ctx.fillStyle = "#3f7f9c";
      ctx.fillRect(-6.6, -3.7, 13.2, 7.4);
      ctx.strokeStyle = "#fffdf4";
      ctx.lineWidth = .16;
      ctx.strokeRect(-6.6, -3.7, 13.2, 7.4);
      ctx.beginPath();
      ctx.moveTo(0, -3.7); ctx.lineTo(0, 3.7);
      ctx.moveTo(1.4, 0); ctx.arc(0, 0, 1.4, 0, 7);
      ctx.moveTo(-6.6, 2.4); ctx.arc(-6.6, 0, 2.4, Math.PI / 2, -Math.PI / 2, true);
      ctx.moveTo(6.6, -2.4); ctx.arc(6.6, 0, 2.4, -Math.PI / 2, Math.PI / 2, true);
      ctx.stroke();
    });

    cricket(.7, "#fff6df");
    cricket(.35, "#5f8a3c");
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(CRICKET.x, CRICKET.z, CRICKET.rx, CRICKET.rz, 0, 0, 7);
    ctx.clip();
    ctx.fillStyle = "#6f9a47";
    for (let i = -8; i < 8; i++) ctx.fillRect(CRICKET.x + i * 4, CRICKET.z - 20, 2, 40);
    ctx.restore();
    ctx.setLineDash([.8, .8]);
    ctx.strokeStyle = "#fffdf4";
    ctx.lineWidth = .2;
    ctx.beginPath();
    ctx.ellipse(CRICKET.x, CRICKET.z, CRICKET.rx * .58, CRICKET.rz * .58, 0, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#dcc08a";
    ctx.fillRect(CRICKET.x - 2.6, CRICKET.z - .6, 5.2, 1.2);
    ctx.fillStyle = "#fffdf4";
    for (const x of [-2.1, 2]) ctx.fillRect(CRICKET.x + x, CRICKET.z - .6, .12, 1.2);

    ctx.save();
    ctx.shadowColor = "#26321d";
    ctx.shadowBlur = 3.4 * unit;
    ctx.fillStyle = "#4d5a3a";
    const shadows: [Site, number, number, number][] = [[CAMPUS.academic, 45, 25, 0], [CAMPUS.green, 28, 9, 0], [CAMPUS.cream, 30, 13, 1.5], [CAMPUS.quarters, 18, 8, 0], [CAMPUS.gate, 30, 2, 0], [CAMPUS.stage, 16, 7, 0], [CAMPUS.stand, STAND_LENGTH, 5, 0]];
    for (const [site, w, d, shift] of shadows) placed(site, () => ctx.fillRect(-w / 2, -d / 2 + shift, w, d));
    ctx.restore();

    const circuit = (width: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      path.samples.forEach(({ x, z }) => ctx.lineTo(x, z));
      ctx.closePath();
      ctx.stroke();
    };
    circuit(8.6, "#7d9a4a80");
    circuit(7.6, "#a39270");
    circuit(5.4, "#8f7b59");
    circuit(4.3, "#6e604a");
  });
}

export function waveTexture() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const waves = [[1, 2, .3], [3, 1, 1.7], [-2, 4, 4.1], [5, -3, 2.2], [7, 5, .9], [-6, 8, 5.2]];
  for (let i = 0; i < size * size; i++) {
    const u = i % size / size * Math.PI * 2;
    const v = Math.floor(i / size) / size * Math.PI * 2;
    let x = 0;
    let y = 0;
    for (const [a, b, shift] of waves) {
      const slope = Math.cos(a * u + b * v + shift) / Math.hypot(a, b);
      x += a * slope;
      y += b * slope;
    }
    data.set([128 + x * 26, 128 + y * 26, 255, 255], i * 4);
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function pondShape() {
  const shape = new THREE.Shape();
  POND.forEach((_, index) => {
    const [ax, az] = POND[index];
    const [bx, bz] = POND[(index + 1) % POND.length];
    const [cx, cz] = POND[(index + 2) % POND.length];
    if (!index) shape.moveTo((ax + bx) / 2, -(az + bz) / 2);
    shape.quadraticCurveTo(bx, -bz, (bx + cx) / 2, -(bz + cz) / 2);
  });
  return new THREE.ShapeGeometry(shape, 8);
}

export function signTexture(text: string, background: string, color: string, width: number, height: number, checkered = false) {
  return paint(width, height, (ctx) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    const cell = height / 5;
    if (checkered) for (let row = 0; row < 5; row++) for (const start of [0, width - cell * 4]) for (let i = 0; i < 4; i++) {
      ctx.fillStyle = (i + row) % 2 ? "#fffdf4" : "#1c1b20";
      ctx.fillRect(start + i * cell, row * cell, cell, cell);
    }
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${height * .66}px "Fredoka", "Arial Black", sans-serif`;
    ctx.fillText(text, width / 2, height * .54, width * (checkered ? .66 : .9));
  });
}

export function emblemTexture(banner = false) {
  return paint(banner ? 1024 : 384, banner ? 128 : 384, (ctx) => {
    const { width, height } = ctx.canvas;
    ctx.fillStyle = "#fffdf6";
    ctx.fillRect(0, 0, width, height);
    const mark = (x: number, y: number, r: number) => {
      ctx.strokeStyle = ctx.fillStyle = "#1d3f87";
      ctx.lineWidth = r * .2;
      ctx.beginPath();
      ctx.arc(x, y, r, -.35, Math.PI * 1.72);
      ctx.stroke();
      [.3, .5, .72].forEach((h, i) => ctx.fillRect(x - r * .56 + i * r * .32, y + r * .42 - r * h, r * .2, r * h));
      ctx.fillRect(x + r * .4, y - r * .5, r * .2, r * .92);
      ctx.fillRect(x + r * .1, y - r * .5, r * .86, r * .18);
    };
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (banner) {
      mark(150, 64, 40);
      ctx.font = '900 84px "Arial Black", Impact, sans-serif';
      ctx.fillText("IIIT GUWAHATI", 590, 70, 740);
    } else {
      mark(192, 130, 82);
      ctx.font = '900 118px "Arial Black", Impact, sans-serif';
      ctx.fillText("IIITG", 192, 306, 330);
    }
  });
}
