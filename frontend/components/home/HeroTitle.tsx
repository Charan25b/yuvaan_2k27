import type { CSSProperties } from "react";
import styles from "./HeroSection.module.css";

const INK = "#090909";
const NAVY = "#142039";
const CLOUD = "M94 185C68 113 164 71 249 104C270 38 383 19 440 67C488 9 603 13 640 74C712 30 808 60 815 123C902 92 974 162 931 220C1008 253 983 354 907 364C945 443 836 486 765 450C741 517 635 534 583 490C537 552 410 540 374 480C298 534 200 493 196 433C110 465 34 400 76 342C0 315 8 208 94 185Z";

const ADVANCE: Record<string, number> = {
  A: .43, B: .43, C: .41, D: .44, E: .34, F: .34, G: .5, H: .44, I: .2, J: .28, K: .46, L: .3, M: .62,
  N: .45, O: .49, P: .38, Q: .53, R: .44, S: .43, T: .36, U: .42, V: .38, W: .6, X: .41, Y: .38, Z: .43, " ": .2,
};

function burst() {
  const tips = 30;
  const reach = [1, .93, 1.03, .9, .98, .94];
  return `M${Array.from({ length: tips * 2 }, (_, i) => {
    const angle = (i + .4) / tips * Math.PI;
    const size = i % 2 ? .87 : reach[(i / 2) % reach.length];
    return `${(500 + Math.cos(angle) * 545 * size).toFixed(1)} ${(278 + Math.sin(angle) * 288 * size).toFixed(1)}`;
  }).join("L")}Z`;
}

function shading() {
  let dots = "";
  for (let row = 0; row < 48; row++) {
    for (let column = 0; column < 72; column++) {
      const x = column * 14 + (row % 2) * 7;
      const y = row * 12;
      const depth = Math.hypot((x - 420) / 520, (y - 215) / 290);
      const r = Math.min(6.4, (depth - .66) * 13) * (x - 420 + (y - 215) * 1.7 > 0 ? 1 : 0);
      if (r > .8) dots += `M${(x - r).toFixed(1)} ${y}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(r * 2).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-r * 2).toFixed(1)} 0`;
    }
  }
  return dots;
}

const BURST = burst();
const SHADING = shading();

type LetteringProps = {
  text: string;
  x: number;
  y: number;
  width: number;
  size: number;
  grow?: number;
  gap: number;
  outline: number;
  depth: number;
  fill: string;
  dots?: string;
  delay: number;
};

function Lettering({ text, x, y, width, size, grow = 0, gap, outline, depth, fill, dots, delay }: LetteringProps) {
  const characters = Array.from(text);
  const sizes = characters.map((_, i) => {
    const edge = characters.length > 1 ? Math.abs(i / (characters.length - 1) * 2 - 1) : 0;
    return size * (1 + grow * edge ** 1.4);
  });
  const natural = characters.map((character, i) => (ADVANCE[character.toUpperCase()] ?? .47) * sizes[i]);
  const stretch = (width - gap * (characters.length - 1)) / (natural.reduce((sum, value) => sum + value, 0) || 1);
  const starts = natural.map((_, i) => x - width / 2 + natural.slice(0, i).reduce((sum, value) => sum + value * stretch + gap, 0));

  return characters.map((character, i) => {
    if (character === " ") return null;
    const place = {
      x: starts[i].toFixed(1),
      y: (y + sizes[i] * .375).toFixed(1),
      fontSize: sizes[i].toFixed(1),
      textLength: (natural[i] * stretch).toFixed(1),
      lengthAdjust: "spacingAndGlyphs" as const,
    };
    return (
      <g key={i} className={styles.letter} style={{ "--delay": `${delay + i * 45}ms` } as CSSProperties}>
        {[1, .66, .33].map((step) => (
          <text key={step} {...place} fill={NAVY} stroke={NAVY} strokeWidth={outline}
            transform={`translate(${(depth * step).toFixed(1)} ${(depth * step * 1.15).toFixed(1)})`}>{character}</text>
        ))}
        <text {...place} fill={fill} stroke={NAVY} strokeWidth={outline} paintOrder="stroke">{character}</text>
        {dots && <text {...place} fill={dots}>{character}</text>}
      </g>
    );
  });
}

export function HeroTitle({ line1 = "", line2 = "", name = "", line3 = "" }: { line1?: string; line2?: string; name?: string; line3?: string }) {
  return (
    <svg viewBox="0 0 1000 560" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="hero-cloud"><path d={CLOUD} /></clipPath>
        <linearGradient id="hero-gold" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="180" y2="380">
          <stop offset="0" stopColor="#ffe766" />
          <stop offset=".5" stopColor="#ffd43b" />
          <stop offset="1" stopColor="#ffb51f" />
        </linearGradient>
        <pattern id="hero-gold-dots" width="10" height="560" patternUnits="userSpaceOnUse">
          {Array.from({ length: 24 }, (_, row) => (
            <circle key={row} cx={row % 2 ? 7.5 : 2.5} cy={272 + row * 5} r={Math.min(2.7, .4 + row * .13).toFixed(2)} fill="#f0801c" />
          ))}
        </pattern>
        <pattern id="hero-burst-dots" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="5.5" cy="5.5" r="2.6" fill="#f08a1c" />
        </pattern>
      </defs>
      <g transform="translate(500 280) rotate(-4) scale(.93) translate(-500 -280)">
        <g className={styles.rays} strokeLinejoin="round">
          <path d={BURST} fill={INK} stroke={INK} strokeWidth="11" transform="translate(9 12)" />
          <path d={BURST} fill="#ffd43b" />
          <path d={BURST} fill="url(#hero-burst-dots)" stroke={INK} strokeWidth="9" />
        </g>
        <path d={CLOUD} fill={INK} stroke={INK} strokeWidth="17" strokeLinejoin="round" transform="translate(7 10)" />
        <path d={CLOUD} fill="#f3322b" />
        <g clipPath="url(#hero-cloud)">
          <path d={SHADING} fill="#b81420" />
          <path d={CLOUD} fill="none" stroke="#fff1dc" strokeWidth="7" strokeLinecap="round" pathLength="1000"
            strokeDasharray="28 9 3 28 42 9 3 34 40 1000" strokeDashoffset="-24" transform="translate(500 280) scale(.945 .925) translate(-500 -280)" />
        </g>
        <path d={CLOUD} fill="none" stroke={INK} strokeWidth="15" strokeLinejoin="round" />
        <Lettering text={[line1, line2].filter(Boolean).join(" ")} x={500} y={129} width={384} size={106} gap={4} outline={11} depth={7} fill="#fff6e3" delay={190} />
        <Lettering text={name} x={488} y={279} width={772} size={218} grow={.24} gap={7} outline={15} depth={13} fill="url(#hero-gold)" dots="url(#hero-gold-dots)" delay={400} />
        <Lettering text={line3} x={478} y={426} width={292} size={118} gap={4} outline={11} depth={7} fill="#fff6e3" delay={760} />
        <g transform="rotate(7 660 425)">
          <Lettering text="!" x={662} y={419} width={42} size={150} gap={0} outline={12} depth={8} fill="#ffd43b" delay={1000} />
        </g>
      </g>
    </svg>
  );
}
