"use client";

import { useMemo, useEffect, type ReactNode } from "react";
import * as THREE from "three";
import { Outlines } from "@react-three/drei";
import type { Point } from "./collection";

// Screen-space silhouettes follow the actual mesh and stay narrow as the camera moves.
export function PickableEdge({active,color}:{active:boolean;color:string}) {
  return <>
    <Outlines thickness={active?5:4} color={color} opacity={active?.2:.12} transparent toneMapped={false}/>
    <Outlines thickness={active?2:1.5} color={color} opacity={active?1:.85} transparent toneMapped={false}/>
  </>;
}

export function Box({ pos = [0,0,0], size, color = "#57544e", rotation = [0,0,0], metal = 0, roughness = .75, texture, glow = false, highlighted = false, edgeColor }: { pos?: Point; size: Point; color?: string; rotation?: Point; metal?: number; roughness?: number; texture?: THREE.Texture; glow?: boolean; highlighted?:boolean; edgeColor?:string }) {
  return <mesh position={pos} rotation={rotation} castShadow receiveShadow>
    <boxGeometry args={size}/>
    <meshStandardMaterial color={color} metalness={metal} roughness={roughness} map={texture} emissive={glow ? color : "#000000"} emissiveIntensity={glow ? .55 : 0}/>
    {edgeColor&&<PickableEdge active={highlighted} color={edgeColor}/>}
  </mesh>;
}
export function Cylinder({ pos = [0,0,0], radius, height, color = "#33332e", rotation = [0,0,0], metal = 0, top, segments = 24 }: { pos?: Point; radius: number; height: number; color?: string; rotation?: Point; metal?: number; top?: number; segments?: number }) {
  return <mesh position={pos} rotation={rotation} castShadow receiveShadow><cylinderGeometry args={[top ?? radius,radius,height,segments]}/><meshStandardMaterial color={color} roughness={.55} metalness={metal}/></mesh>;
}
export function Cable({ points, color = "#242422", radius = .017 }: { points: Point[]; color?: string; radius?: number }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))), 34,radius,6,false), [points,radius]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry}><meshStandardMaterial color={color} roughness={.85}/></mesh>;
}
export function Stand({ a,b,radius=.025,color="#777d7b" }: {a:Point;b:Point;radius?:number;color?:string}) {
  const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
  return <mesh position={a.map((x,i)=>(x+b[i])/2) as Point} quaternion={quaternion} castShadow><cylinderGeometry args={[radius,radius,v.length(),8]}/><meshStandardMaterial color={color} metalness={.65} roughness={.35}/></mesh>;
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
    const grille=makeTexture((c,w,h)=>{c.fillStyle="#383732";c.fillRect(0,0,w,h);for(let y=0;y<h;y+=5)for(let x=0;x<w;x+=5){c.fillStyle=(x+y)%2?"#6c6960":"#292925";c.fillRect(x,y,3,3);}},128,128);
    return {wood,floor,wall,rug,grille};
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

export function Amp({pos,texture}: {pos:Point;texture:THREE.Texture}) {
  return <group position={pos}><Box pos={[0,.58,0]} size={[.97,1.16,.44]} color="#252626"/><Box pos={[0,.5,.231]} size={[.86,.83,.026]} color="#bdb4a6" texture={texture}/><Box pos={[0,1.01,.235]} size={[.87,.17,.026]} color="#968876"/>
    {Array.from({length:9},(_,i)=><Cylinder key={i} pos={[-.36+i*.09,1.02,.27]} radius={.025} height={.03} color="#222525" rotation={[Math.PI/2,0,0]}/>)}
    <Box pos={[0,1.19,0]} size={[.28,.035,.14]} color="#20201e"/><Box pos={[0,.075,.24]} size={[.95,.05,.03]} color="#4a4a45"/>
  </group>;
}

export function Guitar({pos,color="#85433b",bass=false,rotation=[0,0,-.16]}:{pos:Point;color?:string;bass?:boolean;rotation?:Point}) {
  const body=useMemo(()=>{
    const s=new THREE.Shape();s.moveTo(-.16,.3);s.bezierCurveTo(-.41,.28,-.37,.07,-.25,-.03);s.bezierCurveTo(-.42,-.16,-.31,-.48,0,-.46);s.bezierCurveTo(.31,-.48,.42,-.16,.25,-.03);s.bezierCurveTo(.38,.1,.30,.29,.17,.3);s.lineTo(.095,.15);s.lineTo(-.095,.15);s.closePath();
    return new THREE.ExtrudeGeometry(s,{depth:.085,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,steps:1,curveSegments:20});
  },[]);
  useEffect(()=>()=>body.dispose(),[body]);
  return <group position={pos} rotation={rotation}>
    <mesh geometry={body} position={[0,.52,0]} castShadow><meshStandardMaterial color={color} roughness={.38} metalness={.08}/></mesh>
    <Box pos={[0,.5,.112]} size={[.27,.36,.012]} color="#e0d6ba" rotation={[0,0,.12]}/>
    <Box pos={[0,1.08,.035]} size={[.105,bass?1.12:.93,.08]} color="#93764e"/>
    <Box pos={[0,1.08,.085]} size={[.093,bass?1.12:.93,.021]} color="#493b2d"/>
    <Box pos={[.018,bass?1.73:1.62,.03]} size={[.17,.25,.085]} color="#ae8d58" rotation={[0,0,.13]}/>
    {Array.from({length:bass?4:6},(_,i)=><group key={i}><Stand a={[-.035+i*(bass?.023:.014),.32,.125]} b={[-.035+i*(bass?.023:.014),bass?1.79:1.67,.125]} radius={.002} color="#c3bcac"/><Cylinder pos={[i%2===0?-.092:.12,(bass?1.65:1.54)+Math.floor(i/2)*.078,.06]} radius={.023} height={.035} color="#999b95" rotation={[0,0,Math.PI/2]} metal={.6}/></group>)}
    {Array.from({length:12},(_,i)=><Box key={i} pos={[0,.70+i*.066,.103]} size={[.095,.006,.008]} color="#b2a99c" metal={.4}/>)}
    {[.44,.60].map(y=><Box key={y} pos={[0,y,.125]} size={[.15,.041,.023]} color="#282927"/>)}
    <Box pos={[0,.34,.13]} size={[.16,.04,.035]} color="#b9b7ae" metal={.9}/>
    {[.22,.28].map((x,i)=><Cylinder key={x} pos={[x,.42-i*.075,.12]} radius={.035} height={.025} rotation={[Math.PI/2,0,0]} color="#22221f"/>)}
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

export function Drumkit({pos}: {pos:Point}) {
  return <group position={pos}>
    <Cylinder pos={[0,.46,.20]} radius={.44} height={.53} color="#837767" rotation={[Math.PI/2,0,0]} top={.44}/>
    <Cylinder pos={[0,.46,.481]} radius={.415} height={.025} color="#ded5bd" rotation={[Math.PI/2,0,0]}/>
    {[[-.36,1.02,.04], [.24,1.06,-.08], [.64,.60,.06],[-.66,.65,-.28]].map((p,i)=><group key={i} position={p as Point}><Cylinder radius={i>1?.27:.21} height={i===2?.50:.24} color={i===3?"#a5a39b":"#8e7966"}/><Cylinder pos={[0,i===2?.26:.125,0]} radius={i>1?.28:.22} height={.025} color="#e6dfca"/>{Array.from({length:8},(_,j)=>{const a=j*Math.PI/4;return <Stand key={j} a={[Math.cos(a)*.22,-.09,Math.sin(a)*.22]} b={[Math.cos(a)*.22,.11,Math.sin(a)*.22]} radius={.009}/>;})}</group>)}
    {[[ -.69,1.55,.18],[.64,1.61,-.08],[.02,1.48,-.54]].map((p,i)=><group key={i} position={p as Point}><Cylinder radius={i===2?.24:.36} top={i===2?.24:.36} height={.025} color="#b4a071" metal={.7}/><Cylinder pos={[0,.022,0]} radius={.07} height={.05} color="#b6a16d" metal={.75}/><Stand a={[0,-p[1]+.05,0]} b={[0,.025,0]} radius={.018}/>{[0,1,2].map(j=><Stand key={j} a={[0,-p[1]+.26,0]} b={[Math.cos(j*2.094)*.24,-p[1]+.02,Math.sin(j*2.094)*.24]} radius={.014}/>)}</group>)}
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

export function Plant({pos,small=false}:{pos:Point;small?:boolean}) {
  const scale=small?.57:1;
  return <group position={pos} scale={scale}>
    <Cylinder pos={[0,.17,0]} radius={.24} top={.28} height={.34} color="#8e6751"/><Cylinder pos={[0,.35,0]} radius={.25} height={.025} color="#39352d"/>
    {Array.from({length:12},(_,i)=>{const a=i*2.399, r=.17+(i%4)*.10, y=.59+(i%6)*.095;const x=Math.cos(a)*r,z=Math.sin(a)*r;return <group key={i}><Stand a={[0,.35,0]} b={[x,y,z]} radius={.009} color="#53684b"/><mesh position={[x,y,z]} rotation={[.5,a,.20]} scale={[.13,.24,.025]} castShadow><sphereGeometry args={[1,10,6]}/><meshStandardMaterial color={["#536749","#68785a","#435940"][i%3]} roughness={.9}/></mesh></group>;})}
  </group>;
}

export function Headphones({pos,rotation=[0,0,0]}:{pos:Point;rotation?:Point}) {
  return <group position={pos} rotation={rotation}><mesh rotation={[0,0,0]}><torusGeometry args={[.16,.026,8,30,Math.PI]}/><meshStandardMaterial color="#303330" roughness={.75}/></mesh>{[-.15,.15].map(x=><group key={x}><Box pos={[x,-.045,0]} size={[.055,.10,.055]} color="#9b978a"/><mesh position={[x,-.12,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.095,.095,.075,20]}/><meshStandardMaterial color="#282a28" roughness={.65}/></mesh><mesh position={[x*.80,-.12,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.079,.079,.025,20]}/><meshStandardMaterial color="#625e56" roughness={.9}/></mesh></group>)}</group>;
}
