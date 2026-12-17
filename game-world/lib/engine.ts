// Identical fixed-step simulation in the browser and the score verifier.
// An input is a tick number, never a client-supplied score.
export const HZ = 60;
export const LIMIT = HZ * 120;
export const ballDuration = (seed: number, ball: number) =>
  84 + ((seed * 17 + ball * 31) % 26) - ball * 3;
export const gapCenter = (seed: number, i: number) =>
  104 + (((seed + i * 71) * 37) % 129);
export const palette = [
  "#21cedb",
  "#9271eb",
  "#eb5ca4",
  "#fc8453",
  "#ffcd49",
  "#9bdd40",
];

export function newGame(game: number, seed: number) {
  return {
    game,
    seed,
    tick: 0,
    raw: 0,
    over: false,
    y: 167,
    velocity: 0,
    travel: 0,
    blocks: [{ x: 108, w: 144 }],
    x: 0,
    direction: 1,
    ball: 0,
    timer: 0,
    hit: -1,
    swing: 0,
  };
}
export type State = ReturnType<typeof newGame>;

export function step(s: State, tap: boolean) {
  if (s.over) return;
  s.tick++;
  if (s.game === 0) {
    if (tap) s.velocity = -4.35;
    s.velocity += 0.205;
    s.y += s.velocity;
    s.travel += 1.9 + Math.min(1.3, s.raw * 0.06);
    const x = 360 + s.raw * 204 - s.travel;
    if (
      s.y < 13 ||
      s.y > 314 ||
      (x < 105 && x + 46 > 75 && Math.abs(s.y - gapCenter(s.seed, s.raw)) > 49)
    )
      s.over = true;
    else if (x + 46 <= 75) s.raw++;
  } else if (s.game === 1) {
    const last = s.blocks[s.blocks.length - 1];
    const speed = 2.35 + Math.min(4, s.raw * 0.22);
    s.x += s.direction * speed;
    if (s.x < 0 || s.x + last.w > 360) {
      s.direction *= -1;
      s.x = Math.max(0, Math.min(s.x, 360 - last.w));
    }
    if (tap) {
      if (Math.abs(s.x - last.x) < 5) s.x = last.x;
      const left = Math.max(last.x, s.x);
      const w = Math.min(last.x, s.x) + last.w - left;
      if (w < 2) s.over = true;
      else {
        s.blocks.push({ x: left, w });
        s.raw++;
        s.direction = s.raw % 2 ? -1 : 1;
        s.x = s.direction === 1 ? 0 : 360 - w;
      }
    }
  } else {
    const duration = ballDuration(s.seed, s.ball);
    s.timer++;
    if (tap && s.hit === -1) {
      const delta = Math.abs(s.timer / duration - 0.79);
      s.hit = delta < 0.036 ? 6 : delta < 0.08 ? 4 : delta < 0.135 ? 2 : 0;
      s.raw += s.hit;
      s.swing = s.timer;
    }
    if (s.timer > duration + 16) {
      s.ball++;
      if (s.ball === 6) s.over = true;
      else {
        s.timer = 0;
        s.hit = -1;
      }
    }
  }
  if (s.tick >= LIMIT) s.over = true;
}

export function verify(
  game: number,
  seed: number,
  ticks: number,
  inputs: number[],
  elapsed: number,
) {
  if (
    !Number.isInteger(ticks) ||
    ticks < 1 ||
    ticks > LIMIT ||
    (ticks * 1000) / HZ > elapsed + 250 ||
    !Array.isArray(inputs) ||
    inputs.length > ticks ||
    inputs.some(
      (v, i) =>
        !Number.isInteger(v) ||
        v < 1 ||
        v > ticks ||
        (i > 0 && v <= inputs[i - 1]),
    )
  )
    return null;
  const s = newGame(game, seed);
  let cursor = 0;
  while (!s.over && s.tick < ticks) {
    const tap = inputs[cursor] === s.tick + 1;
    if (tap) cursor++;
    step(s, tap);
  }
  return s.over && s.tick === ticks ? s.raw : null;
}
