"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { WARM_UP_MS } from "./softShadows";

const PAUSE = .25;
const SAMPLE = 1.5;

export function Pace({ floor, onSlow }: { floor: number; onSlow: () => void }) {
  const run = useRef({ since: 0, time: 0, frames: 0, slow: 0 });
  useFrame((_, delta) => {
    const now = performance.now();
    const state = run.current;
    state.since ||= now;
    if (now - state.since < WARM_UP_MS || delta > PAUSE) {
      state.time = state.frames = 0;
      return;
    }
    state.time += delta;
    state.frames += 1;
    if (state.time < SAMPLE) return;
    state.slow = state.frames / state.time < floor ? state.slow + 1 : 0;
    if (state.slow === 2) {
      state.slow = 0;
      onSlow();
    }
    state.time = state.frames = 0;
  });
  return null;
}
