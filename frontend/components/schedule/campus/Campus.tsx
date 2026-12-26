"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TrackPath } from "../trackPath";
import { academicBlock, concertStage, creamHostel, entranceGate, grandstand, greenHostel, pavilion, staffQuarters } from "./buildings";
import { emblemTexture, groundTexture, pondShape, signTexture, waveTexture } from "./ground";
import { INK, type Kit, load, SOLID } from "./kit";
import { BOARD, CAMPUS, type CampusLayout, type Site, STAND_LENGTH } from "./layout";
import { type Placement, type PropName, PROPS, scatter, TREES } from "./scenery";

const PLACE = new THREE.Object3D();
const TINT = new THREE.Color();

export function Props({ name, items, material = SOLID, shadow = true }: { name: PropName; items: Placement[]; material?: THREE.Material; shadow?: boolean }) {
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

  return items.length ? <instancedMesh key={items.length} ref={mesh} args={[geometry, material, items.length]} castShadow={shadow} receiveShadow={!material.alphaTest && !material.transparent} /> : null;
}

function Model({ kit, site, children }: { kit: () => Kit; site: Site; children?: React.ReactNode }) {
  const [solid, ink] = useMemo(() => {
    const built = kit();
    return [built.geometry(), built.ink()];
  }, [kit]);
  useEffect(() => () => { solid.dispose(); ink.dispose(); }, [solid, ink]);

  return (
    <group position={[site.x, 0, site.z]} rotation-y={site.turn} scale={site.size}>
      <mesh geometry={solid} material={SOLID} castShadow receiveShadow />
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
      <mesh position={[0, 4.5, 0]} material={POLE}><cylinderGeometry args={[.09, .12, 9, 6]} /></mesh>
      <group ref={flag} position={[0, 8.2, 0]}>
        {["#ff8f2b", "#fffdf6", "#2b8a3e"].map((color, index) => (
          <mesh key={color} position={[1.3, .45 - index * .45, 0]}><boxGeometry args={[2.5, .45, .06]} /><meshBasicMaterial color={color} /></mesh>
        ))}
      </group>
    </group>
  );
}
const POLE = new THREE.MeshStandardMaterial({ color: "#d8d6cf", roughness: .5 });

function Pond({ moving }: { moving: boolean }) {
  const surface = useRef<THREE.MeshStandardMaterial>(null);
  const geometry = useMemo(() => pondShape(), []);
  const waves = useMemo(() => {
    const texture = waveTexture();
    texture.repeat.set(.09, .09);
    return texture;
  }, []);
  useEffect(() => () => { geometry.dispose(); waves.dispose(); }, [geometry, waves]);
  useFrame(({ clock }) => {
    if (moving) surface.current?.normalMap?.offset.set(clock.elapsedTime * .012, clock.elapsedTime * .02);
  });
  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2} position={[0, .05, 0]} receiveShadow>
      <meshStandardMaterial ref={surface} color="#3b5a4a" roughness={.1} metalness={.3} envMapIntensity={1.5} normalMap={waves} normalScale={[.35, .35]} />
    </mesh>
  );
}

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
  const [turf, field] = useMemo(() => {
    const grain = load("grass.webp", true);
    grain.colorSpace = THREE.NoColorSpace;
    const grass = (parameters: THREE.MeshStandardMaterialParameters) => {
      const material = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .7, ...parameters });
      material.onBeforeCompile = (shader) => {
        shader.uniforms.grain = { value: grain };
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec2 vPlot;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlot = (modelMatrix * vec4(position, 1.)).xz;");
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", "#include <common>\nuniform sampler2D grain;\nvarying vec2 vPlot;")
          .replace("#include <map_fragment>", `#include <map_fragment>
            float fine = texture2D(grain, vPlot / 5.3).r;
            float broad = texture2D(grain, vPlot.yx / 31.).r;
            float wide = texture2D(grain, vPlot / 113.).r;
            diffuseColor.rgb *= clamp(pow(fine * 1.8, 2.2) * .55 + pow(broad * 1.8, 2.) * .3 + pow(wide * 1.8, 2.) * .22, .3, 1.5);`);
      };
      return material;
    };
    return [grass({ map: ground }), grass({ color: "#6d8a43" })];
  }, [ground]);
  const leaves = useMemo(() => {
    const material = new THREE.MeshStandardMaterial({ map: load("trees.webp"), alphaTest: .3, side: THREE.DoubleSide, roughness: .9 });
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;");
    };
    return material;
  }, []);
  useEffect(() => () => { ground.dispose(); turf.dispose(); field.dispose(); }, [ground, turf, field]);
  useEffect(() => () => { leaves.map?.dispose(); leaves.dispose(); }, [leaves]);
  useEffect(() => () => Object.values(signs).forEach((texture) => texture.dispose()), [signs]);

  const width = BOARD.right - BOARD.left;
  const depth = BOARD.front - BOARD.back;
  const middle = (BOARD.front + BOARD.back) / 2;

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, middle]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <primitive object={turf} attach="material" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -.12, 0]} material={field}><circleGeometry args={[900, 48]} /></mesh>
      <Pond moving={moving} />

      <Model kit={academicBlock} site={CAMPUS.academic}>
        <mesh position={[4.2, 1.3, 21]} castShadow material={POLE}><boxGeometry args={[3.2, 2.6, .5]} /></mesh>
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

      {[...TREES, "bush" as const].map((name) => <Props key={name} name={name} items={items[name]} material={leaves} />)}
      {(["palm", "lamp", "car", "barrier", "tyres", "kerb", "feather"] as const).map((name) => (
        <Props key={name} name={name} items={items[name]} shadow={name !== "kerb"} />
      ))}
      <Crowd items={items.person} moving={moving} />
    </group>
  );
}

const stand = () => grandstand(STAND_LENGTH);
