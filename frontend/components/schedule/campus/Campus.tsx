"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TrackPath } from "../trackPath";
import { academicBlock, concertStage, creamHostel, entranceGate, grandstand, greenHostel, pavilion, staffQuarters } from "./buildings";
import { emblemTexture, groundTexture, signTexture } from "./ground";
import { INK, type Kit, TOON, TOON_STEPS } from "./kit";
import { BOARD, CAMPUS, type CampusLayout, type Site, STAND_LENGTH } from "./layout";
import { hills, type Placement, type PropName, PROPS, scatter } from "./scenery";

const PLACE = new THREE.Object3D();
const TINT = new THREE.Color();

export function Props({ name, items, material = TOON, shadow = true }: { name: PropName; items: Placement[]; material?: THREE.Material; shadow?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => PROPS[name](), [name]);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    items.forEach((item, index) => {
      const size = item.size ?? 1;
      PLACE.position.set(item.x, item.y ?? 0, item.z);
      PLACE.rotation.set(0, item.turn ?? 0, 0);
      PLACE.scale.set(size, size * (item.stretch ?? 1), size);
      PLACE.updateMatrix();
      mesh.current?.setMatrixAt(index, PLACE.matrix);
      mesh.current?.setColorAt(index, TINT.set(item.color ?? "#ffffff"));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [items]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return items.length ? <instancedMesh key={items.length} ref={mesh} args={[geometry, material, items.length]} castShadow={shadow} receiveShadow={shadow} /> : null;
}

function Model({ kit, site, children }: { kit: () => Kit; site: Site; children?: React.ReactNode }) {
  const [solid, ink] = useMemo(() => {
    const built = kit();
    return [built.geometry(), built.ink()];
  }, [kit]);
  useEffect(() => () => { solid.dispose(); ink.dispose(); }, [solid, ink]);

  return (
    <group position={[site.x, 0, site.z]} rotation-y={site.turn} scale={site.size}>
      <mesh geometry={solid} material={TOON} castShadow receiveShadow />
      <lineSegments geometry={ink} material={INK} />
      {children}
    </group>
  );
}

export function Sign({ texture, size, position, turn = 0 }: { texture: THREE.Texture; size: [number, number]; position: [number, number, number]; turn?: number }) {
  return (
    <mesh position={position} rotation-y={turn}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
}

function StageLights({ moving }: { moving: boolean }) {
  const beams = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!moving) return;
    beams.current?.children.forEach((beam, index) => { beam.rotation.z = Math.sin(clock.elapsedTime * .9 + index * 1.7) * .42; });
  });
  return (
    <group ref={beams}>
      {["#ffd52a", "#ff5a3c", "#6fd3ff", "#ffd52a"].map((color, index) => (
        <group key={index} position={[-5.4 + index * 3.6, 6.6, 2.8]} rotation-z={(index - 1.5) * .2}>
          <mesh position={[0, -2.6, .8]} rotation-x={-.3}>
            <coneGeometry args={[1.15, 5.2, 14, 1, true]} />
            <meshBasicMaterial color={color} transparent opacity={.2} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Crowd({ items, moving }: { items: Placement[]; moving: boolean }) {
  const groups = useMemo(() => [0, 1, 2].map((part) => items.filter((_, index) => index % 3 === part)), [items]);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    if (!moving) return;
    refs.current.forEach((group, index) => { if (group) group.position.y = Math.max(0, Math.sin(clock.elapsedTime * 5.5 + index * 2.1)) * .2; });
  });
  return groups.map((group, index) => (
    <group key={index} ref={(node) => { refs.current[index] = node; }}><Props name="person" items={group} shadow={false} /></group>
  ));
}

function CricketNets({ site }: { site: Site }) {
  const lines = useMemo(() => {
    const points: number[] = [];
    const corners: [number, number][] = [[-4, -2], [4, -2], [4, 2], [-4, 2]];
    corners.forEach(([x, z], index) => {
      const [nx, nz] = corners[(index + 1) % 4];
      points.push(x, 0, z, x, 2.4, z);
      for (let y = 0; y <= 2.4; y += .4) points.push(x, y, z, nx, y, nz);
      for (let i = 1; i < 8; i++) points.push(x + (nx - x) * i / 8, 0, z + (nz - z) * i / 8, x + (nx - x) * i / 8, 2.4, z + (nz - z) * i / 8);
    });
    return new Float32Array(points);
  }, []);
  return (
    <lineSegments position={[site.x, 0, site.z]} rotation-y={site.turn}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[lines, 3]} /></bufferGeometry>
      <lineBasicMaterial color="#1f7d63" transparent opacity={.75} />
    </lineSegments>
  );
}

function Tricolour({ moving }: { moving: boolean }) {
  const flag = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (moving && flag.current) flag.current.rotation.y = Math.sin(clock.elapsedTime * 1.6) * .22; });
  return (
    <group position={[-9, 0, 20.4]}>
      <mesh position={[0, 4.5, 0]} material={TOON_POLE}><cylinderGeometry args={[.09, .12, 9, 6]} /></mesh>
      <group ref={flag} position={[0, 8.2, 0]}>
        {["#ff8f2b", "#fffdf6", "#2b8a3e"].map((color, index) => (
          <mesh key={color} position={[1.3, .45 - index * .45, 0]}><boxGeometry args={[2.5, .45, .06]} /><meshBasicMaterial color={color} /></mesh>
        ))}
      </group>
    </group>
  );
}
const TOON_POLE = new THREE.MeshToonMaterial({ color: "#e8e6df", gradientMap: TOON_STEPS });

export function Campus({ layout, path, detail, moving }: { layout: CampusLayout; path: TrackPath; detail: "high" | "low"; moving: boolean }) {
  const low = detail === "low";
  const ground = useMemo(() => groundTexture(path, low ? 2048 : 3584), [path, low]);
  const items = useMemo(() => scatter(layout, path, low ? .55 : 1), [layout, path, low]);
  const signs = useMemo(() => ({
    emblem: emblemTexture(),
    gate: emblemTexture(true),
    screen: signTexture("YUVAAN 2K27", "#e32624", "#ffd52a", 512, 160),
    stand: signTexture("YUVAAN  ★  2K27", "#ffd52a", "#a91418", 768, 64),
  }), []);
  useEffect(() => () => ground.dispose(), [ground]);
  useEffect(() => () => Object.values(signs).forEach((texture) => texture.dispose()), [signs]);

  const width = BOARD.right - BOARD.left;
  const depth = BOARD.front - BOARD.back;
  const middle = (BOARD.front + BOARD.back) / 2;

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, middle]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshToonMaterial map={ground} gradientMap={TOON_STEPS} />
      </mesh>
      {([["#8a6844", 2, 0], ["#c89b63", 1.4, 2], ["#fff1d7", .8, 3.4], ["#e32624", 1.6, 4.2]] as const).map(([color, height, drop]) => (
        <mesh key={color} position={[0, -.03 - drop - height / 2, middle]}>
          <boxGeometry args={[width + (drop > 3 ? 3 : 0), height, depth + (drop > 3 ? 3 : 0)]} />
          <meshToonMaterial color={color} gradientMap={TOON_STEPS} />
        </mesh>
      ))}

      <Model kit={backdrop} site={ORIGIN} />
      <Model kit={academicBlock} site={CAMPUS.academic}>
        <mesh position={[4.2, 1.3, 21]} castShadow material={TOON_POLE}><boxGeometry args={[3.2, 2.6, .5]} /></mesh>
        <Sign texture={signs.emblem} size={[2.6, 2.5]} position={[4.2, 1.32, 21.27]} />
        <Tricolour moving={moving} />
      </Model>
      <Model kit={greenHostel} site={CAMPUS.green} />
      <Model kit={creamHostel} site={CAMPUS.cream} />
      <Model kit={entranceGate} site={CAMPUS.gate}>
        <Sign texture={signs.gate} size={[11.2, 1.3]} position={[0, 8.65, 1.53]} />
        <Sign texture={signs.gate} size={[11.2, 1.3]} position={[0, 8.65, -1.53]} turn={Math.PI} />
      </Model>
      <Model kit={concertStage} site={CAMPUS.stage}>
        <Sign texture={signs.screen} size={[11, 3.4]} position={[0, 4.4, -2.82]} />
        <StageLights moving={moving} />
      </Model>
      <Model kit={stand} site={CAMPUS.stand}>
        <Sign texture={signs.stand} size={[STAND_LENGTH * .8, .8]} position={[0, 4.68, -.08]} />
        <Sign texture={signs.stand} size={[STAND_LENGTH * .7, 1]} position={[0, 2.2, -2.38]} turn={Math.PI} />
      </Model>
      <Model kit={staffQuarters} site={CAMPUS.quarters} />
      <Model kit={pavilion} site={CAMPUS.pavilion} />
      <CricketNets site={CAMPUS.nets} />

      {(["shade", "pine", "palm", "bush", "lamp", "car", "barrier", "tyres", "kerb", "feather"] as const).map((name) => (
        <Props key={name} name={name} items={items[name]} shadow={name !== "kerb"} />
      ))}
      <Crowd items={items.person} moving={moving} />
    </group>
  );
}

const ORIGIN: Site = { x: 0, z: 0, turn: 0, size: 1 };
const stand = () => grandstand(STAND_LENGTH);
const backdrop = () => hills(27);
