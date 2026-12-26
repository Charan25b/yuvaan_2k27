"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Solid = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

const isSolid = (node: THREE.Object3D): node is Solid =>
  node instanceof THREE.Mesh && node.material instanceof THREE.MeshStandardMaterial && !node.material.transparent && node.children.length === 0;

const keyOf = ({ material, castShadow, receiveShadow }: Solid) =>
  [material.map?.uuid, material.roughness, material.metalness, material.emissive.getHex(), material.emissiveIntensity, material.side, castShadow, receiveShadow].join();

export function Merged({ children, renderOrder = 0 }: { children: ReactNode; renderOrder?: number }) {
  const holder = useRef<THREE.Group>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const group = holder.current;
    if (!group) return;
    group.updateWorldMatrix(true, true);
    const home = group.matrixWorld.clone().invert();
    const batches = new Map<string, Solid[]>();
    group.traverse((node) => {
      if (isSolid(node)) batches.set(keyOf(node), [...(batches.get(keyOf(node)) ?? []), node]);
    });
    const built: Solid[] = [];
    const hidden: { solid: Solid; material: THREE.MeshStandardMaterial }[] = [];
    batches.forEach((solids) => {
      if (solids.length < 2) return;
      const parts = solids.map((solid) => {
        const part = solid.geometry.clone().applyMatrix4(home.clone().multiply(solid.matrixWorld));
        const { r, g, b } = solid.material.color;
        const tint = new Float32Array(part.getAttribute("position").count * 3);
        for (let i = 0; i < tint.length; i += 3) tint.set([r, g, b], i);
        return part.setAttribute("color", new THREE.BufferAttribute(tint, 3));
      });
      const geometry = mergeGeometries(parts);
      parts.forEach((part) => part.dispose());
      if (!geometry) return;
      const material = solids[0].material.clone();
      material.color.set("#ffffff");
      material.vertexColors = true;
      const mesh: Solid = new THREE.Mesh(geometry, material);
      mesh.castShadow = solids[0].castShadow;
      mesh.receiveShadow = solids[0].receiveShadow;
      mesh.raycast = () => {};
      built.push(mesh);
      solids.forEach((solid) => {
        hidden.push({ solid, material: solid.material });
        solid.material = material;
        solid.visible = false;
      });
    });
    if (built.length) group.add(...built);
    invalidate();
    return () => {
      hidden.forEach(({ solid, material }) => {
        solid.visible = true;
        solid.material = material;
      });
      built.forEach((mesh) => {
        group.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
    };
  }, [invalidate]);

  return <group ref={holder} renderOrder={renderOrder}>{children}</group>;
}
