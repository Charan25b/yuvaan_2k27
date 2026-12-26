import type { CSSProperties } from "react";
import styles from "./HeroSection.module.css";

const INK = "#090909";
const NAVY = "#142039";
const CLOUD = "M95 219A91 91 0 0 1 239 124A115 115 0 0 1 430 77A122 122 0 0 1 626 68A109 109 0 0 1 808 106A83 83 0 0 1 932 203A74 74 0 0 1 918 348A91 91 0 0 1 774 444A116 116 0 0 1 590 489A130 130 0 0 1 394 502A111 111 0 0 1 214 462A83 83 0 0 1 79 376A80 80 0 0 1 95 219Z";
const SHINE = "M113 162Q132 132 172 125M187 123L198 123M257 113Q280 72 340 64M356 63L370 64M443 67Q474 38 535 38";

const ADVANCE: Record<string, number> = {
  A: .43, B: .43, C: .41, D: .44, E: .34, F: .34, G: .5, H: .44, I: .2, J: .28, K: .46, L: .3, M: .62,
  N: .45, O: .49, P: .38, Q: .53, R: .44, S: .43, T: .36, U: .42, V: .38, W: .6, X: .41, Y: .38, Z: .43, " ": .2,
};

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
      </defs>
      <path d={CLOUD} fill="#f3262a" stroke={INK} strokeWidth="19" strokeLinejoin="round" />
      <path d={SHINE} fill="none" stroke="#fff6e3" strokeWidth="6" strokeLinecap="round" />
      <g transform="rotate(-5 500 280)">
        <Lettering text={[line1, line2].filter(Boolean).join(" ")} x={512} y={137} width={398} size={112} gap={4} outline={12} depth={9} fill="#fff6e3" delay={190} />
        <Lettering text={name} x={504} y={279} width={778} size={226} grow={.24} gap={7} outline={15} depth={18} fill="url(#hero-gold)" dots="url(#hero-gold-dots)" delay={400} />
        <Lettering text={line3} x={478} y={427} width={296} size={122} gap={4} outline={12} depth={9} fill="#fff6e3" delay={760} />
        <g transform="rotate(12 668 414)">
          <Lettering text="!" x={668} y={410} width={44} size={158} gap={0} outline={13} depth={10} fill="#ffd43b" delay={1000} />
        </g>
      </g>
    </svg>
  );
}
