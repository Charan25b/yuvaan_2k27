import { Kit } from "./kit";

const GLASS = "#2f7fc4";
const GLASS_DEEP = "#1f5f9d";
const PANEL = "#f3f0e6";
const STONE = "#d9d6cc";
const SAGE = "#c9d3ca";
const TRIM = "#5d5a62";
const ROOF = "#6f7f7c";
const WHITE = "#fffdf6";
const TERRACE = "#b9b7ad";

export function academicBlock() {
  const kit = new Kit();
  const floor = 2.3;
  const wall = 5 * floor;
  const front = 12;

  kit.block(0, 0, 0, 45, .5, 25, STONE);
  kit.block(0, .5, front - 5, 28, wall, 8, SAGE, { ink: true });
  kit.block(0, .5, -8.5, 40, wall - 1.2, 7, SAGE, { ink: true });
  for (const side of [-1, 1]) {
    kit.block(side * 18, .5, 0, 8, wall - .8, 24, PANEL, { ink: true });
    kit.block(side * 16.3, .5, front - 3.6, 5.2, wall + 1.5, 8, PANEL, { ink: true });
    kit.block(side * 16.3, wall + 2, front - 3.6, 7, .55, 9.8, WHITE, { ink: true });
    kit.block(side * 16.3, wall + 2.55, front - 3.6, 6.2, .8, 9, ROOF, { top: [2.4, 4] });
    kit.block(side * 18, wall - .3, -4, 8.4, .4, 16.4, WHITE);
    kit.block(side * 18, wall + .1, -4, 7.4, .05, 15.4, TERRACE);
    for (let i = 0; i < 4; i++) kit.block(side * (17 + (i % 2) * 2), wall + .1, -9 + i * 3, 1.2, .8, 1.2, "#b9bcbc");
  }
  kit.block(0, wall + .5, front - 4.8, 29.4, .6, 9.4, WHITE, { ink: true });
  kit.block(0, wall + 1.1, front - 4.8, 28.4, .05, 8.4, TERRACE);
  kit.block(0, wall - .7, -8.5, 40.4, .4, 7.4, WHITE);
  kit.block(0, wall - .3, -8.5, 26, .06, 6.4, TERRACE);
  for (let i = 0; i < 6; i++) kit.block(-10 + i * 4, wall - .24, -8.5, 3, .5, 4, "#2c4766", { top: [3, 3.6], ink: true });
  kit.block(0, wall + 1.1, front - 6, 9.4, 2, 5.6, "#dfe5dc", { top: [11, 6.6], ink: true });
  kit.block(0, wall + 3.1, front - 6, 13.4, .4, 8.4, WHITE, { ink: true });
  kit.block(0, wall + 3.5, front - 6, 12.6, .7, 7.6, ROOF, { top: [8, 4] });
  kit.block(0, .52, -1.5, 27, .1, 5, "#7fa554");

  const face = front - 1;
  for (let level = 0; level < 5; level++) {
    const y = .5 + level * floor;
    for (const x of [-12.4, -8.8, -3.9, -1.5, 1.5, 3.9, 8.8, 12.4]) {
      if (level < 2 && Math.abs(x) < 5) continue;
      kit.block(x - .52, y + .5, face, .9, 1.45, .16, GLASS);
      kit.block(x + .52, y + .5, face, .9, 1.45, .16, level % 2 ? GLASS : GLASS_DEEP);
    }
    if (level) kit.block(0, y - .1, face, 28, .24, .3, PANEL);
    for (const side of [-1, 1]) {
      const wing = side * 18;
      const wingFace = front + .42;
      kit.block(side * 17.6, y + 1.98, wingFace - .15, 7.9, .5, .5, PANEL);
      kit.block(side * 17.6, y + 1.9, wingFace - .1, 7.95, .1, .62, TRIM);
      for (let i = 0; i < 3; i++) kit.block(side * (14.7 + i * 1.75), y + .35, wingFace - .35, 1.1, 1.5, .16, GLASS);
      const width = 1.5 + (4 - level) * .72;
      const edge = side * (22.05 - width / 2);
      kit.block(edge, y, wingFace - .3, width, floor, .34, PANEL);
      kit.block(edge, y + 1.72, wingFace - .24, width, .58, .36, GLASS);
      for (let i = 0; i < Math.max(1, Math.round(width / 1.7)); i++) kit.block(side * (21.4 - i * 1.5), y + .05, wingFace - .2, .72, 1.6, .3, i % 2 ? GLASS_DEEP : GLASS);
      kit.block(side * 22.02, y + 1.72, 0, .2, .58, 24.2, GLASS);
      for (let i = 0; i < 7; i++) kit.block(side * 22.02, y + .35, -9.6 + i * 3.2, .16, 1.25, 1.5, i % 2 ? GLASS : GLASS_DEEP);
      for (let i = 0; i < 4; i++) kit.block(wing - side * 4.02, y + .45, -4.4 + i * 1.9, .1, 1.2, 1, GLASS_DEEP);
    }
    for (let i = 0; i < 13; i++) kit.block(-18 + i * 3, y + .45, -12.02, 1.7, 1.2, .12, GLASS_DEEP);
  }
  kit.block(18.2, 5.4, front + .52, .16, 11.6, .1, TRIM, { tilt: -.29 });
  kit.block(-18.2, 5.4, front + .52, .16, 11.6, .1, TRIM, { tilt: .29 });
  for (const x of [-10.6, -6.6, 6.6, 10.6]) {
    kit.block(x, 3, face + .1, .85, wall - 2.6, .5, "#807f86");
    for (const d of [-.22, .22]) kit.block(x + d, 3, face + .38, .16, wall - 2.6, .08, "#4c4b55");
  }
  kit.block(0, .5 + 2 * floor + .1, face + .16, 12, 2.05, .3, GLASS);
  for (const side of [-1, 1]) kit.block(side * 5.3, .5, face + .16, 1.4, 2 * floor + .2, .3, GLASS);
  for (let i = -5; i <= 5; i++) kit.block(i * 1.09, .5 + 2 * floor + .1, face + .34, .06, 2.05, .06, "#93c8ee");
  kit.block(0, .5, face + .2, 5.4, 2.6, .3, "#26415c");
  kit.block(0, .5, face + .4, .16, 2.6, .1, WHITE);

  kit.block(0, 0, front + 2.6, 11, .34, 6.4, STONE);
  kit.block(0, .34, front + 1.8, 9.4, .3, 4.6, PANEL);
  for (const side of [-1, 1]) {
    for (const x of [3.6, 4.5]) kit.block(side * x, .4, front + 4.4, .46, 4.5, .46, WHITE, { ink: true });
    kit.block(side * 4.1, .4, front + .6, .46, 4.5, .46, WHITE);
    kit.block(side * 11.2, 0, front + 1.7, 9, .9, .3, WHITE);
  }
  kit.block(0, 4.9, front + 2.4, 10.8, .75, 6.6, WHITE, { ink: true });
  kit.block(0, 5.65, front + 2.4, 9.6, .75, 5.6, ROOF, { top: [3.4, 1.6] });
  return kit;
}

export function greenHostel() {
  const kit = new Kit();
  const floor = 1.72;
  const height = floor * 7;
  const wall = "#f7f6ee";
  const lime = "#a5c63b";
  const teal = "#6f8f90";

  kit.block(0, 0, 0, 29, .4, 9, "#8c7f6e");
  kit.block(1, .4, 0, 25, height, 7.4, wall, { ink: true });
  kit.block(10.6, .4, 5.6, 6.6, height, 8.6, wall, { ink: true });
  kit.block(.4, height + .4, 0, 30, .32, 9.6, "#c9cdc6", { ink: true });
  kit.block(10.6, height + .4, 5.8, 8.6, .34, 10.4, "#c9cdc6", { ink: true });
  kit.block(1, height + .72, 0, 6, 1.3, 4, wall, { ink: true });
  kit.block(1, height + 2.02, 0, 7, .25, 5, "#aeb5ae");
  for (const x of [-13.6, -11.7]) for (const z of [-3.4, 3.4]) kit.block(x, .4, z, .4, height, .4, wall);
  for (let level = 0; level < 7; level++) {
    const y = .4 + level * floor;
    kit.block(-12.7, y + floor - .2, 0, 2.6, .2, 7.4, "#aab0a8");
    kit.block(-13.8, y, 0, .14, .62, 7.2, "#8a938c");
    for (let i = 0; i < 5; i++) {
      const x = -9.4 + i * 3.5;
      kit.block(x, y + .3, 3.72, 1.5, 1.12, .1, "#46535a");
      kit.block(x, y, 4.02, 1.6, .5, .7, i % 2 ? "#dfe0d8" : teal);
      kit.block(x + 1.25, y + .8, 3.8, .34, .4, .3, "#59646a");
      kit.block(x, y + .3, -3.72, 1.5, 1.12, .1, "#46535a");
      kit.block(x, y, -4.02, 1.6, .5, .7, i % 2 ? teal : "#dfe0d8");
    }
    for (let i = 0; i < 2; i++) kit.block(9.3 + i * 2.6, y + .4, 9.94, .95, .95, .12, "#5a5f5c");
    for (let i = 0; i < 3; i++) kit.block(13.94, y + .4, 3.2 + i * 2.6, .12, .95, .95, "#46535a");
    kit.block(7.28, y + .4, 6, .12, .95, 1.6, "#46535a");
  }
  [-11, -7.6, -4.1, -.6, 2.9, 6].forEach((x, i) => {
    for (const face of [3.82, -3.82]) kit.block(x, .4, face, .62, height - .2, .32, i === 1 || i === 4 ? teal : lime);
  });
  kit.block(7.2, .4, 8.4, .2, height - .2, .7, lime);
  [[-7.6, 5, 7], [-4.1, 3, 6.4], [.8, 4, 6.4], [-9.3, 1, 3.4]].forEach(([x, level, width]) => {
    for (const face of [3.98, -3.98]) kit.block(x, .3 + level * floor, face, width, .34, .3, teal);
  });
  return kit;
}

export function creamHostel() {
  const kit = new Kit();
  const floor = 1.9;
  const wall = "#efe6bf";
  const slate = "#5b6f6a";
  const pane = "#2f7f86";

  kit.block(0, 0, 1.5, 30, .5, 13, "#9b4a35");
  kit.block(0, .5, -2, 14, floor * 5, 6, wall, { ink: true });
  kit.block(0, .5 + floor * 5, -2, 15, .35, 7, slate, { ink: true });
  kit.block(0, .85 + floor * 5, -2, 5, 1.3, 3.6, wall, { ink: true });
  kit.block(0, 2.15 + floor * 5, -2, 6.6, .6, 5, slate, { top: [4, 2.4] });
  for (const side of [-1, 1]) {
    kit.block(side * 9.4, .5, -.6, 7.4, floor * 6, 8, wall, { ink: true });
    kit.block(side * 9.4, .5 + floor * 6, -.6, 9, .35, 9.6, slate, { ink: true });
    kit.block(side * 9.4, .85 + floor * 6, -.6, 8.4, .5, 9, slate, { top: [3, 3] });
    kit.block(side * 12, .5, 4.8, 9, 3.4, 5, wall, { ink: true });
    kit.block(side * 12, 3.9, 4.8, 9.4, .22, 5.4, "#d8cd9f");
    kit.block(side * 4.4, .5, 5, 6, 5, 5.4, wall, { ink: true });
    kit.block(side * 4.4, 5.5, 5, 6.4, .22, 5.8, "#d8cd9f");
    for (let level = 2; level < 6; level++) {
      const y = .5 + level * floor;
      kit.block(side * 10.8, y + .15, 3.44, 2.6, 1.15, .1, "#4b4a48");
      kit.block(side * 10.8, y + .1, 3.52, 2.7, .2, .12, "#d8a86b", { tilt: side * -.4 });
      kit.block(side * 7.6, y + .3, 3.46, .95, 1.25, .1, pane);
      for (let i = 0; i < 3; i++) kit.block(side * 13.14, y + .3, -3.4 + i * 2.6, .1, 1.1, 1, pane);
    }
    for (const x of [10, 12.2]) kit.block(side * x, 1.3, 7.34, 1.2, 1.5, .1, pane);
    for (const x of [3.2, 5.6]) for (const y of [1, 3.3]) kit.block(side * x, y, 7.74, 1.05, 1.5, .1, pane);
  }
  for (let level = 2; level < 5; level++) for (let i = 0; i < 5; i++) kit.block(-4.4 + i * 2.2, .85 + level * floor, 1.04, .8, .95, .1, "#6b4b3a");
  kit.block(0, .5, 5.4, 2.2, 6.6, 3.4, wall, { ink: true });
  kit.block(0, 7.1, 5.4, 3.2, .3, 4.4, slate, { ink: true });
  kit.block(0, .5, 7.14, 1.3, 2, .1, "#3a3f42");
  return kit;
}

export function entranceGate() {
  const kit = new Kit();
  for (const side of [-1, 1]) {
    kit.block(side * 6.2, 0, 0, 2.4, 7, 2, PANEL, { ink: true });
    for (let i = 0; i < 4; i++) kit.block(side * 6.2, .9 + i * 1.5, 1.02, 2.42, .5, .1, i % 2 ? GLASS_DEEP : GLASS);
    for (const x of [6.2 - .75, 6.2 + .75]) kit.block(side * x, 7, 0, .4, .9, 1.4, WHITE);
    kit.block(side * 11.4, 0, 0, 8, 1.7, .5, PANEL, { ink: true });
    kit.block(side * 11.4, 1.7, 0, 8.2, .2, .7, TRIM);
    kit.block(side * 2.6, .5, .3, 4.6, .16, .16, side > 0 ? "#e32624" : "#fffdf6");
  }
  kit.block(0, 7.9, 0, 17.4, 1.5, 3, WHITE, { ink: true });
  kit.block(0, 9.4, 0, 16.6, .8, 2.6, ROOF, { top: [9, .8] });
  kit.block(-11.6, 0, -2.6, 3, 2.6, 2.6, PANEL, { ink: true });
  kit.block(-11.6, 2.6, -2.6, 3.8, .3, 3.4, ROOF);
  kit.block(-11.6, 1.1, -1.26, 1.8, 1, .1, GLASS);
  return kit;
}

export function concertStage() {
  const kit = new Kit();
  const steel = "#3a3d4a";
  kit.block(0, 0, 0, 15, 1.1, 7, "#2b2430", { ink: true });
  kit.block(0, .1, 3.54, 15, .9, .1, "#e32624");
  for (let i = 0; i < 10; i++) if (i % 2) kit.block(-6.75 + i * 1.5, .1, 3.6, 1.5, .9, .1, "#ffd52a");
  for (const x of [-7, 7]) for (const z of [-3, 3]) kit.block(x, 1.1, z, .4, 6, .4, steel);
  kit.block(0, 7.1, 0, 15.8, .5, 7.4, "#a91418", { top: [13, 5], ink: true });
  kit.block(0, 6.6, 3, 14.4, .3, .3, steel);
  kit.block(0, 1.1, -3, 14, 5.7, .3, "#241b33");
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) kit.block(side * 8.6, 1 + i * 1.15, 2.4, 1.5, 1.05, 1.3, i % 2 ? "#26242c" : "#34313c");
    kit.block(side * 8.6, 0, 2.4, 1.8, 1, 1.6, steel);
  }
  kit.block(0, 1.1, -.8, 3.4, .7, 2.2, "#ffd52a");
  kit.block(0, 1.8, -.8, 1.2, .8, .9, "#e32624");
  for (const [x, color] of [[-3.6, "#159bd0"], [3.4, "#42b8a5"], [0, "#ff812e"]] as const) {
    kit.block(x, 1.1, 1.6, .5, 1, .4, color);
    kit.block(x, 2.1, 1.6, .42, .42, .42, "#a86f4a");
  }
  return kit;
}

export function grandstand(length: number) {
  const kit = new Kit();
  for (let row = 0; row < 4; row++) {
    kit.block(0, 0, 1.7 - row * 1.05, length, .55 + row * .62, 1.05, row % 2 ? "#fff1d7" : "#e8d5b1");
    kit.block(0, .55 + row * .62, 1.95 - row * 1.05, length, .12, .3, row % 2 ? "#e32624" : "#ffd52a");
  }
  const panels = Math.round(length / 2.6);
  for (let i = 0; i < panels; i++) kit.block(-length / 2 + (i + .5) * length / panels, 0, -2.2, length / panels, 3.6, .3, i % 2 ? "#fff1d7" : "#c92a26");
  kit.block(0, 3.6, -2.2, length + .3, .2, .5, "#49372a");
  for (let i = 0; i <= 3; i++) kit.block(-length / 2 + .3 + i * (length - .6) / 3, 0, -1.9, .2, 4.6, .2, "#49372a");
  kit.block(0, 4.6, -1.3, length + .8, .16, 2.4, "#e32624", { ink: true });
  return kit;
}

export function staffQuarters() {
  const kit = new Kit();
  const wall = "#ece7d6";
  kit.block(0, 0, 0, 18, .4, 8, "#8c7f6e");
  for (const side of [-1, 1]) {
    kit.block(side * 4.6, .4, 0, 8.4, 7.2, 7, wall, { ink: true });
    kit.block(side * 4.6, 7.6, 0, 9.2, .3, 7.8, "#a9b3ad", { ink: true });
    kit.block(side * 4.6, 7.9, 0, 2.6, 1, 2.6, wall, { ink: true });
    for (let level = 0; level < 4; level++) for (let i = 0; i < 3; i++) {
      kit.block(side * 4.6 - 2.6 + i * 2.6, .9 + level * 1.8, 3.52, 1.2, 1, .1, "#4d6470");
      if (i !== 1) kit.block(side * 4.6 - 2.6 + i * 2.6, .5 + level * 1.8, 3.8, 1.7, .5, .7, "#c9a27a");
    }
  }
  kit.block(0, .4, -.4, 1.4, 8.4, 5, "#c9a27a", { ink: true });
  return kit;
}

export function pavilion() {
  const kit = new Kit();
  kit.block(0, 0, 0, 5.2, .5, 3.6, STONE, { ink: true });
  kit.block(0, .1, 4, 1.2, .3, 5, "#a8794a");
  for (const x of [-2.1, 2.1]) for (const z of [-1.3, 1.3]) kit.block(x, .5, z, .24, 2, .24, WHITE);
  kit.block(0, 2.5, 0, 6, .25, 4.4, WHITE, { ink: true });
  kit.block(0, 2.75, 0, 5.6, .9, 4, ROOF, { top: [1.6, .6] });
  return kit;
}
