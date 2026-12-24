import type { ReactNode } from "react";
import type { BoardTheme } from "./boardThemes";

const f = (value: number) => Math.round(value * 10) / 10;
const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};
const ring = (sides: number, x: number, y: number, r: number, turn = 0) =>
  Array.from({ length: sides }, (_, i) => {
    const angle = (i / sides) * Math.PI * 2 + turn;
    return `${f(x + Math.cos(angle) * r)},${f(y + Math.sin(angle) * r)}`;
  }).join(" ");

function Command() {
  return (
    <>
      <defs>
        <radialGradient id="cm-core"><stop stopColor="#b7f07c" /><stop offset=".14" stopColor="#7a4fd0" /><stop offset=".6" stopColor="#3b1c6b" /><stop offset="1" stopColor="#12081d" /></radialGradient>
        <pattern id="cm-hex" width="90" height="51.96" patternUnits="userSpaceOnUse"><path d="M0 25.98H15L30 0H60L75 25.98H90M15 25.98L30 51.96H60L75 25.98" fill="none" stroke="#7a4fd0" strokeWidth="1.5" /></pattern>
      </defs>
      <rect width="1600" height="1000" fill="#12081d" />
      <circle cx="800" cy="470" r="760" fill="url(#cm-core)" opacity=".72" />
      <rect width="1600" height="1000" fill="url(#cm-hex)" opacity=".3" />
      {[54, 104, 168, 248, 344, 460, 600, 770].map((r, i) => <polygon key={r} points={ring(8, 800, 470, r, Math.PI / 8)} fill="none" stroke={i % 2 ? "#9be15d" : "#7a4fd0"} strokeWidth={f(15 - i * 1.3)} opacity={f(1 - i * .1)} />)}
    </>
  );
}

function Wired() {
  const poles = [[-70, 1], [1010, .7], [1390, 1.16]];
  const wires = [0, 1, 2, 3, 4, 5].map((n) => {
    const at = (i: number, side: number) => [poles[i][0] + side * 150 * poles[i][1], 190 + (n % 3) * 62 * poles[i][1] - (poles[i][1] - 1) * 200];
    const side = n < 3 ? -1 : 1;
    const [a, b, c] = [at(0, side), at(1, side), at(2, side)];
    return `M-60 ${f(a[1] - 60)}Q${f(a[0] / 2)} ${f(a[1] + 50)} ${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 + 110)} ${f(b[0])} ${f(b[1])}Q${f((b[0] + c[0]) / 2)} ${f((b[1] + c[1]) / 2 + 90)} ${f(c[0])} ${f(c[1])}Q1540 ${f(c[1] + 30)} 1680 ${f(c[1] - 90)}`;
  });
  return (
    <>
      <defs>
        <linearGradient id="wr-sky" x2="0" y2="1"><stop stopColor="#a9a5b4" /><stop offset=".55" stopColor="#e9e2d6" /><stop offset="1" stopColor="#f7f0df" /></linearGradient>
        <clipPath id="wr-street"><path d="M0 700L130 640V560H330V660L470 610V520H640V690L800 640H980V560H1130V670L1270 600V500H1460V640L1600 590V1000H0Z" /></clipPath>
      </defs>
      <rect width="1600" height="1000" fill="url(#wr-sky)" />
      <circle cx="1090" cy="330" r="150" fill="#fffaf0" />
      <g clipPath="url(#wr-street)">
        <rect width="1600" height="1000" fill="#1c1526" />
        {Array.from({ length: 150 }, (_, i) => <ellipse key={i} cx={f(noise(i) * 1600)} cy={f(520 + noise(i + 300) * 480)} rx={f(8 + noise(i + 600) ** 2 * 58)} ry={f(6 + noise(i + 900) ** 2 * 36)} fill={i % 4 ? "#5d1430" : "#93203c"} opacity={f(.35 + noise(i + 40) * .5)} />)}
      </g>
      <g stroke="#17111f" fill="none" strokeLinecap="round">
        {wires.map((wire, i) => <path key={i} d={wire} strokeWidth={i % 3 === 1 ? 5 : 3} />)}
        {poles.map(([x, k]) => (
          <g key={x} transform={`translate(${x} ${f(190 - (k - 1) * 200)}) scale(${k})`}>
            <path d="M0 -110V900" strokeWidth="20" />
            {[0, 62, 124].map((y) => <path key={y} d={`M-166 ${y + 14}H166M-150 ${y}V${y + 14}M-90 ${y}V${y + 14}M90 ${y}V${y + 14}M150 ${y}V${y + 14}`} strokeWidth="9" />)}
            <path d="M34 170H86V262H34ZM-12 184H40M-12 246H40" fill="#17111f" strokeWidth="8" />
          </g>
        ))}
      </g>
    </>
  );
}

function Brocade() {
  return (
    <>
      <defs>
        <pattern id="br-plum" width="80" height="120" patternUnits="userSpaceOnUse"><rect width="80" height="120" fill="#2a0f3d" /><path d="M40 6C62 26 62 44 40 58C18 44 18 26 40 6ZM40 20C50 30 50 40 40 48C30 40 30 30 40 20ZM0 66C22 86 22 104 0 118M80 66C58 86 58 104 80 118M40 58V74M28 80C34 74 46 74 52 80" fill="none" stroke="#8a4fb8" strokeWidth="2.4" /></pattern>
        <pattern id="br-gold" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#e0a92e" /><path d="M28 2L54 28L28 54L2 28ZM28 14L42 28L28 42L14 28Z" fill="none" stroke="#8a4a12" strokeWidth="2.6" /><circle cx="28" cy="28" r="5" fill="#a8201f" /><circle r="6" fill="#fbe39a" /><circle cx="56" r="6" fill="#fbe39a" /><circle cy="56" r="6" fill="#fbe39a" /><circle cx="56" cy="56" r="6" fill="#fbe39a" /></pattern>
        <pattern id="br-red" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#a3172a" /><path d="M32 32C22 22 24 12 32 6C40 12 42 22 32 32C42 22 52 24 58 32C52 40 42 42 32 32C42 42 40 52 32 58C24 52 22 42 32 32C22 42 12 40 6 32C12 24 22 22 32 32" fill="#c42a34" stroke="#f0a33a" strokeWidth="2.6" /><path d="M0 0L10 10M64 0L54 10M0 64L10 54M64 64L54 54" stroke="#ff6f4a" strokeWidth="4" /></pattern>
        <pattern id="br-sea" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#0f4a63" /><g fill="none" stroke="#5fc4c0" strokeWidth="2.4"><circle cx="30" cy="30" r="27" /><circle cx="30" cy="30" r="17" /><circle cx="30" cy="30" r="7" /><circle cy="15" r="7" /><circle cx="60" cy="15" r="7" /></g></pattern>
      </defs>
      <rect width="1600" height="1000" fill="url(#br-plum)" />
      <circle cx="1040" cy="360" r="300" fill="url(#br-gold)" />
      <path d="M0 760C260 600 460 660 700 760S1240 880 1600 640V1000H0Z" fill="url(#br-sea)" />
      <path d="M0 900C300 760 620 900 900 900S1400 800 1600 860V1000H0Z" fill="url(#br-red)" />
      <path d="M0 0H560C520 210 330 330 190 380C250 560 130 760 0 830Z" fill="url(#br-red)" />
      <path d="M1600 0H1320C1330 170 1420 290 1500 330C1450 480 1520 620 1600 680Z" fill="url(#br-red)" />
      <path d="M560 0C520 210 330 330 190 380M1320 0C1330 170 1420 290 1500 330" fill="none" stroke="#f3c54f" strokeWidth="14" />
      <path d="M190 380m-46-14h92v26h-92ZM156 392v92M176 392v104M196 392v104M216 392v92M1500 330m-40-14h80v24h-80ZM1472 340v80M1492 340v92M1512 340v92" fill="#f3c54f" stroke="#f3c54f" strokeWidth="9" />
    </>
  );
}

function Screens() {
  const swirl = (x: number, y: number, r: number, color: string, key: string) => (
    <g key={key}>{[1, .82, .64, .46, .28].map((k, i) => <circle key={k} cx={x} cy={y} r={f(r * k)} fill={i % 2 ? "#f4e6c4" : color} stroke="#24324a" strokeWidth="4" />)}</g>
  );
  return (
    <>
      <defs>
        <pattern id="sc-star" width="80" height="138.6" patternUnits="userSpaceOnUse"><rect width="80" height="138.600" fill="#efdcb2" /><path d="M40 0V138.600M0 23L80 69.300M80 23L0 69.300M0 69.300L80 115.600M80 69.300L0 115.600M0 0V138.600M80 0V138.600" stroke="#d3ab74" strokeWidth="2" /></pattern>
        <pattern id="sc-check" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#f4e6c4" /><path d="M0 0H30V60H60V30H0Z" fill="#6c3f8f" /></pattern>
      </defs>
      <rect width="1600" height="1000" fill="url(#sc-star)" />
      <circle cx="430" cy="330" r="220" fill="#df452c" stroke="#24324a" strokeWidth="5" />
      <path d="M-20 250H360a45 45 0 0 1 0 90H220a40 40 0 0 0 0 80H640a45 45 0 0 1 0 90H-20ZM1620 90H1130a42 42 0 0 0 0 84H1290a38 38 0 0 1 0 76H980a42 42 0 0 0 0 84H1620Z" fill="#e9b13b" stroke="#24324a" strokeWidth="5" />
      {[...Array(9)].map((_, i) => swirl(i * 200, 830, 150, i % 3 === 1 ? "#d9698a" : "#218a8d", `a${i}`))}
      {[...Array(10)].map((_, i) => swirl(i * 200 - 100, 940, 150, i % 3 === 2 ? "#df452c" : "#17607a", `b${i}`))}
      <path d="M1390 0H1600V1000H1390Z" fill="url(#sc-check)" stroke="#24324a" strokeWidth="5" />
      <path d="M0 0H1600V34H0Z" fill="#24324a" />
    </>
  );
}

function Rumour() {
  const cloud = (x: number, y: number, k: number) => <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M0 0C-70 0-76-84-8-88C-6-168 96-190 130-128C168-196 290-172 282-92C356-100 372 0 298 0Z" fill="#fffdf2" />;
  const towers = Array.from({ length: 24 }, (_, i) => [i * 70 - 20, 90 + noise(i + 5) * 250, 66 + noise(i + 60) * 30]);
  return (
    <>
      <defs>
        <linearGradient id="ru-sky" x2="0" y2="1"><stop stopColor="#1f8fd8" /><stop offset=".6" stopColor="#8fd4ef" /><stop offset="1" stopColor="#fff2b0" /></linearGradient>
        <pattern id="ru-panes" width="22" height="26" patternUnits="userSpaceOnUse"><rect x="6" y="7" width="10" height="11" fill="#fff6cf" opacity=".75" /></pattern>
      </defs>
      <rect width="1600" height="1000" fill="url(#ru-sky)" />
      <circle cx="1180" cy="260" r="130" fill="#ffd21f" />
      {[180, 240, 310].map((r) => <circle key={r} cx="1180" cy="260" r={r} fill="none" stroke="#fff6b8" strokeWidth="7" opacity=".6" />)}
      {cloud(120, 380, 1.3)}{cloud(760, 250, .8)}{cloud(1180, 520, 1.4)}{cloud(560, 620, 1.1)}
      {towers.map(([x, h, w], i) => <g key={i}><rect x={f(x)} y={f(1000 - h - 60)} width={f(w)} height={f(h + 60)} fill={i % 3 ? "#e8604a" : "#c93d3a"} /><rect x={f(x)} y={f(1000 - h - 50)} width={f(w)} height={f(h + 50)} fill="url(#ru-panes)" /></g>)}
    </>
  );
}

function Mats() {
  const colors = ["#8fb339", "#e8a317", "#d9306b", "#1d9a94", "#ef6a2f"];
  const room = (x: number, y: number, n: number) => (
    <g key={n} transform={`translate(${x} ${y})`} stroke="#211a2b" strokeWidth="7">
      <path d="M0 0H200V100H0Z" fill={colors[n % 5]} /><path d="M200 0H300V200H200Z" fill={colors[(n + 1) % 5]} />
      <path d="M100 200H300V300H100Z" fill={colors[(n + 2) % 5]} /><path d="M0 100H100V300H0Z" fill={colors[(n + 3) % 5]} />
      <path d="M100 100H200V200H100Z" fill="#fbf1d3" />
      <g strokeWidth="2" opacity=".35"><path d="M0 20H200M0 40H200M0 60H200M0 80H200M220 0V200M240 0V200M260 0V200M280 0V200M100 220H300M100 240H300M100 260H300M100 280H300M20 100V300M40 100V300M60 100V300M80 100V300" /></g>
      <circle cx="150" cy="150" r="32" fill="#fff" strokeWidth="6" /><path d={`M150 150L${f(150 + Math.cos(n * 1.7) * 23)} ${f(150 + Math.sin(n * 1.7) * 23)}M150 150L${f(150 + Math.cos(n) * 15)} ${f(150 + Math.sin(n) * 15)}`} strokeWidth="6" />
    </g>
  );
  return <><rect width="1600" height="1000" fill="#211a2b" />{Array.from({ length: 24 }, (_, i) => room((i % 6) * 316 - 130, Math.floor(i / 6) * 316 - 120, i))}</>;
}

function Rally() {
  const lines = (x: number, y: number, from: number, to: number, count: number) => Array.from({ length: count }, (_, i) => {
    const angle = from + ((to - from) * (i + noise(i) * .7)) / count;
    const near = 170 + noise(i + 80) * 130;
    return `M${f(x + Math.cos(angle) * near)} ${f(y + Math.sin(angle) * near)}L${f(x + Math.cos(angle - .006) * 1700)} ${f(y + Math.sin(angle - .006) * 1700)}L${f(x + Math.cos(angle + .008) * 1700)} ${f(y + Math.sin(angle + .008) * 1700)}Z`;
  }).join("");
  return (
    <>
      <defs><clipPath id="ra-a"><path d="M0 0H980L720 560H0Z" /></clipPath><clipPath id="ra-b"><path d="M1010 0H1600V480L770 556Z" /></clipPath></defs>
      <rect width="1600" height="1000" fill="#fffdf6" />
      <g clipPath="url(#ra-a)"><rect width="1600" height="1000" fill="#f7d84a" /><path d={lines(560, 330, 0, Math.PI * 2, 60)} fill="#17151a" /></g>
      <g clipPath="url(#ra-b)"><rect width="1600" height="1000" fill="#e63d2e" /><path d={lines(1290, 250, 0, Math.PI * 2, 46)} fill="#fffdf6" /></g>
      <path d="M0 590L1600 508V1000H0Z" fill="#0f7f86" />
      <path d="M0 640L1600 556M620 1000L890 555" stroke="#fffdf6" strokeWidth="16" />
      <path d="M0 575L1600 494M994 0L734 552" stroke="#17151a" strokeWidth="16" />
      <path d="M150 850Q470 130 800 760Q1010 250 1270 262" fill="none" stroke="#17151a" strokeWidth="6" strokeDasharray="26 22" />
      <circle cx="1290" cy="250" r="92" fill="#ff8a1f" stroke="#17151a" strokeWidth="13" />
      <path d="M1238 222A64 64 0 0 1 1284 186" fill="none" stroke="#fffdf6" strokeWidth="13" strokeLinecap="round" />
    </>
  );
}

const ART: Record<BoardTheme, () => ReactNode> = { command: Command, wired: Wired, brocade: Brocade, screens: Screens, rumour: Rumour, mats: Mats, rally: Rally };

export function BoardArt({ theme, className }: { theme: BoardTheme; className?: string }) {
  const Art = ART[theme];
  return <svg className={className} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><Art /></svg>;
}
