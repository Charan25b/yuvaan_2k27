"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { REVEAL_AT } from "@/lib/reveal";

const NUMERALS = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
const WIDTH: Record<string, number> = { I: .17, V: .42, X: .44 };

function bar(x: number, lean: number, thick: number) {
  return new THREE.BoxGeometry(thick, .62 / Math.cos(lean), .14).rotateZ(lean).translate(x, 0, 0);
}

function numeral(text: string) {
  const total = text.split("").reduce((sum, letter) => sum + WIDTH[letter] + .06, -.06);
  let at = -total / 2;
  const pieces = text.split("").flatMap((letter) => {
    const x = at + WIDTH[letter] / 2;
    at += WIDTH[letter] + .06;
    if (letter === "I") return [bar(x, 0, .1)];
    if (letter === "V") return [bar(x - .1, .3, .105), bar(x + .1, -.3, .055)];
    return [bar(x, .5, .105), bar(x, -.5, .055)];
  });
  const serif = (y: number) => new THREE.BoxGeometry(total + .06, .045, .14).translate(0, y, 0);
  return mergeGeometries([...pieces, serif(.31), serif(-.31)])!;
}

function band(inner: number, outer: number, height: number) {
  const lip = Math.min(.05, (outer - inner) / 4);
  const points = [[inner, 0], [inner, height - lip], [inner + lip, height], [outer - lip, height], [outer, height - lip], [outer, 0], [inner, 0]];
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 160).rotateX(Math.PI / 2);
}

function gear(radius: number, teeth: number, spokes: number) {
  const shape = new THREE.Shape();
  const steps = teeth * 4;
  for (let i = 0; i <= steps; i += 1) {
    const reach = i % 4 === 1 || i % 4 === 2 ? radius : radius * .9;
    const angle = (i / steps) * Math.PI * 2;
    shape[i ? "lineTo" : "moveTo"](Math.cos(angle) * reach, Math.sin(angle) * reach);
  }
  for (let i = 0; i < spokes; i += 1) {
    const hole = new THREE.Path();
    const from = (i / spokes) * Math.PI * 2 + .13;
    const to = ((i + 1) / spokes) * Math.PI * 2 - .13;
    hole.absarc(0, 0, radius * .74, from, to, false);
    hole.absarc(0, 0, radius * .28, to - .1, from + .1, true);
    shape.holes.push(hole);
  }
  return new THREE.ExtrudeGeometry(shape, { depth: .16, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2, curveSegments: 20 });
}

function pointer() {
  const shape = new THREE.Shape();
  shape.moveTo(-.09, -.95);
  shape.lineTo(-.045, 3.1);
  shape.lineTo(-.15, 3.3);
  shape.lineTo(0, 4.35);
  shape.lineTo(.15, 3.3);
  shape.lineTo(.045, 3.1);
  shape.lineTo(.09, -.95);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .03, bevelSegments: 2 });
}

const GEARS = [
  { radius: 2.05, teeth: 36, spokes: 6, at: [-1.45, .85, -1.1], turn: 1 },
  { radius: 1.25, teeth: 22, spokes: 5, at: [1.62, 1.62, -1.1], turn: -36 / 22 },
  { radius: 1.6, teeth: 28, spokes: 5, at: [1.05, -1.5, -1.5], turn: -36 / 28 },
  { radius: .95, teeth: 17, spokes: 4, at: [-1.6, -2.05, -1.3], turn: -36 / 17 },
] as const;

function Dial({ still, onReady }: { still: boolean; onReady: () => void }) {
  const tilt = useRef<THREE.Group>(null);
  const hand = useRef<THREE.Mesh>(null);
  const wheels = useRef<THREE.Group>(null);
  const ticks = useRef<THREE.InstancedMesh>(null);
  const aim = useRef({ x: 0, y: 0 });
  const swing = useRef({ angle: Number.NaN, speed: 0 });
  const ready = useRef(false);
  const { size, viewport } = useThree();
  const invalidate = useThree((state) => state.invalidate);

  const parts = useMemo(() => ({
    rings: [band(4.62, 4.9, .34), band(3.42, 3.54, .22)],
    plate: new THREE.RingGeometry(3.5, 4.66, 128),
    numerals: NUMERALS.map(numeral),
    gears: GEARS.map(({ radius, teeth, spokes }) => gear(radius, teeth, spokes)),
    hand: pointer(),
    metal: new THREE.MeshStandardMaterial({ color: "#a9b8ad", metalness: 1, roughness: .28 }),
    base: new THREE.MeshStandardMaterial({ color: "#13271a", metalness: .85, roughness: .52, side: THREE.DoubleSide }),
    works: new THREE.MeshStandardMaterial({ color: "#4a6552", metalness: 1, roughness: .46 }),
    lit: new THREE.MeshStandardMaterial({ color: "#1f8b48", emissive: "#25d566", emissiveIntensity: .75, metalness: .5, roughness: .35 }),
  }), []);
  useEffect(() => () => {
    [...parts.rings, parts.plate, ...parts.numerals, ...parts.gears, parts.hand].forEach((geometry) => geometry.dispose());
    [parts.metal, parts.base, parts.works, parts.lit].forEach((material) => material.dispose());
  }, [parts]);

  useLayoutEffect(() => {
    const mesh = ticks.current;
    if (!mesh) return;
    const item = new THREE.Object3D();
    for (let i = 0; i < 60; i += 1) {
      const angle = (-i * Math.PI) / 30;
      const major = i % 5 === 0;
      item.position.set(-Math.sin(angle) * 4.56, Math.cos(angle) * 4.56, .1);
      item.rotation.z = angle;
      item.scale.set(major ? 2.4 : 1, major ? 1.25 : .8, 1);
      item.updateMatrix();
      mesh.setMatrixAt(i, item.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      aim.current = { x: event.clientX / window.innerWidth - .5, y: event.clientY / window.innerHeight - .5 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    const beat = still ? setInterval(invalidate, 1000) : undefined;
    return () => {
      window.removeEventListener("pointermove", move);
      clearInterval(beat);
    };
  }, [still, invalidate]);

  useFrame(({ clock }, frame) => {
    const delta = Math.min(frame, .04);
    const seconds = Math.max(0, Math.ceil((REVEAL_AT - Date.now()) / 1000));
    const target = (seconds % 60) * (Math.PI / 30);
    const move = swing.current;
    if (still || Number.isNaN(move.angle)) move.angle = target;
    const gap = Math.atan2(Math.sin(target - move.angle), Math.cos(target - move.angle));
    move.speed += (gap * 420 - move.speed * 21) * delta;
    if (!still) move.angle += move.speed * delta;
    if (hand.current) hand.current.rotation.z = move.angle;
    if (!still) wheels.current?.children.forEach((wheel, i) => { wheel.rotation.z = clock.elapsedTime * .16 * GEARS[i].turn; });
    if (tilt.current) {
      const time = still ? 0 : clock.elapsedTime;
      tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, -.3 + (still ? 0 : aim.current.y * .3) + Math.sin(time * .33) * .06, still ? 1e3 : 2.6, delta);
      tilt.current.rotation.y = THREE.MathUtils.damp(tilt.current.rotation.y, (still ? 0 : aim.current.x * .5) + Math.sin(time * .26) * .16, still ? 1e3 : 2.6, delta);
    }
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });

  const width = size.width <= 560 ? size.width * 1.58 : Math.max(Math.min(size.width, size.height) * 1.18, Math.min(size.width * .84, 1340));

  return (
    <group scale={(viewport.width * (width / size.width)) / 9.8}>
      <group ref={tilt} rotation={[-.3, 0, 0]}>
        <mesh geometry={parts.plate} material={parts.base} position={[0, 0, .04]} />
        {parts.rings.map((ring) => <mesh key={ring.uuid} geometry={ring} material={parts.metal} />)}
        <instancedMesh ref={ticks} args={[undefined, undefined, 60]} material={parts.metal}><boxGeometry args={[.035, .2, .16]} /></instancedMesh>
        {parts.numerals.map((geometry, i) => (
          <group key={NUMERALS[i]} rotation={[0, 0, (-i * Math.PI) / 6]}><mesh geometry={geometry} material={parts.lit} position={[0, 4, .1]} /></group>
        ))}
        <group ref={wheels}>
          {parts.gears.map((geometry, i) => <mesh key={geometry.uuid} geometry={geometry} material={parts.works} position={[...GEARS[i].at]} />)}
        </group>
        <mesh ref={hand} geometry={parts.hand} material={parts.metal} position={[0, 0, .42]} />
        <mesh material={parts.metal} position={[0, 0, .5]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.19, .24, .2, 40]} /></mesh>
      </group>
    </group>
  );
}

export default function Dial3D({ still, onReady, onLost }: { still: boolean; onReady: () => void; onLost: () => void }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 14], fov: 38 }} gl={{ alpha: true, antialias: true }} frameloop={still ? "demand" : "always"} aria-hidden="true"
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", (event) => { event.preventDefault(); onLost(); }, { once: true })}>
      <Environment frames={1} resolution={128} environmentIntensity={.8}>
        <Lightformer form="rect" intensity={4} color="#eafff0" position={[-5, 5, 4]} scale={[4, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#36e076" position={[5, -2, 3]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.4} color="#8fdcab" position={[0, 0, 7]} scale={3} target={[0, 0, 0]} />
      </Environment>
      <directionalLight position={[-4, 6, 6]} intensity={1.8} color="#e9fff0" />
      <pointLight position={[0, 0, -3.2]} intensity={60} distance={9} color="#1fd261" />
      <Dial still={still} onReady={onReady} />
    </Canvas>
  );
}
