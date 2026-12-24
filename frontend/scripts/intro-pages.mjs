import { createRequire } from 'node:module';
import { globSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';

const { chromium } = createRequire(new URL('../../backend/package.json', import.meta.url))('playwright-core');
const W = 1024;
const H = 1448;
const INK = '#09070d', RED = '#e0112b', DEEP = '#8f0a1e', IVORY = '#f6efe0', VIOLET = '#33247f', NIGHT = '#17103f', AMBER = '#ffb21a', CYAN = '#1fb6c9', TEAL = '#0b4552';

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const pts = list => list.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
const poly = (list, fill, extra = '') => `<polygon points="${pts(list)}" fill="${fill}" ${extra}/>`;
const circle = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const group = (x, y, s, body, rotate = 0) => `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${s})">${body}</g>`;

let clips = 0;
function panel(shape, body, background) {
  const id = `clip${clips++}`;
  return `<clipPath id="${id}"><polygon points="${pts(shape)}"/></clipPath>
    <polygon points="${pts(shape)}" fill="${INK}" transform="translate(8 9)"/>
    <g clip-path="url(#${id})"><rect width="${W}" height="${H}" fill="${background}"/>${body}</g>
    <polygon points="${pts(shape)}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="miter"/>`;
}

function halftone(x, y, w, h, color, fade, step = 14, max = 7) {
  let out = '';
  for (let row = 0, py = y; py <= y + h; row++, py += step / 2) {
    for (let px = x + (row % 2 ? step / 2 : 0); px <= x + w; px += step) {
      const r = max * Math.max(0, Math.min(1, fade((px - x) / w, (py - y) / h)));
      if (r > 0.7) out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}"/>`;
    }
  }
  return `<g fill="${color}">${out}</g>`;
}

function rays(x, y, count, inner, outer, color, width = 0.5, jitter = 0.35) {
  return range(count, i => {
    const a = ((i + (rnd() - 0.5) * jitter) / count) * Math.PI * 2;
    const half = (Math.PI / count) * width * (0.5 + rnd());
    const start = inner * (0.9 + rnd() * 0.5);
    return poly([[x + Math.cos(a) * start, y + Math.sin(a) * start], [x + Math.cos(a - half) * outer, y + Math.sin(a - half) * outer], [x + Math.cos(a + half) * outer, y + Math.sin(a + half) * outer]], color);
  });
}

const ring = (x, y, r, turn = 0.39) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(turn + i * Math.PI / 4) * r, y + Math.sin(turn + i * Math.PI / 4) * r]);

function rift(x, y, r, squash = 1) {
  let shards = '';
  for (const [from, to, tone] of [[1.05, 1.34, RED], [1.45, 1.66, IVORY], [1.76, 2.1, RED]]) {
    for (let i = 0; i < 8; i++) {
      const a = 0.39 + i * Math.PI / 4 + (rnd() - 0.5) * 0.12, b = a + Math.PI / 4 * (0.55 + rnd() * 0.35);
      const p = (angle, d) => [Math.cos(angle) * r * d, Math.sin(angle) * r * d];
      const push = 1 + rnd() * 0.12;
      shards += poly([p(a, from * push), p((a + b) / 2, from * push * 0.98), p(b, from * push), p(b - 0.05, to * push), p((a + b) / 2, to * push * 0.97), p(a + 0.06, to * push)], tone, `stroke="${INK}" stroke-width="${r * 0.045}" stroke-linejoin="round"`);
    }
  }
  const cracks = range(12, i => {
    const a = i * Math.PI / 6 + rnd() * 0.3, d = 2.1 + rnd() * 1.3;
    const c = Math.cos(a), s = Math.sin(a), k = (rnd() - 0.5) * r * 0.35;
    return poly([[c * r * 1.2 - s * 9, s * r * 1.2 + c * 9], [c * r * d * 0.65 - s * k, s * r * d * 0.65 + c * k], [c * r * d, s * r * d], [c * r * d * 0.65 - s * (k - 12), s * r * d * 0.65 + c * (k - 12)], [c * r * 1.2 + s * 9, s * r * 1.2 - c * 9]], IVORY);
  });
  return `<g transform="translate(${x} ${y}) scale(1 ${squash})">${cracks}${shards}${poly(ring(0, 0, r * 0.98), IVORY)}${poly(ring(0, 0, r * 0.98), 'none', `stroke="${INK}" stroke-width="${r * 0.05}"`)}</g>`;
}

function limb(joints, color) {
  let out = '';
  for (let i = 0; i < joints.length; i++) {
    const [x, y, r] = joints[i];
    out += circle(x.toFixed(1), y.toFixed(1), r, color);
    if (!i) continue;
    const [px, py, pr] = joints[i - 1];
    const d = Math.hypot(x - px, y - py) || 1, nx = -(y - py) / d, ny = (x - px) / d;
    out += poly([[px + nx * pr, py + ny * pr], [x + nx * r, y + ny * r], [x - nx * r, y - ny * r], [px - nx * pr, py - ny * pr]], color);
  }
  return out;
}

const HAIR = [[-31, 6], [-46, -8], [-34, -14], [-47, -34], [-27, -31], [-30, -56], [-10, -42], [0, -64], [12, -43], [32, -54], [28, -30], [48, -30], [35, -12], [45, 3], [31, 5], [26, -10], [6, -16], [-16, -9]];

function figure(pose, look = {}) {
  const { top = INK, legs = INK, skin = INK, hair = INK, shoes = top, trim } = look;
  const { neck, hip, head, armL, armR, legL, legR } = pose;
  const sx = pose.shoulder ?? 40, hx = pose.hips ?? 24;
  const arm = (side, [elbow, hand]) => limb([[neck[0] + side * (sx - 8), neck[1] + 22, 17], [...elbow, 13], [...hand, 10]], top) + circle(hand[0], hand[1], 14, skin);
  const leg = (side, [knee, foot, toe = side * 26]) => limb([[hip[0] + side * (hx - 9), hip[1], 22], [...knee, 16], [...foot, 11]], legs) + limb([[foot[0], foot[1] + 7, 12], [foot[0] + toe, foot[1] + 11, 8]], shoes);
  const torso = poly([[neck[0] - 14, neck[1]], [neck[0] + 14, neck[1]], [neck[0] + sx, neck[1] + 14], [hip[0] + hx + 4, hip[1] + 8], [hip[0] - hx - 4, hip[1] + 8], [neck[0] - sx, neck[1] + 14]], top, `stroke="${top}" stroke-width="10" stroke-linejoin="round"`);
  const stripe = trim ? poly([[neck[0] - sx * 0.8, neck[1] + 50], [neck[0] + sx * 0.84, neck[1] + 40], [neck[0] + sx * 0.8, neck[1] + 58], [neck[0] - sx * 0.76, neck[1] + 68]], trim) : '';
  return leg(-1, legL) + leg(1, legR) + arm(-1, armL) + limb([[neck[0], neck[1] + 8, 13], [head[0], head[1] + 18, 12]], skin) + torso + stripe
    + `<ellipse cx="${head[0]}" cy="${head[1]}" rx="28" ry="34" fill="${skin}"/>` + group(head[0], head[1], 1, look.long ? poly([[-34, 0], [-40, -30], [-16, -46], [14, -46], [38, -26], [40, 20], [62, 74], [34, 60], [28, -8], [-10, -18], [-24, 8]], hair) : poly(HAIR, hair)) + arm(1, armR);
}

const printed = (x, y, s, pose, look, offset = 9, shadow = RED) => group(x + offset, y + offset * 0.4, s, figure(pose, { top: shadow, legs: shadow, skin: shadow, hair: shadow, long: look?.long })) + group(x, y, s, figure(pose, look));

const POSES = {
  sing: { head: [10, -236], neck: [2, -196], hip: [-6, -92], armL: [[-66, -146], [-78, -78]], armR: [[74, -214], [44, -258]], legL: [[-48, -44], [-62, 10]], legR: [[34, -40], [56, 12]] },
  victory: { head: [-4, -238], neck: [0, -198], hip: [0, -92], armL: [[-66, -238], [-54, -318]], armR: [[60, -150], [34, -112]], legL: [[-42, -42], [-60, 12]], legR: [[40, -44], [50, 12]] },
  recoil: { head: [-34, -226], neck: [-24, -190], hip: [8, -96], armL: [[-84, -150], [-112, -196]], armR: [[34, -192], [26, -252]], legL: [[-28, -38], [-72, 8]], legR: [[60, -52], [74, 10]] },
  leap: { head: [32, -262], neck: [20, -224], hip: [-6, -130], armL: [[-54, -246], [-122, -286]], armR: [[92, -244], [150, -206]], legL: [[-76, -110], [-156, -138, 0]], legR: [[62, -140], [120, -66]] },
  walk: { head: [0, -240], neck: [0, -200], hip: [0, -94], armL: [[-54, -138], [-40, -76]], armR: [[56, -140], [66, -78]], legL: [[-16, -44], [-10, 14]], legR: [[28, -48], [14, -4]] },
  freeze: { head: [30, -226], neck: [18, -190], hip: [-8, -96], armL: [[-52, -152], [-92, -188]], armR: [[74, -156], [104, -202]], legL: [[-56, -62], [-104, -26]], legR: [[42, -62], [30, 10]] },
  freezeTwo: { head: [-6, -232], neck: [-4, -194], hip: [0, -94], armL: [[-68, -204], [-92, -262]], armR: [[66, -182], [112, -150]], legL: [[-36, -44], [-40, 12]], legR: [[62, -82], [58, -22]] },
  rapA: { head: [22, -228], neck: [8, -192], hip: [-10, -92], armL: [[-50, -140], [-24, -96]], armR: [[66, -170], [62, -218]], legL: [[-54, -46], [-66, 12]], legR: [[36, -46], [40, 12]] },
  rapB: { head: [-22, -228], neck: [-8, -192], hip: [10, -92], armL: [[-84, -186], [-136, -210]], armR: [[56, -140], [40, -92]], legL: [[-34, -46], [-42, 12]], legR: [[52, -46], [66, 12]] },
  ride: { head: [0, -236], neck: [0, -196], hip: [0, -92], armL: [[-74, -178], [-94, -238]], armR: [[74, -178], [94, -238]], legL: [[-44, -52], [-14, 0]], legR: [[46, -66], [14, -24]] },
};

function crowd(y, count, size, color, up = 0.6) {
  return range(count, i => {
    const x = (i + 0.5 + (rnd() - 0.5) * 0.5) * (W / count), k = size * (0.85 + rnd() * 0.3), base = y + rnd() * size * 0.35;
    const raised = rnd() < up, lean = (rnd() - 0.5) * k * 0.5, side = rnd() < 0.5 ? -1 : 1;
    const arm = raised ? limb([[x + side * k * 0.42, base + k * 0.8, k * 0.17], [x + side * k * 0.62, base - k * 0.1, k * 0.13], [x + side * k * 0.45 + lean, base - k * 0.95, k * 0.1]], color) + circle(x + side * k * 0.45 + lean, base - k * 1.05, k * 0.16, color) : '';
    return `<ellipse cx="${x}" cy="${base}" rx="${k * 0.3}" ry="${k * 0.37}" fill="${color}"/>` + `<path d="M${x - k * 0.75} ${base + k * 2.4}V${base + k * 0.9}Q${x - k * 0.6} ${base + k * 0.5} ${x} ${base + k * 0.42}Q${x + k * 0.6} ${base + k * 0.5} ${x + k * 0.75} ${base + k * 0.9}V${base + k * 2.4}Z" fill="${color}"/>` + arm;
  });
}

function caption(x, y, lines, { rotate = 0, fill = IVORY, color = INK, size = 30 } = {}) {
  const width = Math.max(...lines.map(l => l.length)) * size * 0.57 + 40, height = lines.length * size * 1.24 + 24;
  return `<g transform="translate(${x} ${y}) rotate(${rotate})"><rect x="7" y="8" width="${width}" height="${height}" fill="${INK}"/><rect width="${width}" height="${height}" fill="${fill}" stroke="${INK}" stroke-width="5"/>${lines.map((l, i) => `<text x="20" y="${size * 1.05 + 12 + i * size * 1.24}" font-family="Space Grotesk" font-weight="700" font-size="${size}" fill="${color}">${l}</text>`).join('')}</g>`;
}

function balloon(x, y, rx, ry, lines, tail, size = 38) {
  const spikes = `<path d="M${x + tail[2]} ${y + ry * 0.5}L${tail[0]} ${tail[1]}L${x + tail[2] + 52} ${y + ry * 0.55}Z"`;
  return `${spikes} fill="${IVORY}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${IVORY}" stroke="${INK}" stroke-width="7"/>${spikes} fill="${IVORY}"/>`
    + lines.map((l, i) => `<text x="${x}" y="${y + size * 0.36 + (i - (lines.length - 1) / 2) * size * 1.08}" text-anchor="middle" font-family="Bangers" font-size="${size}" letter-spacing="1" fill="${INK}">${l}</text>`).join('');
}

const sfx = (x, y, text, size, rotate, fill = IVORY, back = RED) => `<g transform="translate(${x} ${y}) rotate(${rotate}) skewX(-8)" font-family="Bangers" font-size="${size}" text-anchor="middle" letter-spacing="${size * 0.02}"><text x="${size * 0.06}" y="${size * 0.07}" fill="${back}" stroke="${INK}" stroke-width="${size * 0.2}" stroke-linejoin="round" paint-order="stroke">${text}</text><text fill="${fill}" stroke="${INK}" stroke-width="${size * 0.1}" stroke-linejoin="round" paint-order="stroke">${text}</text></g>`;

const page = (body, number) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${IVORY}"/>${body}<text x="${number % 2 ? 46 : W - 46}" y="1427" text-anchor="${number % 2 ? 'start' : 'end'}" font-family="Space Grotesk" font-weight="700" font-size="22" fill="${INK}">YUVAAN '27 / ${number}</text></svg>`;

function hostel(x, y, w, h, lit) {
  const cols = Math.floor(w / 44), rows = Math.floor(h / 52);
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${INK}"/><rect x="${x - 10}" y="${y - 14}" width="${w + 20}" height="16" fill="${INK}"/>`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const on = lit && lit[0] === c && lit[1] === r;
    out += `<rect x="${x + 16 + c * 44}" y="${y + 18 + r * 52}" width="24" height="28" fill="${on ? RED : rnd() < 0.12 ? AMBER : '#241a5c'}"/>`;
    if (on) out += rays(x + 28 + c * 44, y + 32 + r * 52, 14, 24, 92, RED, 0.4);
  }
  return out;
}

const hills = (y, height, color, phase) => {
  const line = Array.from({ length: 27 }, (_, i) => [i * 40, y - Math.abs(Math.sin(i * 0.31 + phase) * 0.7 + Math.sin(i * 0.77 + phase * 2) * 0.3) * height]);
  return poly([[0, H], ...line, [1040, H]], color);
};

function eye(x, y, flip) {
  const s = flip ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${s} 1)">
    <path d="M-92 14Q-52 -58 16 -52Q76 -44 96 -2Q58 46 -10 46Q-62 44 -92 14Z" fill="${IVORY}"/>
    <clipPath id="eye${flip ? 1 : 0}"><path d="M-92 14Q-52 -58 16 -52Q76 -44 96 -2Q58 46 -10 46Q-62 44 -92 14Z"/></clipPath>
    <g clip-path="url(#eye${flip ? 1 : 0})">${circle(8, -4, 47, INK)}${circle(8, -4, 40, RED)}${poly(ring(8, -4, 24), IVORY)}${poly(ring(8, -4, 12), RED)}${circle(-12, -24, 9, '#fff')}<path d="M-100 -60H100V-30Q0 -62 -100 10Z" fill="${INK}" opacity=".3"/></g>
    <path d="M-100 20Q-58 -66 16 -62Q82 -56 112 -10Q74 -40 16 -44Q-48 -46 -100 20Z" fill="${INK}"/>
    <path d="M-54 46Q0 66 60 34" fill="none" stroke="${INK}" stroke-width="5"/>
    <path d="M-104 -72Q-20 -132 104 -84L98 -106Q-20 -160 -112 -92Z" fill="${INK}"/></g>`;
}

function pageOne() {
  const night = halftone(0, 40, W, 380, '#5a3fd0', (u, v) => 0.75 - v * 1.1 + Math.abs(u - 0.75) * -0.5)
    + circle(800, 150, 74, IVORY) + halftone(728, 78, 146, 146, '#cfc3a6', (u, v) => (u + v - 0.9) * 0.8, 12, 5)
    + range(26, () => circle((rnd() * W).toFixed(0), (50 + rnd() * 190).toFixed(0), (1.5 + rnd() * 2.6).toFixed(1), IVORY))
    + hills(368, 175, '#20155c', 0.6) + hills(420, 120, '#150d3d', 2.2)
    + hostel(120, 236, 236, 260) + hostel(392, 184, 330, 320, [4, 1]) + hostel(760, 284, 200, 220)
    + `<rect y="452" width="${W}" height="60" fill="${INK}"/>`;
  const desk = halftone(30, 480, 520, 440, VIOLET, (u, v) => 0.9 - Math.hypot(u - 0.5, v - 0.55) * 1.5, 14, 8)
    + poly([[0, 760], [560, 700], [560, 960], [0, 960]], '#1d1450') + rays(292, 742, 26, 110, 420, RED, 0.45)
    + poly([[150, 738], [318, 654], [452, 730], [284, 832]], INK) + poly([[150, 724], [318, 640], [452, 716], [284, 818]], RED, `stroke="${INK}" stroke-width="7"`)
    + `<g transform="translate(300 728) rotate(-4) scale(1 .56)">${rift(0, 0, 40)}</g>`
    + `<path d="M60 716v86q0 24 40 24t40-24v-86z" fill="${IVORY}" stroke="${INK}" stroke-width="7"/><ellipse cx="100" cy="716" rx="40" ry="14" fill="#2a1710" stroke="${INK}" stroke-width="7"/><path d="M62 738q-34 0-30 28t34 24" fill="none" stroke="${INK}" stroke-width="13"/>`
    + `<path d="M86 690q-18-26 2-46t0-44M112 690q-16-22 2-42" fill="none" stroke="${IVORY}" stroke-width="6" stroke-linecap="round"/>`;
  const face = `<rect x="500" y="470" width="540" height="470" fill="#c9825a"/>` + poly([[500, 470], [640, 470], [560, 940], [500, 940]], '#8b4c3c')
    + halftone(500, 700, 530, 230, RED, (u, v) => v * 1.05, 13, 7.5)
    + eye(668, 716, true) + eye(890, 706, false)
    + poly([[500, 460], [1030, 460], [1030, 600], [976, 548], [956, 646], [884, 540], [850, 660], [790, 538], [742, 650], [690, 548], [622, 668], [600, 566], [524, 700], [500, 700]], INK)
    + poly([[640, 500], [668, 500], [634, 600]], VIOLET) + poly([[846, 492], [872, 492], [850, 596]], VIOLET)
    + `<path d="M968 772q26 38 0 56q-28-16 0-56z" fill="${CYAN}" stroke="${INK}" stroke-width="5"/><path d="M768 818l18 34-26 6" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  const burst = rays(640, 1180, 64, 190, 980, RED, 0.62) + halftone(0, 930, W, 480, RED, (u, v) => 0.95 - Math.hypot((u - 0.62) * 1.3, v - 0.5) * 1.3, 15, 8.6)
    + rays(640, 1180, 30, 240, 960, INK, 0.36) + rift(640, 1180, 122)
    + poly([[0, 1370], [W, 1330], [W, 1420], [0, 1420]], INK) + printed(240, 1356, 1.32, POSES.recoil, { top: INK, legs: INK, skin: INK, hair: INK }, 13, IVORY)
    + range(9, i => group(360 + i * 74, 1010 + (i % 3) * 120 + rnd() * 60, 1, poly([[-26, -34], [24, -28], [20, 32], [-22, 28]], IVORY, `stroke="${INK}" stroke-width="5"`) + `<path d="M-14 -14h26M-14 0h22M-14 13h26" stroke="${INK}" stroke-width="4"/>`, rnd() * 140 - 70));
  return page(
    panel([[40, 40], [984, 40], [984, 424], [40, 470]], night, NIGHT)
    + panel([[40, 494], [520, 470], [478, 912], [40, 930]], desk, '#0f0a2c')
    + panel([[544, 469], [984, 448], [984, 890], [502, 911]], face, '#c9825a')
    + panel([[40, 954], [984, 914], [984, 1398], [40, 1398]], burst, INK)
    + caption(64, 62, ['Bongora, 3 AM.', 'The night before Yuvaan.'], { rotate: -1 })
    + balloon(846, 850, 118, 46, ['WHAT IS THAT?'], [770, 800, -60], 34)
    + sfx(690, 1024, 'KRRAAAK!', 138, -7), 1);
}

const mic = (x, y, r, rotate) => group(x, y, r / 20, `<rect x="-8" y="12" width="16" height="62" rx="6" fill="${INK}" stroke="${IVORY}" stroke-width="3"/>${circle(0, 0, 20, INK, `stroke="${IVORY}" stroke-width="4"`)}<path d="M-16 -8h32M-18 3h36M-6 -18v34M7 -18v34" stroke="${IVORY}" stroke-width="2"/>`, rotate);

function stack(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${INK}" stroke="${RED}" stroke-width="5"/>` + range(3, i => circle(x + w / 2, y + h * (0.18 + i * 0.32), w * 0.33, '#2a0a14', `stroke="${RED}" stroke-width="5"`) + circle(x + w / 2, y + h * (0.18 + i * 0.32), w * 0.12, RED));
}

function pageTwo() {
  const beam = (x, tx, spread, color) => poly([[x - 12, 20], [x + 12, 20], [tx + spread, 830], [tx - spread, 830]], color, 'opacity=".9"');
  const stage = halftone(0, 40, W, 760, RED, (u, v) => 1 - v * 0.75, 16, 9)
    + beam(120, 380, 110, DEEP) + beam(904, 640, 110, DEEP) + beam(320, 220, 74, AMBER) + beam(704, 810, 74, AMBER) + beam(512, 512, 170, IVORY)
    + `<path d="M20 74H1004M20 112H1004" stroke="${INK}" stroke-width="10"/>` + range(24, i => `<path d="M${20 + i * 42} 74l21 38 21-38" fill="none" stroke="${INK}" stroke-width="6"/>`)
    + [120, 320, 512, 704, 904].map(x => poly([[x - 26, 108], [x + 26, 108], [x + 36, 150], [x - 36, 150]], INK) + `<ellipse cx="${x}" cy="150" rx="34" ry="9" fill="${IVORY}"/>`).join('')
    + rays(512, 440, 44, 210, 460, RED, 0.35)
    + stack(56, 330, 150, 380) + stack(818, 330, 150, 380)
    + poly([[180, 700], [844, 700], [920, 770], [104, 770]], INK) + poly([[104, 770], [920, 770], [920, 792], [104, 792]], RED)
    + printed(512, 690, 1.62, POSES.sing, { top: RED, legs: INK, skin: '#a65f42', hair: INK, trim: IVORY, shoes: IVORY }, 15, INK) + mic(586, 268, 24, 38)
    + crowd(806, 15, 62, DEEP, 0.75) + crowd(862, 11, 86, INK, 0.7);
  const cypher = halftone(30, 960, 540, 450, AMBER, (u, v) => 0.9 - Math.hypot(u - 0.5, v - 0.65), 14, 8)
    + `<ellipse cx="282" cy="1338" rx="248" ry="50" fill="${AMBER}" stroke="${INK}" stroke-width="7"/>`
    + printed(172, 1326, 0.82, POSES.rapA, { top: IVORY, legs: INK, skin: '#a65f42', hair: INK, trim: RED, shoes: RED }, 8, INK) + mic(224, 1140, 13, 10)
    + printed(372, 1326, 0.82, POSES.rapB, { top: INK, legs: INK, skin: '#8d4d36', hair: INK, trim: AMBER, shoes: IVORY }, -8, IVORY)
    + `<g transform="translate(0 74)">${crowd(1322, 11, 50, INK, 0.25)}</g>`;
  const dance = rays(760, 1190, 40, 120, 520, RED, 0.5) + halftone(500, 940, 520, 470, IVORY, (u, v) => u * 0.8 - 0.1, 14, 6)
    + `<path d="M520 1372C620 1240 690 1340 760 1250S900 1040 1010 1030" fill="none" stroke="${INK}" stroke-width="52"/><path d="M520 1372C620 1240 690 1340 760 1250S900 1040 1010 1030" fill="none" stroke="${IVORY}" stroke-width="34"/>`
    + printed(746, 1366, 1.18, POSES.leap, { top: AMBER, legs: INK, skin: '#a65f42', hair: INK, long: true, trim: INK, shoes: IVORY }, 11, INK);
  return page(
    panel([[40, 40], [984, 40], [984, 926], [40, 966]], stage, '#4c0714')
    + panel([[40, 990], [540, 969], [488, 1398], [40, 1398]], cypher, '#6d2b05')
    + panel([[564, 968], [984, 950], [984, 1398], [512, 1398]], dance, DEEP)
    + caption(64, 192, ['Nobody is', 'sitting down.'], { rotate: -2 })
    + sfx(768, 610, 'DHOOM!', 118, -8, AMBER)
    + balloon(268, 1042, 176, 44, ['YOU CALL THAT A VERSE?'], [352, 1112, 40], 32), 2);
}

const flash = (x, y, r) => poly(Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * Math.PI / 4) * (i % 2 ? r * 0.2 : r), y + Math.sin(i * Math.PI / 4) * (i % 2 ? r * 0.2 : r)]), '#fff', `stroke="${INK}" stroke-width="4"`);

function pageThree() {
  const model = figure(POSES.walk, { top: RED, legs: INK, skin: '#a65f42', hair: INK, long: true, shoes: INK });
  const coat = poly([[-46, -186], [-26, -176], [-22, -92], [-34, 2], [-92, -12], [-66, -96]], RED, `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`) + poly([[46, -186], [26, -176], [22, -92], [40, 0], [104, -20], [68, -96]], RED, `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`)
    + poly([[-26, -180], [0, -150], [26, -180], [18, -96], [-18, -96]], IVORY) + `<path d="M-22 -234h18M4 -234h18M-4 -234h8" stroke="${INK}" stroke-width="13"/>`;
  const runway = halftone(0, 40, W, 500, CYAN, (u, v) => 0.9 - Math.abs(u - 0.5) * 1.1 - v * 0.2, 15, 8)
    + poly([[430, 196], [594, 196], [840, 560], [184, 560]], IVORY, `stroke="${INK}" stroke-width="8"`) + poly([[452, 196], [462, 196], [262, 560], [226, 560]], CYAN) + poly([[562, 196], [572, 196], [798, 560], [762, 560]], CYAN)
    + rays(512, 280, 36, 200, 640, TEAL, 0.3)
    + group(524, 516, 1.42, figure(POSES.walk, { top: INK, legs: INK, skin: INK, hair: INK, long: true })) + group(512, 512, 1.42, model + coat)
    + range(6, i => { const left = i < 3, x = left ? 70 + i * 74 : 954 - (i - 3) * 74, y = 400 + (i % 3) * 34; return `<ellipse cx="${x}" cy="${y}" rx="34" ry="42" fill="${INK}"/><path d="M${x - 72} 580V${y + 84}Q${x} ${y + 26} ${x + 72} ${y + 84}V580Z" fill="${INK}"/>`; })
    + flash(196, 330, 58) + flash(872, 292, 74) + flash(104, 262, 34) + flash(772, 404, 40);
  const game = `<rect y="520" width="${W}" height="200" fill="#12798a"/>` + poly([[0, 700], [W, 660], [W, 980], [0, 1010]], '#d9914a')
    + halftone(0, 690, W, 300, '#a75f27', (u, v) => v * 0.9, 14, 7) + poly([[700, 520], [840, 520], [1010, 990], [420, 990]], '#fff3c4', 'opacity=".55"')
    + `<path d="M0 846L1024 806M0 958L1024 930" stroke="${IVORY}" stroke-width="12" stroke-dasharray="92 9"/>`
    + [[118, 0.84, 'freezeTwo', CYAN], [312, 0.98, 'freeze', IVORY], [520, 0.88, 'freezeTwo', RED], [716, 1.06, 'freeze', CYAN], [908, 0.9, 'freezeTwo', IVORY]].map(([x, s, pose, color], i) => `<ellipse cx="${x + 26}" cy="${922 - x * 0.03}" rx="84" ry="14" fill="${INK}" opacity=".45"/>` + printed(x, 916 - x * 0.03, s * 0.8, POSES[pose], { top: color, legs: INK, skin: i % 2 ? '#a65f42' : '#8d4d36', hair: INK, trim: INK, shoes: IVORY }, 7, INK)).join('')
    + range(5, i => `<path d="M${200 + i * 196} ${726 + (i % 2) * 14}q12 20 0 28q-14-8 0-28z" fill="${IVORY}" stroke="${INK}" stroke-width="4"/>`);
  const wheel = circle(0, 58, 54, 'none', `stroke="${INK}" stroke-width="15"`) + range(8, i => `<path d="M0 58L${Math.cos(i * Math.PI / 4) * 50} ${58 + Math.sin(i * Math.PI / 4) * 50}" stroke="${INK}" stroke-width="4"/>`) + `<path d="M0 58V-84M-30 -84H30" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>`;
  const things = ['M-26 -30h52v60h-52z', 'M0 -36L34 28H-34Z', 'M-34 0a34 34 0 1 0 68 0a34 34 0 1 0-68 0', 'M-30 -18l30-22 30 22-12 40h-36z', 'M-12 -40h24v28h28v24h-28v28h-24v-28h-28v-24h28z'];
  const talent = rays(512, 1210, 48, 200, 820, '#b50f25', 0.55) + poly([[372, 960], [652, 960], [860, 1398], [164, 1398]], AMBER, 'opacity=".92"') + halftone(170, 1040, 690, 350, RED, (u, v) => v * 0.8 - Math.abs(u - 0.5) * 0.5, 14, 6)
    + poly([[0, 1352], [W, 1352], [W, 1420], [0, 1420]], INK)
    + group(512, 1300, 0.8, wheel + figure(POSES.ride, { top: IVORY, legs: INK, skin: '#a65f42', hair: INK, trim: RED, shoes: RED }))
    + things.map((d, i) => { const a = Math.PI * (1.13 + i * 0.185); return `<path d="${d}" transform="translate(${512 + Math.cos(a) * 214} ${1200 + Math.sin(a) * 186}) rotate(${i * 31}) scale(.74)" fill="${[RED, CYAN, IVORY, RED, CYAN][i]}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`; }).join('')
    + [[150, '9'], [292, '10'], [872, '?!']].map(([x, score], i) => `<ellipse cx="${x}" cy="1330" rx="36" ry="44" fill="${INK}" stroke="${IVORY}" stroke-width="4"/><path d="M${x - 80} 1420q0-58 80-58t80 58z" fill="${INK}" stroke="${IVORY}" stroke-width="4"/>` + group(x + 4, 1218, 1, `<rect x="-8" y="30" width="16" height="80" fill="${INK}"/><rect x="-52" y="-44" width="104" height="84" fill="${IVORY}" stroke="${INK}" stroke-width="7"/><text y="26" text-anchor="middle" font-family="Bangers" font-size="70" fill="${RED}">${score}</text>`, [-9, 5, 9][i])).join('');
  return page(
    panel([[40, 40], [984, 40], [984, 556], [40, 520]], runway, TEAL)
    + panel([[40, 545], [984, 581], [984, 930], [40, 966]], game, '#12798a')
    + panel([[40, 991], [984, 955], [984, 1398], [40, 1398]], talent, DEEP)
    + caption(64, 64, ['Someone walks', 'like they own it.'], { rotate: -1 })
    + sfx(212, 640, 'FREEZE!', 92, -4)
    + caption(64, 1016, ['Someone does', 'whatever this is.'], { rotate: -2 }), 3);
}

function pageFour() {
  const arrive = halftone(0, 40, W, 860, RED, (u, v) => 1.05 - Math.hypot(u - 0.5, (v - 0.45) * 0.95) * 1.25, 16, 9.4)
    + rays(512, 420, 60, 330, 1000, RED, 0.5) + rays(512, 420, 26, 380, 1000, INK, 0.4) + rift(512, 420, 158)
    + hills(690, 90, INK, 1.4) + poly([[0, 690], [W, 690], [W, 960], [0, 960]], INK)
    + poly([[430, 640], [594, 640], [900, 960], [124, 960]], IVORY) + halftone(130, 690, 770, 260, RED, (u, v) => (Math.abs(u - 0.5) < 0.1 + v * 0.36 ? v * 0.95 - 0.1 : 0), 14, 7)
    + [[470, 700, 0.42], [548, 712, 0.46], [392, 764, 0.62], [622, 772, 0.66], [506, 800, 0.72], [286, 872, 0.94], [742, 880, 0.98]].map(([x, y, s], i) => poly([[x - 20 * s, y], [x + 20 * s, y], [x + (x - 512) * 0.4 + 60 * s, y + 190 * s], [x + (x - 512) * 0.4 - 60 * s, y + 190 * s]], DEEP, 'opacity=".55"') + group(x, y, s, figure(POSES[['walk', 'victory', 'walk', 'walk', 'victory', 'walk', 'victory'][i]], { long: i % 3 === 0 }))).join('');
  const fingers = [[[-62, -40, 27], [-92, -128, 23], [-104, -196, 18]], [[-20, -66, 28], [-32, -172, 24], [-36, -254, 19]], [[26, -64, 27], [32, -164, 23], [38, -240, 18]], [[66, -36, 24], [92, -112, 20], [108, -170, 16]], [[-70, 40, 32], [-142, 4, 26], [-190, -56, 20]]];
  const shape = grow => (color) => fingers.map(f => limb(f.map(([x, y, r]) => [x, y, r + grow]), color)).join('') + poly([[-86, -50], [84, -46], [78, 74], [40, 118], [-44, 118], [-88, 56]], color, `stroke="${color}" stroke-width="${22 + grow * 2}" stroke-linejoin="round"`);
  const sleeve = poly([[-74, 118], [70, 118], [120, 420], [-124, 420]], RED, `stroke="${INK}" stroke-width="9"`) + poly([[-88, 104], [84, 104], [90, 152], [-94, 152]], IVORY, `stroke="${INK}" stroke-width="9"`);
  const lines = `<path d="M-62 34Q-20 -8 62 -4M-56 66Q0 28 72 30M-34 104Q-44 40 -66 18" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-106 -134l28-6M-46 -178l28-3M18 -170l28 3M78 -118l25 9" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  const reach = rays(290, 1180, 46, 150, 620, IVORY, 0.4) + halftone(30, 920, 540, 480, DEEP, (u, v) => v * 0.9, 14, 8)
    + group(272, 1268, 0.96, shape(9)(INK) + sleeve + shape(0)('#b56a48') + lines, -7);
  const outline = figure(POSES.victory);
  const you = halftone(500, 910, 520, 500, '#d9cdb0', (u, v) => 0.3 + v * 0.5, 16, 7)
    + `<g transform="translate(774 1360) scale(.94)"><g fill="none" stroke="${INK}" stroke-width="15" stroke-linejoin="round">${outline.replaceAll(/fill="[^"]*"/g, `fill="${INK}"`)}</g>${outline.replaceAll(INK, '#fffaf0')}</g>`
    + `<g font-family="Bangers" text-anchor="middle"><text x="773" y="1250" font-size="54" fill="${RED}">YOU</text></g>`;
  return page(
    panel([[40, 40], [984, 40], [984, 868], [40, 908]], arrive, '#3a0610')
    + panel([[40, 933], [540, 911], [500, 1398], [40, 1398]], reach, RED)
    + panel([[564, 910], [984, 892], [984, 1398], [524, 1398]], you, '#efe5cd')
    + caption(64, 64, ['By morning the', 'whole campus', 'is walking in.'], { rotate: -1 })
    + balloon(410, 990, 118, 48, ['COMING?'], [360, 1062, -50], 44)
    + caption(596, 930, ['Last panel.', "It's yours."], { rotate: 2, fill: RED, color: IVORY }), 4);
}

const only = process.argv[2];
const executablePath = process.env.CHROME_PATH || globSync(`${process.env.HOME}/.cache/ms-playwright/chromium-*/*/chrome`)[0];
const out = new URL('../public/intro/pages/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath });
const tab = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5 });
for (const [i, draw] of [pageOne, pageTwo, pageThree, pageFour].entries()) {
  seed = 7 + i * 1013;
  const svg = draw();
  if (only && Number(only) !== i + 1) continue;
  await tab.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bangers&family=Space+Grotesk:wght@700&display=block"><style>body{margin:0}svg{display:block}</style>${svg}`);
  await tab.evaluate(() => Promise.all(['400 40px Bangers', '700 30px "Space Grotesk"'].map(font => document.fonts.load(font))));
  const { info } = { info: await sharp(await tab.screenshot({ type: 'png' })).webp({ quality: 84 }).toFile(`${out}page${i + 1}.webp`) };
  console.log(`page${i + 1}.webp`, Math.round(info.size / 1024), 'KB');
}
await browser.close();
