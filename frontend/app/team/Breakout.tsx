import type { CSSProperties } from "react";

const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};
const n = (value: number) => Math.round(value * 10) / 10;
const CX = 500;
const CY = 505;

const TEAR = Array.from({ length: 41 }, (_, i) => {
  const angle = ((i + (noise(i + 90) - .5) * .8) / 41) * Math.PI * 2;
  const spike = .8 + noise(i * 3 + 2) ** 1.4 * .42;
  return [CX + Math.cos(angle) * 326 * spike, CY + Math.sin(angle) * 272 * spike];
});
const path = (points: number[][]) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
const tear = path(TEAR);
const inner = path(TEAR.map(([x, y], i) => [CX + (x - CX) * (.9 + noise(i + 7) * .05), CY + (y - CY) * (.88 + noise(i + 9) * .06)]));
const RIM = TEAR.slice(0, 21);
const lip = path([...RIM, [100, 1000], [900, 1000]]);

const cracks = TEAR.filter((_, i) => i % 2 === 0).map(([x, y], i) => {
  const angle = Math.atan2(y - CY, x - CX);
  let line = `M${n(x)} ${n(y)}`;
  let [px, py] = [x, y];
  const steps = 2 + Math.floor(noise(i + 20) * 3);
  for (let k = 0; k < steps; k++) {
    const turn = angle + (noise(i * 7 + k) - .5) * 1.5;
    const length = 26 + noise(i * 3 + k) * 34;
    px += Math.cos(turn) * length;
    py += Math.sin(turn) * length;
    if (Math.hypot(px - 500, py - 500) > 484) break;
    line += `L${n(px)} ${n(py)}`;
  }
  return line;
}).join("");

const shards = Array.from({ length: 17 }, (_, i) => {
  const angle = -Math.PI * 1.08 + (i / 16) * Math.PI * 1.16;
  const far = 400 + noise(i + 31) * 175;
  const size = 14 + noise(i + 61) ** 2 * 50;
  const [x, y] = [CX + Math.cos(angle) * far, CY + Math.sin(angle) * far * .92];
  const points = Array.from({ length: 4 }, (_, k) => {
    const turn = (k / 4) * Math.PI * 2 + noise(i * 5 + k) * 1.1;
    const reach = size * (.5 + noise(i * 9 + k) * .8);
    return [x + Math.cos(turn) * reach, y + Math.sin(turn) * reach];
  });
  return { d: path(points), x: n((CX - x) * .75), y: n((CY - y) * .75), turn: n((noise(i + 3) - .5) * 260), i };
});

const drips = RIM.slice(3, 18).filter((_, i) => noise(i + 44) > .3).map(([x, y], i) => {
  const wide = 3 + noise(i + 70) * 8;
  const long = 40 + noise(i + 2) ** 2 * 230;
  const bend = (noise(i + 8) - .5) * 14;
  return { i, d: `M${n(x - wide * 2.4)} ${n(y - 3)}Q${n(x - wide * .6)} ${n(y + 12)} ${n(x - wide / 2 + bend / 2)} ${n(y + long * .5)}L${n(x - wide * .7 + bend)} ${n(y + long)}a${n(wide * .8)} ${n(wide * .8)} 0 0 0 ${n(wide * 1.6)} 0L${n(x + wide / 2 + bend / 2)} ${n(y + long * .5)}Q${n(x + wide * .6)} ${n(y + 12)} ${n(x + wide * 2.4)} ${n(y - 3)}Z` };
});

const vars = (values: Record<string, string | number>) => values as CSSProperties;

export function Breakout({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 1000 1000" role="img" aria-label="Evangelion Unit-01 tearing its way out of a black and white sphere">
      <defs>
        <radialGradient id="bk-core" gradientUnits="userSpaceOnUse" cx="500" cy="470" r="330"><stop stopColor="#ff5a3c" /><stop offset=".35" stopColor="#d4141f" /><stop offset="1" stopColor="#3d0410" /></radialGradient>
        <radialGradient id="bk-eye"><stop stopColor="#fff" /><stop offset=".22" stopColor="#d9ffc2" /><stop offset=".5" stopColor="#9be15d" stopOpacity=".55" /><stop offset="1" stopColor="#9be15d" stopOpacity="0" /></radialGradient>
        <linearGradient id="bk-shard" x2="1" y2="1"><stop stopColor="#fffaff" /><stop offset=".62" stopColor="#b9adc6" /><stop offset=".66" stopColor="#5d1020" /><stop offset="1" stopColor="#1a0710" /></linearGradient>
        <clipPath id="bk-arm"><path d="M621.7 544.4H1100V1120H621.7Z" /></clipPath>
        <clipPath id="bk-lip"><path d={lip} /></clipPath>
        <clipPath id="bk-ball"><circle cx="500" cy="500" r="492" /></clipPath>
      </defs>
      <image data-part="ball" href="/team/sphere.webp" width="1000" height="1000" />
      <g data-part="tear">
        <path d={cracks} fill="none" stroke="#0a0409" strokeWidth="6" strokeLinejoin="round" />
        <path d={cracks} fill="none" stroke="#b51320" strokeWidth="1.6" strokeLinejoin="round" />
        <path d={tear} fill="#0a0409" />
        <path d={inner} fill="url(#bk-core)" />
      </g>
      <g data-part="unit">
        <image href="/team/statue-shadow.webp" x="4.2" y="-566.6" width="973.4" height="1630.6" />
        <ellipse data-part="eye" cx="528.1" cy="489.9" rx="52" ry="17" transform="rotate(45 528.1 489.9)" fill="url(#bk-eye)" />
        <path data-part="eye" d="M514.5 476.2L531.8 486.8L541.7 502.3L526.2 494.2Z" fill="#fff" />
      </g>
      <g data-part="lip">
        <g clipPath="url(#bk-lip)"><g clipPath="url(#bk-ball)">
          <image href="/team/sphere.webp" width="1000" height="1000" />
          <path d={cracks} fill="none" stroke="#0a0409" strokeWidth="6" strokeLinejoin="round" />
          <path d={tear} fill="none" stroke="#0a0409" strokeWidth="13" />
          <path d={tear} fill="none" stroke="#8f0d1a" strokeWidth="5" />
          {drips.map(({ d, i }) => <path key={i} data-part="drip" d={d} fill={i % 3 ? "#8f0d1a" : "#b51320"} style={vars({ "--i": i })} />)}
        </g></g>
      </g>
      <g data-part="unit">
        <image href="/team/statue-shadow.webp" x="4.2" y="-566.6" width="973.4" height="1630.6" clipPath="url(#bk-arm)" />
      </g>
      {shards.map(({ d, x, y, turn, i }) => <path key={i} data-part="shard" d={d} fill={i % 5 === 2 ? "#1a0f22" : "url(#bk-shard)"} stroke="#0a0409" strokeWidth="2" style={vars({ "--dx": `${x}px`, "--dy": `${y}px`, "--turn": `${turn}deg`, "--i": i })} />)}
    </svg>
  );
}
