"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { N8AOPass } from "n8ao";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

export type ShadingLook = { radius: number; intensity: number; falloff?: number; color?: string };

export function createShading(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, { radius, intensity, falloff = 1, color = "#000000" }: ShadingLook) {
  const composer = new EffectComposer(gl);
  const pass = new N8AOPass(scene, camera);
  const output = new OutputPass();
  pass.autoDetectTransparency = false;
  pass.beautyRenderTarget.samples = 2;
  pass.setQualityMode("Low");
  Object.assign(pass.configuration, { halfRes: true, gammaCorrection: false, aoRadius: radius, intensity, distanceFalloff: falloff, color: new THREE.Color(color) });
  composer.addPass(pass);
  composer.addPass(output);
  return {
    target: () => pass.beautyRenderTarget,
    resize(width: number, height: number, dpr: number) {
      composer.setPixelRatio(dpr);
      composer.setSize(width, height);
    },
    draw(delta: number, plain = false) {
      if (!plain) return composer.render(delta);
      gl.setRenderTarget(pass.beautyRenderTarget);
      gl.render(scene, camera);
      output.renderToScreen = true;
      output.render(gl, composer.writeBuffer, pass.beautyRenderTarget, delta, false);
      gl.setRenderTarget(null);
    },
    dispose() {
      pass.dispose();
      pass.beautyRenderTarget.dispose();
      output.dispose();
      composer.dispose();
    },
  };
}

export type ShadingMaker = typeof createShading;

export function ContactShading({ look, plain = false }: { look: ShadingLook; plain?: boolean }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const dpr = useThree((state) => state.viewport.dpr);

  const shading = useMemo(() => createShading(gl, scene, camera, look), [gl, scene, camera, look]);
  useEffect(() => shading.resize(width, height, dpr), [shading, width, height, dpr]);
  useEffect(() => () => shading.dispose(), [shading]);
  useFrame((_, delta) => shading.draw(delta, plain), 1);
  return null;
}
