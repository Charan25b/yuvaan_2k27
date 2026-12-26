"use client";
import {useEffect,useMemo} from "react";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {useGLTF,useTexture} from "@react-three/drei";
import {PickableEdge} from "./StudioProps";
import type {Point} from "./collection";

export type ModelName="amp"|"amp-small"|"boombox"|"drums"|"guitar-acoustic"|"guitar-archtop"|"guitar-black"|"lamp"|"notebook"|"plant"|"succulent";
const upright:Partial<Record<ModelName,Point>>={"guitar-archtop":[0,0,Math.PI/2]};

export function Model({name,position=[0,0,0],rotation=[0,0,0],height,width,edgeColor,active=false}:{name:ModelName;position?:Point;rotation?:Point;height?:number;width?:number;edgeColor?:string;active?:boolean}){
  const {scene}=useGLTF(`/about/models/${name}.glb`);
  const parts=useMemo(()=>{
    const holder=new THREE.Group(),copy=scene.clone(true);
    holder.add(copy);
    holder.rotation.set(...(upright[name]??[0,0,0]));
    holder.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(holder,true),size=box.getSize(new THREE.Vector3()),middle=box.getCenter(new THREE.Vector3());
    const scale=width?width/size.x:(height??1)/size.y;
    const seat=new THREE.Matrix4().makeScale(scale,scale,scale).multiply(new THREE.Matrix4().makeTranslation(-middle.x,-box.min.y,-middle.z));
    const found:{geometry:THREE.BufferGeometry;material:THREE.Material|THREE.Material[];matrix:THREE.Matrix4}[]=[];
    holder.traverse(node=>{if(node instanceof THREE.Mesh)found.push({geometry:node.geometry,material:node.material,matrix:seat.clone().multiply(node.matrixWorld)});});
    return found;
  },[scene,name,height,width]);
  return <group position={position} rotation={rotation}>
    {parts.map(({geometry,material,matrix},i)=><mesh key={i} geometry={geometry} material={material} matrix={matrix} matrixAutoUpdate={false} dispose={null} castShadow receiveShadow>{edgeColor&&<PickableEdge active={active} color={edgeColor}/>}</mesh>)}
  </group>;
}

let soft:THREE.CanvasTexture|null=null;
function softTexture(){
  if(soft)return soft;
  const canvas=document.createElement("canvas");canvas.width=canvas.height=128;
  const c=canvas.getContext("2d")!,image=c.createImageData(128,128);
  const edge=(v:number)=>{const t=Math.min(1,(1-Math.abs(v/63.5-1))/.42);return t*t*(3-2*t);};
  for(let y=0;y<128;y++)for(let x=0;x<128;x++)image.data[(y*128+x)*4+3]=255*edge(x)*edge(y);
  c.putImageData(image,0,0);
  soft=new THREE.CanvasTexture(canvas);
  return soft;
}
export function Shade({pos,size,opacity=.6,rotation=[-Math.PI/2,0,0]}:{pos:Point;size:[number,number];opacity?:number;rotation?:Point}){
  return <mesh position={pos} rotation={rotation} renderOrder={1}>
    <planeGeometry args={size}/>
    <meshBasicMaterial map={softTexture()} color="#0b0705" transparent opacity={opacity} depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2}/>
  </mesh>;
}

type Patch={pos:Point;size:[number,number];opacity:number};
export function Shades({items,strength}:{items:Patch[];strength:number}){
  const geometry=useMemo(()=>mergeGeometries(items.map(({pos,size,opacity})=>{
    const patch=new THREE.PlaneGeometry(...size).rotateX(-Math.PI/2).translate(...pos);
    return patch.setAttribute("color",new THREE.Float32BufferAttribute(Array.from({length:4},()=>[1,1,1,opacity]).flat(),4));
  })),[items]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} renderOrder={1}><meshBasicMaterial map={softTexture()} color="#0b0705" vertexColors transparent opacity={strength} depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2}/></mesh>;
}

export function WallPrint({print,pos}:{print:1|2|3;pos:Point}){
  const map=useTexture(`/about/materials/print-${print}.webp`,texture=>{texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;});
  return <group position={pos}>
    <Shade pos={[.07,-.09,-.026]} size={[1.22,1.38]} rotation={[0,0,0]} opacity={.5}/>
    <mesh receiveShadow castShadow><boxGeometry args={[.87,1.02,.055]}/><meshStandardMaterial color="#1d1712" roughness={.5}/></mesh>
    <mesh receiveShadow position={[0,0,.029]}><planeGeometry args={[.80,.95]}/><meshStandardMaterial color="#e9e2d2" roughness={.9}/></mesh>
    <mesh receiveShadow position={[0,0,.031]}><planeGeometry args={[.70,.826]}/><meshStandardMaterial map={map} emissive="#ffffff" emissiveMap={map} emissiveIntensity={.22} roughness={.55}/></mesh>
  </group>;
}
