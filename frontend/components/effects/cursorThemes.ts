import * as trails from "./cursorTrails";
import type { Trail } from "./cursorTrails";

export type CursorTheme = {
  id: string;
  art: string;
  size: number;
  hotspot: readonly [number, number];
  life: number;
  trail: Trail;
  motion?: "roll" | "spin" | "lean";
};

const INK = "#17120f";

function draw(outline: string, body: string, halo = "#fff8df") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><g stroke-linejoin="round" stroke-linecap="round"><path d="${outline}" fill="${halo}" stroke="${halo}" stroke-width="5.4"/>${body}</g></svg>`;
}
const shape = (d: string, fill: string, width = 2.4, stroke = INK) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (d: string, color = INK, width = 2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const ball = (x: number, y: number, r: number, fill: string, width = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${width ? ` stroke="${INK}" stroke-width="${width}"` : ""}/>`;
const disc = (r: number) => `M${24 - r} 24A${r} ${r} 0 1 0 ${24 + r} 24A${r} ${r} 0 1 0 ${24 - r} 24Z`;

const glove = "M10 7C10 2.6 17.6 2.6 17.6 7V19C20 16.8 24 17.4 25 20C27.8 18.2 31.6 19.6 32 22.6C35.4 21.8 38 24 38 27.4V32C38 36 36.4 38.4 34 40H17C13 36 9 30.4 5.6 26.4C3 22.6 7.4 19.4 10 22.4Z";
const cuff = "M15 39H36L37 45.4H14Z";
const nib = "M4 4L23 9L33 23L23 33L9 23Z";
const pen = "M23 33L33 23L45 35L35 45Z";
const legs = "M19 21L10 16L5 20M18 25L9 24L4 29M19 28L11 32L8 39M21 31L17 38L18 44M29 21L38 16L43 20M30 25L39 24L44 29M29 28L37 32L40 39M27 31L31 38L30 44";
const abdomen = "M24 21C31 21 33 27 32 32C31 38 27 41 24 41C21 41 17 38 16 32C15 27 17 21 24 21Z";
const brim = "M3 30C3 24 13 21 24 21C35 21 45 24 45 30C45 36 35 39 24 39C13 39 3 36 3 30Z";
const dome = "M12 28C11 16 16 9 24 9C32 9 37 16 36 28C30 32 18 32 12 28Z";
const blade = "M4 4L8 4.6L31 27.6L27.6 31L4.6 8Z";
const hilt = "M26 30L30 26L45 41L41 45Z";
const katana = "M2 2C14 6.200 25.600 16.600 32.600 31.200L30.800 32.800C23.600 19.600 13.400 9.200 2 2Z";
const temper = "M2 2C13.400 9.200 23.600 19.600 30.800 32.800L31.500 32.200C29.400 27.600 28.600 27.400 26.900 23.800C25.300 21.800 24.300 21.400 22.300 18C20.300 16.400 19.300 15.800 17.100 12.900C14.500 11.300 12.700 10 10.300 7.700Z";
const grip = "M33.200 34.800L35 33.200C38.800 36.800 42 40.400 45 44.600L43 46.200C40.200 42 37 38.200 33.200 34.800Z";
const plane = "M3 4L45 19L27 26L20 45Z";
const pixel = "M4 3H8V7H12V11H16V15H20V19H24V23H28V27H20V31H24V39H20V43H16V35H12V31H8V35H4Z";
const key = "M4 9L9 4L25 20C31 16 38 17 42 22C46 28 45 36 39 41C33 45 25 44 21 38C18 34 18 28 20.6 24.6L17 21L13 25L9 21L12.4 16.6Z";
const mask = "M3 15C10 11 18 13 24 18C30 13 38 11 45 15C46 25 42 35 34 35C29 35 26 32 24 28C22 32 19 35 14 35C6 35 2 25 3 15Z";
const shackle = "M14 22V15C14 2 34 2 34 15V22H28V15C28 9 20 9 20 15V22Z";
const lock = "M8 21H40V44H8Z";
const envelope = "M4 10H44V38H4Z";
const bubble = "M5 4H43V34H24L12 45L14 34H5Z";

export const CURSORS: Record<string, CursorTheme> = {
  "/": {
    id: "glove", size: 46, hotspot: [14, 4], life: 820, trail: trails.halftone, motion: "lean",
    art: draw(glove + cuff, shape(glove, "#fffdf4") + line("M25 20V25M32 22.6V27M18 19V25M13 29C16 31 18 31 21 30") + shape(cuff, "#f5302a") + line("M18 42H33", "#ffd43b", 2)),
  },
  "/intro": {
    id: "nib", size: 44, hotspot: [4, 4], life: 900, trail: trails.brush, motion: "lean",
    art: draw(nib + pen, shape(nib, "#ffd43b") + shape(pen, "#ff3f78") + line("M4 4L18 18") + ball(19.5, 19.5, 3, INK) + line("M27 37L37 27", "#fff8df", 2.4)),
  },
  "/events": {
    id: "spider", size: 46, hotspot: [24, 18], life: 1100, trail: trails.web, motion: "lean",
    art: draw(abdomen, line(legs, "#fff8df", 5.6) + line(legs, INK, 2.8) + shape(abdomen, "#e0202c") + ball(24, 18, 6.4, "#17120f", 2) + shape("M20 27H28L24 32L28 37H20L24 32Z", INK, 1) + ball(21.6, 16.4, 1.8, "#fff8df") + ball(26.4, 16.4, 1.8, "#fff8df")),
  },
  "/schedule": {
    id: "tyre", size: 42, hotspot: [24, 24], life: 1000, trail: trails.skid, motion: "roll",
    art: draw(disc(20), shape(disc(20), "#25262a") + `<circle cx="24" cy="24" r="17.4" fill="none" stroke="#ffd52a" stroke-width="2" stroke-dasharray="13 14.3"/>` + ball(24, 24, 12.4, "#e32624", 2) + line("M24 24V13M24 24L34.5 20.6M24 24L30.5 32.9M24 24L17.5 32.9M24 24L13.5 20.6", "#ffe9c8", 3.4) + ball(24, 24, 4, "#ffd52a", 2)),
  },
  "/merchandise": {
    id: "straw-hat", size: 46, hotspot: [24, 24], life: 1300, trail: trails.treasure, motion: "lean",
    art: draw(brim + dome, shape(brim, "#f3bf4a") + line("M8 31C14 35 34 35 40 31", "#b97a1c", 2) + shape(dome, "#f8d06a") + shape("M11.8 23C18 27 30 27 36.2 23L36 28.4C30 32 18 32 12 28.4Z", "#d11b22", 2) + line("M18 14C16 16 15.6 18 15.4 20M24 13V20M30 14C32 16 32.4 18 32.6 20", "#b97a1c", 1.8)),
  },
  "/sponsors": {
    id: "saber", size: 46, hotspot: [4, 4], life: 460, trail: trails.saber, motion: "lean",
    art: draw(blade, shape(blade, "#36b6ff", 3, "#1677e8") + line("M6.4 6.4L28 28", "#ffffff", 3) + shape(hilt, "#cbd1d6") + line("M33 35L36 32M36.6 38.6L39.6 35.6", INK, 2.4) + shape("M25 31L31 25L33.4 27.4L27.4 33.4Z", "#ffd43b", 2), "#bfe9ff"),
  },
  "/team": {
    id: "target-hex", size: 44, hotspot: [24, 24], life: 1300, trail: trails.field,
    art: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><g fill="none" stroke-linecap="round"><g stroke="#160a24" stroke-width="6"><path d="M17 11.9H31L38 24L31 36.1H17L10 24Z"/><path d="M24 3V15M24 33V45M3 24H15M33 24H45"/></g><path d="M17 11.9H31L38 24L31 36.1H17L10 24Z" stroke="#9be15d" stroke-width="2.8"/><path d="M24 3V15M24 33V45M3 24H15M33 24H45" stroke="#b79cf0" stroke-width="2.8"/></g><circle cx="24" cy="24" r="2.6" fill="#9be15d"/></svg>`,
  },
  "/gallery": {
    id: "blood-katana", size: 50, hotspot: [2, 2], life: 680, trail: trails.bloodflame, motion: "lean",
    art: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4e9e4"/><stop offset=".3" stop-color="#8d7f88"/><stop offset="1" stop-color="#3a2f39"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff5a3c"/><stop offset=".5" stop-color="#d30f1c"/><stop offset="1" stop-color="#7d0410"/></linearGradient></defs><g stroke-linejoin="round" stroke-linecap="round"><path d="${katana}${grip}" fill="#ffe3c4" stroke="#ffe3c4" stroke-width="3.6"/><path d="${katana}${grip}" fill="#16080c" stroke="#16080c" stroke-width="1.8"/><path d="${katana}" fill="url(#s)"/><path d="${temper}" fill="url(#b)"/><path d="M17 23C16.200 25 15.900 26 16.900 26.700C18.100 26.400 18 25 17 23ZM23.600 30C22.500 32.800 22.300 34.200 23.600 35C25 34.400 24.800 32.600 23.600 30Z" fill="#d30f1c" stroke="#16080c" stroke-width=".7"/><path d="${grip}" fill="#8e0d18"/><path d="M34.600 35.900L36.700 34.800M36.900 38.200L39 37.100M39.200 40.700L41.200 39.500M41.200 43.400L43.200 42.100" stroke="#1d0a0e" stroke-width="1.100"/><ellipse cx="32.900" cy="33" rx="4.100" ry="1.500" transform="rotate(-43 32.900 33)" fill="#d9a441" stroke="#16080c" stroke-width=".9"/><path d="M42.900 46L45 44.400" stroke="#d9a441" stroke-width="1.700"/></g></svg>`,
  },
  "/contact": {
    id: "paper-plane", size: 44, hotspot: [3, 4], life: 900, trail: trails.sunset, motion: "lean",
    art: draw(plane, shape(plane, "#ff5fa2") + shape("M3 4L45 19L27 26Z", "#fff3df") + shape("M3 4L27 26L23 35Z", "#7a2fd0")),
  },
  "/about": {
    id: "vinyl", size: 44, hotspot: [24, 24], life: 1000, trail: trails.equalizer, motion: "spin",
    art: draw(disc(20), shape(disc(20), "#17120f") + `<path d="M24 24L10 9.6A20 20 0 0 1 18 5ZM24 24L38 38.4A20 20 0 0 1 30 43Z" fill="#6b5a4c"/><circle cx="24" cy="24" r="15.4" fill="none" stroke="#4a3d34" stroke-width="1.2"/><circle cx="24" cy="24" r="12" fill="none" stroke="#4a3d34" stroke-width="1.2"/>` + ball(24, 24, 8.4, "#ff6a4d", 1.6) + `<path d="M24 24L24 15.8A8.2 8.2 0 0 1 32.2 24Z" fill="#f4b73f"/>` + ball(24, 24, 2.2, "#fff8df")),
  },
  "/game-world": {
    id: "pixel", size: 44, hotspot: [4, 3], life: 950, trail: trails.pixels,
    art: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" shape-rendering="crispEdges"><path d="${pixel}" fill="#fff8df" stroke="#fff8df" stroke-width="8"/><path d="${pixel}" fill="#142039" stroke="#142039" stroke-width="4"/><path d="${pixel}" fill="#ffd43b"/><path d="M4 7H8V31H4ZM12 27H16V31H20V39H16V35H12Z" fill="#e0112b"/></svg>`,
  },
  "/login": {
    id: "key", size: 46, hotspot: [5, 5], life: 900, trail: trails.sparkles, motion: "lean",
    art: draw(key, shape(key, "#ffd43b") + ball(32, 31, 5, "#e0112b", 2.4) + line("M10 9L22 21", "#fff6c8", 2)),
  },
  "/account": {
    id: "mask", size: 46, hotspot: [24, 20], life: 1100, trail: trails.confetti, motion: "lean",
    art: draw(mask, shape(mask, "#1f5fd6") + shape("M9 20C13 18 18 20 20 25C16 28 10 27 9 20Z", "#fffdf4", 2) + shape("M39 20C35 18 30 20 28 25C32 28 38 27 39 20Z", "#fffdf4", 2) + line("M8 15.6C12 14.4 16 15 19 17", "#8fc0ff", 2)),
  },
  "/reset-password": {
    id: "padlock", size: 42, hotspot: [24, 24], life: 1100, trail: trails.chain, motion: "lean",
    art: draw(shackle + lock, shape(shackle, "#cbd1d6") + shape(lock, "#ffd43b") + shape("M24 27A4 4 0 0 1 26.4 34.2L27.6 39.6H20.4L21.6 34.2A4 4 0 0 1 24 27Z", INK, 1) + line("M12 25V40", "#fff6c8", 2)),
  },
  "/verify-email": {
    id: "envelope", size: 46, hotspot: [24, 24], life: 950, trail: trails.airmail, motion: "lean",
    art: draw(envelope + "M36 44A8 8 0 1 0 36 28A8 8 0 1 0 36 44Z", shape(envelope, "#fffdf4") + line("M5 11L24 27L43 11") + line("M5 37L17 24M43 37L31 24", INK, 1.6) + ball(36, 36, 8, "#19a463", 2.4) + line("M32 36L35 39L40.4 33", "#ffffff", 2.8)),
  },
};

const LOST: CursorTheme = {
  id: "lost", size: 44, hotspot: [24, 20], life: 800, trail: trails.glitch, motion: "lean",
  art: draw(bubble, shape(bubble, "#ffd43b") + line("M18.6 14.6C18.6 7.6 29.6 7.8 29.4 14.4C29.2 18.4 24 18 24 22.6", INK, 4) + ball(24, 28.4, 2.5, INK)),
};

export const imageOf = (theme: CursorTheme) => `url("data:image/svg+xml,${encodeURIComponent(theme.art)}")`;

export function cursorFor(pathname: string): CursorTheme | null {
  if (pathname.startsWith("/admin") || pathname === "/doomsday" || pathname === "/doom") return null;
  return Object.hasOwn(CURSORS, pathname) ? CURSORS[pathname] : LOST;
}
