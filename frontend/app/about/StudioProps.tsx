"use client";

import { useMemo, useEffect, type ReactNode } from "react";
import * as THREE from "three";
import { Outlines } from "@react-three/drei";
import type { Point } from "./collection";

export function PickableEdge({active,color}:{active:boolean;color:string}) {
  return <>
    <Outlines thickness={active?5:4} color={color} opacity={active?.2:.12} transparent toneMapped={false}/>
    <Outlines thickness={active?2:1.5} color={color} opacity={active?1:.85} transparent toneMapped={false}/>
  </>;
}

export function Box({ pos = [0,0,0], size, color = "#57544e", rotation = [0,0,0], metal = 0, roughness = .75, texture, glow = false, highlighted = false, edgeColor, shadow = true }: { shadow?: boolean; pos?: Point; size: Point; color?: string; rotation?: Point; metal?: number; roughness?: number; texture?: THREE.Texture; glow?: boolean|number; highlighted?:boolean; edgeColor?:string }) {
  return <mesh position={pos} rotation={rotation} castShadow={shadow} receiveShadow>
    <boxGeometry args={size}/>
    <meshStandardMaterial color={color} metalness={metal} roughness={roughness} map={texture} emissive={glow ? color : "#000000"} emissiveIntensity={glow === true ? .55 : Number(glow)}/>
    {edgeColor&&<PickableEdge active={highlighted} color={edgeColor}/>}
  </mesh>;
}
export function Cylinder({ pos = [0,0,0], radius, height, color = "#33332e", rotation = [0,0,0], metal = 0, top, segments = 24 }: { pos?: Point; radius: number; height: number; color?: string; rotation?: Point; metal?: number; top?: number; segments?: number }) {
  return <mesh position={pos} rotation={rotation} castShadow receiveShadow><cylinderGeometry args={[top ?? radius,radius,height,segments]}/><meshStandardMaterial color={color} roughness={.55} metalness={metal}/></mesh>;
}
export function Cable({ points, color = "#242422", radius = .017 }: { points: Point[]; color?: string; radius?: number }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))), 34,radius,6,false), [points,radius]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh receiveShadow geometry={geometry}><meshStandardMaterial color={color} roughness={.85}/></mesh>;
}
export function Stand({ a,b,radius=.025,color="#777d7b" }: {a:Point;b:Point;radius?:number;color?:string}) {
  const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
  return <mesh receiveShadow position={a.map((x,i)=>(x+b[i])/2) as Point} quaternion={quaternion} castShadow><cylinderGeometry args={[radius,radius,v.length(),8]}/><meshStandardMaterial color={color} metalness={.65} roughness={.35}/></mesh>;
}

export function makeTexture(draw: (c:CanvasRenderingContext2D,w:number,h:number)=>void, width=512,height=512) {
  const canvas=document.createElement("canvas"); canvas.width=width; canvas.height=height;
  const c=canvas.getContext("2d")!; draw(c,width,height);
  const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace; texture.anisotropy=4; return texture;
}
function seededRandom(initial:number) {let seed=initial;return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};}
export function useTextures() {
  const textures = useMemo(()=>{
    const rnd=seededRandom(73);
    const wood=makeTexture((c,w,h)=>{
      c.fillStyle="#977654"; c.fillRect(0,0,w,h);
      for(let i=0;i<500;i++){ const y=rnd()*h; c.strokeStyle=i%3?"rgba(58,35,18,.14)":"rgba(232,197,143,.18)";c.lineWidth=.5+rnd()*2; c.beginPath();c.moveTo(0,y); c.bezierCurveTo(w*.3,y+8*rnd(),w*.8,y-10*rnd(),w,y);c.stroke(); }
      for(let i=0;i<2200;i++){c.fillStyle="rgba(46,27,14,.08)";c.fillRect(rnd()*w,rnd()*h,2+rnd()*20,1);}
    });
    const floor=makeTexture((c,w,h)=>c.drawImage(wood.image,0,0,w,h),1024,1024);
    floor.wrapS=floor.wrapT=THREE.RepeatWrapping;floor.repeat.set(2.2,2.2);
    const wall=makeTexture((c,w,h)=>{
      c.fillStyle="#adb0a4";c.fillRect(0,0,w,h);
      for(let i=0;i<13000;i++){c.fillStyle=i%2?"rgba(66,70,58,.035)":"rgba(255,255,240,.05)";c.fillRect(rnd()*w,rnd()*h,2,2);}
    });
    const rug=makeTexture((c,w,h)=>{
      c.fillStyle="#643735";c.fillRect(0,0,w,h);
      c.fillStyle="#a77955";c.fillRect(10,10,w-20,h-20);c.fillStyle="#4f4844";c.fillRect(20,20,w-40,h-40);c.fillStyle="#7f4741";c.fillRect(38,38,w-76,h-76);
      for(let y=42;y<h-38;y+=22)for(let x=42;x<w-38;x+=22){c.fillStyle=(x+y)%4?"#b79b70":"#c3ad84";c.beginPath();c.moveTo(x,y-8);c.lineTo(x+7,y);c.lineTo(x,y+8);c.lineTo(x-7,y);c.fill();c.fillStyle="#4d5a51";c.fillRect(x-2,y-2,4,4);}
      c.strokeStyle="#d0b07c";c.lineWidth=2;for(let i=0;i<5;i++)c.strokeRect(8+i*5,8+i*5,w-16-i*10,h-16-i*10);
      for(let i=0;i<16000;i++){c.fillStyle=i%2?"rgba(0,0,0,.04)":"rgba(255,255,255,.04)";c.fillRect(rnd()*w,rnd()*h,2,1);}
    },512,768);
    return {wood,floor,wall,rug};
  },[]);
  useEffect(()=>{
    let cancelled=false;
    const loader=new THREE.TextureLoader();
    const maps=[
      ["/about/materials/wood_table_001.jpg",textures.wood,"brightness(1.65) saturate(.72)"],
      ["/about/materials/wood_floor_worn.jpg",textures.floor,"saturate(.78)"],
      ["/about/materials/painted_plaster_wall.jpg",textures.wall,"saturate(.65)"],
    ] as const;
    maps.forEach(([path,texture,filter])=>loader.load(path,map=>{
      if(!cancelled){
        const canvas=texture.image as HTMLCanvasElement;
        const ctx=canvas.getContext("2d");
        if(ctx){ctx.filter=filter;ctx.drawImage(map.image,0,0,canvas.width,canvas.height);ctx.filter="none";}
        texture.needsUpdate=true;
      }
      map.dispose();
    }));
    return ()=>{cancelled=true;Object.values(textures).forEach(t=>t.dispose());};
  },[textures]);
  return textures;
}
export type Textures=ReturnType<typeof useTextures>;

export function Monitor({ pos }: {pos:Point}) {
  return <group position={pos}><Box size={[.5,.8,.43]} color="#242826"/><Box pos={[0,0,.22]} size={[.43,.72,.025]} color="#303330"/>
    {[{y:.23,r:.075},{y:-.11,r:.17}].map(({y,r})=><group key={y}><Cylinder pos={[0,y,.245]} radius={r+.035} height={.025} color="#141715" rotation={[Math.PI/2,0,0]}/><Cylinder pos={[0,y,.267]} radius={r} height={.023} color="#aaa89a" rotation={[Math.PI/2,0,0]} top={r*.62}/><Cylinder pos={[0,y,.286]} radius={r*.25} height={.02} color="#3f403b" rotation={[Math.PI/2,0,0]}/></group>)}
    <Box pos={[.16,-.33,.24]} size={[.025,.014,.008]} color="#c3d79c" glow/>
  </group>;
}

export function Keyboard({pos,width=1.2,rotation=[0,0,0]}:{pos:Point;width?:number;rotation?:Point}) {
  const keys=20; const keyW=width*.88/keys;
  return <group position={pos} rotation={rotation}><Box size={[width,.12,.48]} color="#292c2b"/><Box pos={[0,.069,-.1]} size={[width*.92,.017,.22]} color="#4e514d"/>
    {Array.from({length:keys},(_,i)=><group key={i}><Box pos={[-width*.44+keyW/2+i*keyW,.082,.112]} size={[keyW*.94,.034,.21]} color="#dfded3"/>{i%7!==2&&i%7!==6&&i<keys-1&&<Box pos={[-width*.44+keyW+i*keyW,.11,.057]} size={[keyW*.55,.055,.12]} color="#171a18"/>}</group>)}
    {Array.from({length:10},(_,i)=><Cylinder key={i} pos={[-width*.40+i*width*.08,.101,-.1]} radius={.019} height={.037} color="#1a1d1b"/>)}
    <Box pos={[width*.30,.087,-.18]} size={[.13,.015,.04]} color="#a5ba94" glow/>
  </group>;
}

export function Pedal({pos,color,rotation=0}:{pos:Point;color:string;rotation?:number}) {
  return <group position={pos} rotation={[0,rotation,0]}><Box size={[.22,.075,.31]} color={color}/><Cylinder pos={[0,.056,.075]} radius={.035} height={.035} color="#a6a39a" metal={.8}/>{[-.06,.06].map(x=><Cylinder key={x} pos={[x,.052,-.085]} radius={.025} height={.025} color="#222525"/>)}<Box pos={[0,.041,-.025]} size={[.021,.006,.02]} color="#edc896" glow/></group>;
}
export function Table({pos,size,texture,children}:{pos:Point;size:[number,number];texture:THREE.Texture;children?:ReactNode}) {
  return <group position={pos}><Box pos={[0,1.39,0]} size={[size[0],.13,size[1]]} color="#ba9b79" texture={texture}/>
    {[-1,1].flatMap(x=>[-1,1].map(z=><Box key={`${x}${z}`} pos={[x*(size[0]/2-.1),.69,z*(size[1]/2-.10)]} size={[.09,1.38,.09]} color="#363a36"/>))}
    {children}</group>;
}

export function Paper({pos,rotation=0,kind="notes"}:{pos:Point;rotation?:number;kind?:"notes"|"sheet"}) {
  const texture=useMemo(()=>makeTexture((c,w,h)=>{
    c.fillStyle=kind==="notes"?"#e6dcc2":"#d6d0bf";c.fillRect(0,0,w,h);
    c.fillStyle="#918570";c.font="bold 20px Arial";c.fillText(kind==="notes"?"SESSION NOTES":"TRACK LIST",22,32);
    c.strokeStyle="#8d887b";c.lineWidth=1;
    for(let i=0;i<12;i++){c.beginPath();c.moveTo(20,55+i*24);c.lineTo(w-20,55+i*24);c.stroke();}
    c.strokeStyle="#605f56";c.lineWidth=3;
    for(let i=0;i<8;i++){c.beginPath();c.moveTo(27,49+i*24);c.quadraticCurveTo(80,44+i*24,194+(i*79)%110,50+i*24);c.stroke();}
  },256,384),[kind]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh position={pos} rotation={[-Math.PI/2,0,rotation]} receiveShadow><planeGeometry args={[.43,.60]}/><meshStandardMaterial map={texture} roughness={.95}/></mesh>;
}

export function Headphones({pos,rotation=[0,0,0]}:{pos:Point;rotation?:Point}) {
  return <group position={pos} rotation={rotation}><mesh receiveShadow rotation={[0,0,0]}><torusGeometry args={[.16,.026,8,30,Math.PI]}/><meshStandardMaterial color="#303330" roughness={.75}/></mesh>{[-.15,.15].map(x=><group key={x}><Box pos={[x,-.045,0]} size={[.055,.10,.055]} color="#9b978a"/><mesh receiveShadow position={[x,-.12,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.095,.095,.075,20]}/><meshStandardMaterial color="#282a28" roughness={.65}/></mesh><mesh receiveShadow position={[x*.80,-.12,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.079,.079,.025,20]}/><meshStandardMaterial color="#625e56" roughness={.9}/></mesh></group>)}</group>;
}
