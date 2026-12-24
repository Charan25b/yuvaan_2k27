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
    ctx.fillStyle = "#93b85c";
    ctx.fillRect(BOARD.left, BOARD.back, WIDTH, DEPTH);
    for (let i = 0; i < 150; i++) {
      ctx.fillStyle = ["#a3c468", "#86ac54", "#b3c977", "#c8c27c"][i % 4] + "70";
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
    ctx.fillStyle = "#7d9f4c";
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = ["#6a8c41", "#93ad55", "#5f9a93", "#a3b25a"][i % 4];
      ctx.beginPath();
      ctx.ellipse(-46 + next() * 38, -26 + next() * 62, .5 + next() * 1.6, .2 + next() * .5, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
    shore(POND);
    ctx.strokeStyle = "#bfa86a";
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = "#8a9a55";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = "#4794ab";
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (const [width, color] of [[9, "#5cadc0"], [4, "#79c1cb"]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    for (let i = 0; i < 190; i++) {
      const lily = i % 5 === 0;
      ctx.fillStyle = lily ? "#5f9448" : "#e6f7f699";
      ctx.beginPath();
      ctx.ellipse(-14 + next() * 52, -28 + next() * 62, lily ? .5 : .8 + next() * 1.4, lily ? .34 : .09, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();

        for (const road of ROADS) trace(road, 5, "#e6d3ab");
    for (const road of ROADS) trace(road, 3.7, "#8d8a88");
    for (const road of ROADS) {
      ctx.setLineDash([1.4, 1.8]);
      trace(road, .2, "#fff1d7");
      ctx.setLineDash([]);
    }

    placed(CAMPUS.academic, () => {
      ctx.fillStyle = "#d9cfbb";
      ctx.fillRect(-24.5, -14, 49, 33);
      ctx.fillStyle = "#8d8a88";
      ctx.fillRect(-24.5, 15, 49, 4.2);
      ctx.fillStyle = "#fff8e8";
      for (let i = 0; i < 15; i++) if (Math.abs(i - 7) > 1) ctx.fillRect(-23.4 + i * 3.3, 15.2, .16, 2);
    });
    placed(CAMPUS.stage, () => {
      ctx.fillStyle = "#dcb98a";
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
    cricket(.35, "#7fae4c");
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(CRICKET.x, CRICKET.z, CRICKET.rx, CRICKET.rz, 0, 0, 7);
    ctx.clip();
    ctx.fillStyle = "#96c25c";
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
    circuit(7.6, "#e9cf9d");
    circuit(5.4, "#d5b27c");
    circuit(4.3, "#a98a5f");
  });
}

export function skyTexture() {
  return paint(16, 512, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    [["0", "#f0b878"], [".3", "#f7d49a"], [".55", "#fbe8c2"], ["1", "#efd2a0"]].forEach(([stop, color]) => sky.addColorStop(Number(stop), color));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 16, 512);
  });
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
