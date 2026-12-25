"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { depth, faceGeometry, hoodGeometry, place, rimPoints, RIVETS, SOCKET, trim } from "./maskGeometry";

export type Gaze = { x: number; y: number; lids: number };

function brushed() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#909090";
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i += 1) {
    c.fillStyle = `rgba(${i % 2 ? "255,255,255" : "0,0,0"},${Math.random() * .13})`;
    c.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 4 + Math.random() * 40);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function flare() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d")!;
  const glow = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "rgba(190,255,208,1)");
  glow.addColorStop(.22, "rgba(60,240,120,.62)");
  glow.addColorStop(1, "rgba(0,120,40,0)");
  c.fillStyle = glow;
  c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function Head({ gaze, still, onReady }: { gaze: RefObject<Gaze>; still: boolean; onReady: () => void }) {
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const ready = useRef(false);
  const parts = useMemo(() => {
    const mirror = (points: [number, number][]) => points.map(([x, y]): [number, number] => [-x, y]);
    const mouth: [number, number][] = [[-44, 341], [44, 341], [44, 383], [-44, 383]];
    const steel = new THREE.MeshStandardMaterial({ color: "#aeb8b0", metalness: 1, roughness: .52, roughnessMap: brushed(), vertexColors: true, side: THREE.DoubleSide });
    const edge = new THREE.MeshStandardMaterial({ color: "#8d988f", metalness: 1, roughness: .34 });
    return {
      steel, edge, face: faceGeometry(), hood: hoodGeometry(), glow: flare(),
      trims: [trim(SOCKET, 2.6), trim(mirror(SOCKET), 2.6), trim(mouth, 3), trim(rimPoints(), 3.2, true, 0)],
      rivets: RIVETS.flatMap(([x, y]) => [x, -x].map((side) => place(side, y, depth(side, y) + .6))),
      cloth: new THREE.MeshStandardMaterial({ color: "#12612f", roughness: .82, metalness: 0, side: THREE.DoubleSide }),
      dark: new THREE.MeshBasicMaterial({ color: "#010201" }),
    };
  }, []);
  useEffect(() => () => {
    [parts.face, parts.hood, ...parts.trims].forEach((geometry) => geometry.dispose());
    parts.steel.roughnessMap?.dispose();
    [parts.steel, parts.edge, parts.cloth, parts.dark, parts.glow].forEach((item) => item.dispose());
  }, [parts]);

  useFrame(({ clock }, delta) => {
    const group = head.current;
    const pair = eyes.current;
    if (!group || !pair) return;
    const { x, y, lids } = gaze.current;
    const time = still ? 0 : clock.elapsedTime;
    const ease = (from: number, to: number, speed: number) => still ? to : THREE.MathUtils.damp(from, to, speed, Math.min(delta, .05));
    group.rotation.y = ease(group.rotation.y, x * .5 + Math.sin(time * .5) * .035, 4);
    group.rotation.x = ease(group.rotation.x, y * .2 + Math.sin(time * .7) * .018, 4);
    group.position.y = Math.sin(time * .9) * .025 + .12;
    pair.position.x = ease(pair.position.x, x * .13, 11);
    pair.position.y = ease(pair.position.y, -y * .06, 11);
    pair.children.forEach((eye) => { eye.scale.y = Math.max(.03, lids); });
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });

  return (
    <group scale={Math.min(viewport.height / 5.3, viewport.width / 5.1)}>
      <group ref={head}>
        <mesh geometry={parts.hood} material={parts.cloth} />
        <mesh material={parts.dark} position={[0, -.6, -.62]} scale={[1.5, 2.9, .5]}><sphereGeometry args={[1, 32, 24]} /></mesh>
        <mesh geometry={parts.face} material={parts.steel} />
        {parts.trims.map((geometry) => <mesh key={geometry.uuid} geometry={geometry} material={parts.edge} />)}
        {parts.rivets.map((at, i) => <mesh key={i} position={at} material={parts.edge} scale={[1, 1, .6]}><sphereGeometry args={[.05, 16, 12]} /></mesh>)}
        {[-33, -20, -7, 7, 20, 33].map((x) => <mesh key={x} material={parts.edge} position={place(x, 362, depth(x, 362) - 3)}><boxGeometry args={[.065, .4, .07]} /></mesh>)}
        <mesh material={parts.edge} position={place(0, 362, depth(0, 362) - 5)}><boxGeometry args={[.84, .055, .05]} /></mesh>
        <group ref={eyes}>
          {[-1, 1].map((side) => (
            <group key={side} position={place(side * 54, 242, depth(54, 242) - 17)}>
              <mesh><sphereGeometry args={[.085, 24, 16]} /><meshBasicMaterial color="#d8ffe2" toneMapped={false} /></mesh>
              <sprite scale={[.72, .56, 1]} position={[0, 0, .06]}><spriteMaterial map={parts.glow} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
              <pointLight color="#38ff7c" intensity={.5} distance={1.1} position={[0, 0, .12]} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

export default function Mask3D({ gaze, still, onReady, onLost }: { gaze: RefObject<Gaze>; still: boolean; onReady: () => void; onLost: () => void }) {
  return (
    <Canvas dpr={[1, 1.6]} camera={{ position: [0, 0, 9], fov: 32 }} gl={{ alpha: true, antialias: true }} aria-hidden="true"
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", (event) => { event.preventDefault(); onLost(); }, { once: true })}>
      <Environment frames={1} resolution={128} environmentIntensity={.9}>
        <Lightformer form="rect" intensity={5} color="#f4fff6" position={[-4, 4, 4]} scale={[3, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} color="#43e67d" position={[5, 0, 1]} scale={[1.4, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1} color="#b9d8c2" position={[0, -5, 3]} scale={[6, 1.4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[1.5, 6, 1]} scale={[5, 1, 1]} target={[0, 0, 0]} />
      </Environment>
      <directionalLight position={[-3, 4, 5]} intensity={2.4} color="#f0fff3" />
      <directionalLight position={[5, 1, -2]} intensity={3.2} color="#2fdc6c" />
      <Head gaze={gaze} still={still} onReady={onReady} />
    </Canvas>
  );
}
