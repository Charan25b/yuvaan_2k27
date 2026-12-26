"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import type { ShadingLook, ShadingMaker } from "./ContactShading";

const QUIET_MS = 300;
const LONGEST_WAIT_MS = 6000;

export function Painter({ make, look, plain, onReady }: { make: ShadingMaker | null; look: ShadingLook; plain: boolean; onReady: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const dpr = useThree((state) => state.viewport.dpr);
  const invalidate = useThree((state) => state.invalidate);
  const step = useRef<"loading" | "compiling" | "first" | "running">("loading");
  const times = useRef({ opened: 0, busy: 0 });

  const shading = useMemo(() => make?.(gl, scene, camera, look) ?? null, [make, gl, scene, camera, look]);
  useEffect(() => shading?.resize(width, height, dpr), [shading, width, height, dpr]);
  useEffect(() => () => shading?.dispose(), [shading]);

  useFrame((_, delta) => {
    const now = performance.now();
    if (step.current === "loading") {
      times.current.opened ||= now;
      const { active, loaded } = useProgress.getState();
      if (active || !loaded) times.current.busy = now;
      if (now - times.current.busy < QUIET_MS && now - times.current.opened < LONGEST_WAIT_MS) return;
      step.current = "compiling";
      gl.setRenderTarget(shading?.target() ?? null);
      const compiled = gl.compileAsync(scene, camera);
      gl.setRenderTarget(null);
      const start = () => {
        step.current = "first";
        invalidate();
      };
      compiled.then(start, start);
      return;
    }
    if (step.current === "compiling") return;
    if (shading) shading.draw(delta, plain);
    else gl.render(scene, camera);
    if (step.current === "first") {
      step.current = "running";
      onReady();
    }
  }, 1);
  return null;
}
