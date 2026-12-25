export type TrailPoint = { x: number; y: number; born: number; life: number; stroke: number; at: number };
type Sample = { x: number; y: number; nx: number; ny: number; k: number; at: number };
type Painter = (ctx: CanvasRenderingContext2D, run: Sample[], now: number) => void;
export type Trail = (ctx: CanvasRenderingContext2D, points: TrailPoint[], now: number) => void;

const INK = "#142039";
const CREAM = "#fff8df";
const TAU = Math.PI * 2;

function noise(n: number) {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
}

function smooth(points: TrailPoint[], now: number) {
  const left = (p: TrailPoint) => Math.max(0, 1 - (now - p.born) / p.life);
  const runs: Sample[][] = [];
  for (let start = 0; start < points.length;) {
    let end = start;
    while (end + 1 < points.length && points[end + 1].stroke === points[start].stroke) end++;
    const run: Sample[] = [];
    for (let i = start; i <= end; i++) {
      const p = points[i];
      const a = points[Math.max(start, i - 1)];
      const b = points[Math.min(end, i + 1)];
      const from = i === start ? p : { x: (a.x + p.x) / 2, y: (a.y + p.y) / 2 };
      const to = i === end ? p : { x: (p.x + b.x) / 2, y: (p.y + b.y) / 2 };
      const fromAt = i === start ? p.at : (a.at + p.at) / 2;
      const toAt = i === end ? p.at : (p.at + b.at) / 2;
      const fromK = i === start ? left(p) : (left(a) + left(p)) / 2;
      const toK = i === end ? left(p) : (left(p) + left(b)) / 2;
      for (let s = 0; s < 4; s++) {
        const t = s / 4;
        const u = 1 - t;
        run.push({
          x: u * u * from.x + 2 * u * t * p.x + t * t * to.x,
          y: u * u * from.y + 2 * u * t * p.y + t * t * to.y,
          nx: 0, ny: 0, k: fromK + (toK - fromK) * t, at: fromAt + (toAt - fromAt) * t,
        });
      }
    }
    for (let i = 0; i < run.length; i++) {
      const a = run[Math.max(0, i - 2)];
      const b = run[Math.min(run.length - 1, i + 2)];
      const size = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      run[i].nx = -(b.y - a.y) / size;
      run[i].ny = (b.x - a.x) / size;
    }
    if (run.length > 1 && run[run.length - 1].at - run[0].at > 2) runs.push(run);
    start = end + 1;
  }
  return runs;
}

const trail = (paint: Painter): Trail => (ctx, points, now) => {
  ctx.save();
  for (const run of smooth(points, now)) {
    ctx.globalAlpha = 1;
    paint(ctx, run, now);
  }
  ctx.restore();
};

function band(ctx: CanvasRenderingContext2D, run: Sample[], half: (s: Sample) => number, color: string, alpha = 1, shift: (s: Sample) => number = () => 0) {
  ctx.beginPath();
  for (let i = 0; i < run.length; i++) {
    const s = run[i];
    const d = shift(s) + half(s);
    ctx.lineTo(s.x + s.nx * d, s.y + s.ny * d);
  }
  for (let i = run.length - 1; i >= 0; i--) {
    const s = run[i];
    const d = shift(s) - half(s);
    ctx.lineTo(s.x + s.nx * d, s.y + s.ny * d);
  }
  ctx.closePath();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fill();
}

function every(run: Sample[], gap: number, mark: (s: Sample, index: number) => void) {
  for (let i = 1; i < run.length; i++) {
    const a = run[i - 1];
    const b = run[i];
    const span = b.at - a.at;
    if (span <= 0) continue;
    for (let n = Math.floor(a.at / gap) + 1; n * gap <= b.at; n++) {
      const t = (n * gap - a.at) / span;
      mark({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, nx: b.nx, ny: b.ny, k: a.k + (b.k - a.k) * t, at: n * gap }, n);
    }
  }
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha = 1) {
  if (r <= .2) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function placed(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, draw: () => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  draw();
  ctx.restore();
}

function star(ctx: CanvasRenderingContext2D, r: number, tips: number, inner: number) {
  ctx.beginPath();
  for (let i = 0; i < tips * 2; i++) {
    const q = i % 2 ? r * inner : r;
    ctx.lineTo(Math.sin(i * Math.PI / tips) * q, -Math.cos(i * Math.PI / tips) * q);
  }
  ctx.closePath();
}

const heading = (s: Sample) => Math.atan2(-s.nx, s.ny);

export const halftone = trail((ctx, run) => {
  every(run, 13, (s, i) => {
    const wave = (i % 3 - 1) * 9;
    const x = s.x + s.nx * wave;
    const y = s.y + s.ny * wave;
    const r = 7.5 * s.k ** .8;
    dot(ctx, x - 3, y - 1.5, r, "#00b8e6");
    dot(ctx, x + 3, y + 1.5, r, "#ff2f7d");
    dot(ctx, x, y, r, INK);
    dot(ctx, x, y, r - 1.8, "#ffd43b");
  });
});

export const brush = trail((ctx, run) => {
  const half = (s: Sample) => s.k * (6.5 + Math.sin(s.at * .06) * 2);
  band(ctx, run, (s) => half(s) + 2.4 * Math.min(1, s.k * 3), CREAM);
  band(ctx, run, half, "#100b1c");
  band(ctx, run, (s) => half(s) * .16, "#ff3f78", 1, (s) => half(s) * .42);
  every(run, 46, (s, i) => {
    const side = noise(i) > .5 ? 1 : -1;
    const d = side * (13 + noise(i + 9) * 12);
    const r = (1.6 + noise(i + 4) * 3.4) * Math.min(1, s.k * 1.6);
    dot(ctx, s.x + s.nx * d, s.y + s.ny * d, r + 1.6, CREAM);
    dot(ctx, s.x + s.nx * d, s.y + s.ny * d, r, "#100b1c");
  });
});

export const web = trail((ctx, run) => {
  const spread = (s: Sample) => 11 * Math.min(1, (1 - s.k) * 5 + .15);
  for (const side of [-1, 0, 1]) {
    band(ctx, run, (s) => 1.9 * s.k, "#1d0f08", .5, (s) => side * spread(s));
    band(ctx, run, (s) => 1.05 * s.k ** .6, "#fffaf0", .95, (s) => side * spread(s));
  }
  ctx.lineCap = "round";
  every(run, 24, (s, i) => {
    const w = spread(s);
    const [tx, ty] = [s.ny * 7, -s.nx * 7];
    ctx.globalAlpha = Math.min(1, s.k * 1.5);
    ctx.strokeStyle = "#fffaf0";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(s.x - s.nx * w, s.y - s.ny * w);
    ctx.quadraticCurveTo(s.x - s.nx * w / 2 + tx, s.y - s.ny * w / 2 + ty, s.x, s.y);
    ctx.quadraticCurveTo(s.x + s.nx * w / 2 + tx, s.y + s.ny * w / 2 + ty, s.x + s.nx * w, s.y + s.ny * w);
    ctx.stroke();
    if (i % 3 === 0) dot(ctx, s.x + s.nx * w, s.y + s.ny * w, 2.3 * s.k, "#d8f1ff");
  });
});

export const skid = trail((ctx, run) => {
  for (const side of [-1, 1]) {
    band(ctx, run, (s) => 4.4 * Math.min(1, s.k * 2.4), "#25262a", .3, () => side * 9);
    every(run, 8, (s) => placed(ctx, s.x + s.nx * side * 9, s.y + s.ny * side * 9, heading(s) + side * .5, () => {
      ctx.globalAlpha = Math.min(.9, s.k * 1.5);
      ctx.fillStyle = "#25262a";
      ctx.fillRect(-1.6, -4.2, 3.2, 8.4);
    }));
  }
  every(run, 17, (s, i) => {
    if (s.k < .45) return;
    const heat = (s.k - .45) / .55;
    const side = noise(i) > .5 ? 1 : -1;
    const fly = 9 + (1 - heat) * (16 + noise(i + 3) * 26);
    placed(ctx, s.x + s.nx * side * fly, s.y + s.ny * side * fly, heading(s) + side * .7, () => {
      ctx.globalAlpha = heat;
      ctx.fillStyle = noise(i + 7) > .5 ? "#ff812e" : "#ffd52a";
      ctx.fillRect(-7 * heat, -1.4, 14 * heat, 2.8);
    });
  });
});

export const treasure = trail((ctx, run) => {
  ctx.lineCap = "round";
  every(run, 22, (s, i) => placed(ctx, s.x, s.y, heading(s), () => {
    ctx.globalAlpha = Math.min(1, s.k * 2);
    const cross = i % 7 === 0;
    for (const [color, width] of [["#fff2cf", 8], ["#c4161c", 4.4]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      if (cross) { ctx.moveTo(-7, -7); ctx.lineTo(7, 7); ctx.moveTo(7, -7); ctx.lineTo(-7, 7); }
      else { ctx.moveTo(-5, 0); ctx.lineTo(5, 0); }
      ctx.stroke();
    }
  }));
});

export const saber = trail((ctx, run) => {
  ctx.globalCompositeOperation = "lighter";
  band(ctx, run, (s) => 15 * s.k, "#0a6bff", .2);
  band(ctx, run, (s) => 9 * s.k, "#1f9bff", .38);
  band(ctx, run, (s) => 5 * s.k, "#7ad9ff", .8);
  band(ctx, run, (s) => 2.4 * s.k, "#ffffff");
});

export const field = trail((ctx, run) => {
  every(run, 40, (s, i) => {
    const size = 7 + (1 - s.k) * 26;
    ctx.globalAlpha = Math.min(1, s.k * 1.4) * .9;
    for (const [color, width] of [["#160a24", 4.4], [i % 2 ? "#9be15d" : "#8a5fe0", 2.2]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let n = 0; n < 6; n++) ctx.lineTo(s.x + Math.cos(n * TAU / 6) * size, s.y + Math.sin(n * TAU / 6) * size);
      ctx.closePath();
      ctx.stroke();
    }
  });
});

export const bloodflame = trail((ctx, run) => {
  const edge = (s: Sample) => 4.6 * s.k ** 1.2 * (1 + Math.sin(s.at * .11) * .12);
  band(ctx, run, (s) => edge(s) + 4 * s.k, "#ff1f1a", .16);
  band(ctx, run, edge, "#2a0206", .92);
  band(ctx, run, (s) => edge(s) * .72, "#a3060f", 1, (s) => edge(s) * .14);
  band(ctx, run, (s) => edge(s) * .3, "#ff3a26", 1, (s) => edge(s) * .5);
  band(ctx, run, (s) => edge(s) * .09, "#ffd9b8", 1, (s) => edge(s) * .74);
  every(run, 150, (s, i) => {
    const age = 1 - s.k;
    const reach = (24 + noise(i) * 14) * Math.min(1, age * 6 + .2);
    placed(ctx, s.x, s.y, heading(s) + (noise(i + 2) > .5 ? 1 : -1) * (.3 + noise(i + 4) * .28), () => {
      for (const [color, width, alpha] of [["#2a0206", 4.6, .85], ["#d4121a", 2.6, 1], ["#ffb59a", .8, 1]] as const) {
        ctx.globalAlpha = alpha * Math.min(1, s.k * 1.8);
        ctx.fillStyle = color;
        ctx.beginPath();
        const w = width * s.k * .8;
        ctx.moveTo(-reach, reach * .14);
        ctx.quadraticCurveTo(0, -reach * .3 - w, reach, reach * .14);
        ctx.quadraticCurveTo(0, -reach * .3 + w, -reach, reach * .14);
        ctx.fill();
      }
    });
  });
  every(run, 17, (s, i) => {
    const age = 1 - s.k;
    const x = s.x + (noise(i) - .5) * (12 + age * 22);
    const y = s.y + (noise(i + 1) - .5) * 9 + age * age * 44;
    const r = (.7 + noise(i + 3) * 1.6) * Math.min(1, s.k * 2);
    dot(ctx, x, y, r + 1, "#2a0206", .9);
    dot(ctx, x, y, r, i % 3 ? "#c50d16" : "#ff4a33");
  });
});

export const sunset = trail((ctx, run) => {
  const stripes = ["#ffc93c", "#ff8a4c", "#ff4f8b", "#c43fd0", "#6a3ff0"];
  band(ctx, run, (s) => 16.5 * s.k, "#1a0b33", .75);
  stripes.forEach((color, i) => band(ctx, run, (s) => 2.4 * s.k, color, 1, (s) => (i - 2) * 6 * s.k));
});

export const equalizer = trail((ctx, run, now) => {
  band(ctx, run, (s) => 1.1 * s.k, "#fff1d6", .9);
  ctx.lineCap = "round";
  every(run, 9, (s, i) => {
    const beat = .3 + .7 * Math.abs(Math.sin(i * .55 + now * .007) * Math.cos(i * .21));
    const h = 19 * beat * s.k;
    ctx.beginPath();
    ctx.moveTo(s.x - s.nx * h, s.y - s.ny * h);
    ctx.lineTo(s.x + s.nx * h, s.y + s.ny * h);
    ctx.globalAlpha = Math.min(1, s.k * 1.8);
    ctx.strokeStyle = "#1a1310";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = beat > .72 ? "#ff6a4d" : beat > .5 ? "#f4b73f" : "#58c2ad";
    ctx.lineWidth = 3.6;
    ctx.stroke();
  });
});

export const pixels = trail((ctx, run) => {
  const cell = 11;
  const seen = new Set<string>();
  const colors = ["#e0112b", "#ff8a1f", "#ffd43b", "#35c4e8", "#7a5cff"];
  const blocks: [number, number, number, string][] = [];
  every(run, 7, (s, i) => {
    const x = Math.round((s.x + s.nx * (noise(i) - .5) * 20) / cell);
    const y = Math.round((s.y + s.ny * (noise(i) - .5) * 20) / cell);
    const key = `${x},${y}`;
    if (seen.has(key)) return;
    seen.add(key);
    blocks.push([x * cell, y * cell, Math.ceil(s.k * 4) / 4, colors[Math.min(4, Math.floor((1 - s.k) * 5))]]);
  });
  for (const [x, y, k, color] of blocks) {
    const size = cell * k;
    ctx.fillStyle = INK;
    ctx.fillRect(x - size / 2 - 1.5, y - size / 2 - 1.5, size + 3, size + 3);
    ctx.fillStyle = color;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }
});

export const sparkles = trail((ctx, run) => {
  every(run, 20, (s, i) => {
    const size = (5 + noise(i) * 9) * Math.sin(Math.PI * Math.min(1, s.k * .8 + .12));
    const d = (noise(i + 3) - .5) * 28;
    placed(ctx, s.x + s.nx * d, s.y + s.ny * d, (1 - s.k) * 1.2, () => {
      star(ctx, size, 4, .3);
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#121110";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = i % 3 ? "#ffd43b" : "#fffdf4";
      ctx.fill();
    });
  });
});

export const confetti = trail((ctx, run) => {
  const colors = ["#ffd43b", "#35c4e8", "#fffdf4", "#ff8a1f", "#7ce08a"];
  every(run, 12, (s, i) => {
    const gone = 1 - s.k;
    const x = s.x + (noise(i) - .5) * (20 + gone * 46);
    const y = s.y + (noise(i + 1) - .5) * 18 + gone * gone * 74;
    placed(ctx, x, y, noise(i + 2) * TAU + gone * 7, () => {
      ctx.globalAlpha = Math.min(1, s.k * 2.4);
      const flip = Math.max(.25, Math.abs(Math.cos(gone * 9 + i)));
      ctx.fillStyle = "#121110";
      ctx.fillRect(-6.5, -4.5 * flip - 1, 13, 9 * flip + 2);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-5, -3.2 * flip, 10, 6.4 * flip);
    });
  });
});

export const chain = trail((ctx, run) => {
  every(run, 13, (s, i) => {
    const loose = Math.max(0, .5 - s.k) * 2;
    placed(ctx, s.x + (noise(i) - .5) * 30 * loose, s.y + loose * loose * 46, heading(s) + (noise(i + 2) - .5) * 3 * loose, () => {
      ctx.globalAlpha = Math.min(1, s.k * 2.6);
      for (const [color, width] of [["#121110", 6.4], [i % 2 ? "#ffd43b" : "#fff3c4", 3]] as const) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, i % 2 ? 5.4 : 1.6, 0, 0, TAU);
        ctx.stroke();
      }
    });
  });
});

export const airmail = trail((ctx, run) => {
  band(ctx, run, (s) => 8.5 * Math.min(1, s.k * 2), "#121110");
  band(ctx, run, (s) => 6.5 * Math.min(1, s.k * 2), "#fffdf4");
  every(run, 15, (s, i) => placed(ctx, s.x, s.y, heading(s), () => {
    const h = 6 * Math.min(1, s.k * 2);
    ctx.fillStyle = i % 2 ? "#1f5fd6" : "#e0112b";
    ctx.beginPath();
    ctx.moveTo(-6, h); ctx.lineTo(-1, -h); ctx.lineTo(6, -h); ctx.lineTo(1, h);
    ctx.fill();
  }));
});

export const glitch = trail((ctx, run, now) => {
  const tick = Math.floor(now / 70);
  every(run, 13, (s, i) => {
    const jump = (noise(i + tick) - .5) * 26 * (1.2 - s.k);
    const w = (8 + noise(i) * 26) * s.k;
    const h = 3 + noise(i + 5) * 5;
    const y = s.y + (noise(i + 9) - .5) * 22;
    [["#00d5ff", -4], ["#ff2f5e", 4], ["#fffdf4", 0]].forEach(([color, shift]) => {
      ctx.globalAlpha = Math.min(1, s.k * 1.6);
      ctx.fillStyle = color as string;
      ctx.fillRect(s.x + jump - w / 2 + (shift as number), y - h / 2, w, h);
    });
  });
});
