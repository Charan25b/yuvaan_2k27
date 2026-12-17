import { useEffect, useRef, useState } from "react";
import { games, type Round } from "@/lib/rules";
import {
  newGame,
  step,
  HZ,
  ballDuration,
  gapCenter,
  palette,
  type State,
} from "@/lib/engine";

function draw(c: CanvasRenderingContext2D, s: State) {
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const text = (str: string, x: number, y: number, color = "#fff") => {
    c.font = "26px Jersey, monospace";
    c.textAlign = "center";
    c.fillStyle = "#101526";
    c.fillText(str, x + 2, y + 2);
    c.fillStyle = color;
    c.fillText(str, x, y);
  };
  const sky = c.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, s.game === 1 ? "#381573" : "#2673d7");
  sky.addColorStop(1, s.game === 1 ? "#fa7194" : "#9afaff");
  c.fillStyle = sky;
  c.fillRect(0, 0, 360, 340);
  for (let i = 0; i < 6; i++) {
    const x = ((440 + i * 93 - ((s.travel * 0.14) % 440)) % 440) - 60,
      y = 35 + ((i * 43) % 126);
    rect(x, y, 65, 9, "#ffffff60");
    rect(x + 15, y - 9, 24, 10, "#ffffff60");
  }
  const turf = (x: number, y: number, w: number, h: number) => {
    rect(x, y, w, h, "#713f2d");
    rect(x + 4, y, w - 13, h, "#a65e37");
    for (let k = 12; k < h - 14; k += 25)
      rect(x + 12, y + k, 10, 10, "#884726");
    rect(x, y, w, 16, "#378338");
    rect(x, y, w, 7, "#98e040");
  };
  for (let i = 0; i < 18; i++) {
    const y = 197 + ((i * 43) % 78);
    rect(i * 20, y, 21, 340 - y, s.game === 1 ? "#412865" : "#2b8e92");
    rect(i * 20 + 4, y + 9, 5, 7, s.game === 1 ? "#ffc473" : "#6bb9ac");
  }
  if (s.game === 0) {
    for (let n = s.raw; n <= s.raw + 2; n++) {
      const x = 360 + n * 204 - s.travel,
        center = gapCenter(s.seed, n);
      turf(x, 0, 46, center - 60);
      rect(x, center - 72, 46, 12, "#62b632");
      turf(x, center + 60, 46, 340 - center - 60);
    }
    turf(0, 326, 360, 20);
    const y = s.y;
    rect(75, y - 9, 27, 19, "#66321c");
    rect(78, y - 12, 20, 25, "#f0911d");
    rect(77, y - 9, 24, 15, "#ffdb38");
    rect(92, y - 9, 9, 9, "white");
    rect(97, y - 7, 4, 5, "#272035");
    rect(95, y + 1, 13, 5, "#f4621d");
    rect(70, y - 2 + Math.sin(s.tick * 0.38) * 4, 15, 9, "#fff8dd");
  } else if (s.game === 1) {
    const block = (x: number, y: number, w: number, i: number) => {
      rect(x, y, w, 20, "#251a39");
      rect(x + 1, y + 1, w - 2, 16, palette[i % 6]);
      rect(x + 1, y + 1, w - 2, 4, "#ffffff77");
      rect(x + 1, y + 15, w - 2, 4, "#00000045");
    };
    const first = Math.max(0, s.raw - 10);
    s.blocks
      .slice(first)
      .forEach((b, i) => block(b.x, 310 - i * 20, b.w, i + first));
    block(s.x, 278 - (s.raw - first) * 20, s.blocks[s.raw].w, s.raw + 1);
  } else {
    rect(0, 188, 360, 170, "#438731");
    rect(0, 200, 360, 68, "#dcad65");
    rect(0, 212, 360, 44, "#edc279");
    rect(248, 200, 53, 68, "#ffdf42");
    rect(270, 200, 10, 68, "#fff5b0");
    for (let i = 0; i < 3; i++) rect(327 + i * 8, 175, 5, 80, "#ffebc4");
    const diff = s.timer - s.swing;
    c.save();
    c.translate(293, 146);
    c.rotate(s.hit >= 0 && diff < 18 ? 1.4 - diff * 0.14 : -0.72);
    rect(-5, -7, 10, 35, "#34223a");
    rect(-12, 26, 24, 65, "#9d542d");
    rect(-10, 26, 18, 59, "#ffe29c");
    c.restore();
    const t = s.timer / ballDuration(s.seed, s.ball);
    const x = s.hit > 0 ? 275 - diff * 9 : 348 * t,
      y = s.hit > 0 ? 229 - diff * 10 : 229 - Math.abs(Math.sin(t * 8)) * 20;
    rect(x - 9, y - 9, 18, 18, "#902116");
    rect(x - 8, y - 8, 15, 14, "#ff4632");
    rect(x - 2, y - 8, 3, 14, "#fff");
    text("Ball " + Math.min(s.ball + 1, 6) + " / 6", 295, 29);
    if (s.hit >= 0 || t > 1)
      text(s.hit > 0 ? "+" + s.hit + " runs" : "Miss", 180, 105, "#ffed73");
  }
  text("Score " + s.raw, 62, 29);
}

type Props = {
  round: Round;
  finish: (ticks: number, inputs: number[], raw: number) => void;
};
export default function Arcade({ round, finish }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef(newGame(round.game, round.seed));
  const inputs = useRef<number[]>([]);
  const tap = useRef(false);
  const [mode, setMode] = useState<"ready" | "running" | "paused">("ready");
  const callback = useRef(finish);
  useEffect(() => {
    callback.current = finish;
  }, [finish]);
  useEffect(() => {
    const c = canvas.current!.getContext("2d")!;
    const state = engine.current;
    const action = () => {
      if (mode === "ready") {
        tap.current = round.game === 0;
        setMode("running");
      } else if (mode === "paused") setMode("running");
      else tap.current = true;
    };
    const key = (e: KeyboardEvent) => {
      if (
        e.code === "Space" &&
        !(
          e.target instanceof HTMLButtonElement &&
          e.target !== canvas.current?.parentElement
        )
      ) {
        e.preventDefault();
        if (!e.repeat) action();
      }
    };
    const hide = () => {
      if (document.hidden && mode === "running") setMode("paused");
    };
    const node = canvas.current!.parentElement!;
    node.focus({ preventScroll: true });
    node.addEventListener("click", action);
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", hide);
    let last = performance.now(),
      lag = 0,
      frame = 0;
    const loop = (t: number) => {
      lag += Math.min(100, t - last);
      last = t;
      while (lag >= 1000 / HZ && !state.over) {
        if (tap.current) inputs.current.push(state.tick + 1);
        step(state, tap.current);
        tap.current = false;
        lag -= 1000 / HZ;
      }
      draw(c, state);
      if (!state.over) frame = requestAnimationFrame(loop);
      else callback.current(state.tick, inputs.current, state.raw);
    };
    draw(c, state);
    if (mode === "running") frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
      node.removeEventListener("click", action);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [mode, round]);
  return (
    <div className="arcade">
      <button className="screen" aria-label={games[round.game].action}>
        <canvas ref={canvas} width="360" height="340" />
        {mode !== "running" && (
          <span>{mode === "ready" ? "Tap to start" : "Tap to resume"}</span>
        )}
      </button>
      <div className="actions">
        <p>Tap or Space · {games[round.game].action}</p>
        {mode === "running" && (
          <button className="btn" onClick={() => setMode("paused")}>
            Pause
          </button>
        )}
      </div>
    </div>
  );
}
