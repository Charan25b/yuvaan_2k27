"use client";
import {useEffect,useMemo,useState} from "react";
import * as THREE from "three";
import {penumbra} from "@/components/three/softShadows";
import {makeTexture} from "./StudioProps";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type {Point} from "./collection";

const WARM="#ffb662";
const strings:readonly [Point,Point,Point][]=[
  [[-4.85,4.52,-3.86],[-3.1,3.98,-3.8],[-1.95,4.6,-3.86]],
  [[2.45,4.6,-3.86],[3.7,4.02,-3.8],[4.88,4.55,-3.84]],
  [[4.88,4.55,-3.84],[4.86,3.96,-2.5],[4.9,4.56,-1.1]],
  [[4.9,4.56,-1.1],[4.86,3.98,.5],[4.9,4.54,2.1]],
];

let haze:THREE.CanvasTexture|null=null;
function hazeTexture(){
  return haze??=makeTexture((c,w,h)=>{
    const fall=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    fall.addColorStop(0,"#ffffff");fall.addColorStop(.12,"#ffffff90");fall.addColorStop(.4,"#ffffff24");fall.addColorStop(1,"#ffffff00");
    c.fillStyle=fall;c.fillRect(0,0,w,h);
  },128,128);
}
function Halo({pos,size,color=WARM,opacity=.6}:{pos:Point;size:number;color?:string;opacity?:number}){
  return <sprite position={pos} scale={size} raycast={()=>null}><spriteMaterial map={hazeTexture()} color={color} opacity={opacity} transparent depthWrite={false} blending={THREE.AdditiveBlending}/></sprite>;
}

function StringLights(){
  const [wire,bulbs,glow]=useMemo(()=>{
    const curves=strings.map(([a,b,c])=>new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a),new THREE.Vector3(...b),new THREE.Vector3(...c)));
    const spots=curves.flatMap(curve=>Array.from({length:7},(_,i)=>curve.getPoint((i+.5)/7)));
    const cord=[...curves.map(curve=>new THREE.TubeGeometry(curve,24,.009,5)),...spots.map(({x,y,z})=>new THREE.CylinderGeometry(.018,.018,.045,8).translate(x,y-.03,z))];
    const glass=spots.map(({x,y,z})=>new THREE.SphereGeometry(.036,12,10).scale(1,1.25,1).translate(x,y-.085,z));
    const merged=[mergeGeometries(cord),mergeGeometries(glass),new THREE.BufferGeometry().setFromPoints(spots.map(({x,y,z})=>new THREE.Vector3(x*.99,y-.085,z+.04)))] as const;
    [...cord,...glass].forEach(part=>part.dispose());
    return merged;
  },[]);
  useEffect(()=>()=>[wire,bulbs,glow].forEach(part=>part.dispose()),[wire,bulbs,glow]);
  return <>
    <mesh geometry={wire}><meshStandardMaterial color="#17130f" roughness={.8}/></mesh>
    <mesh geometry={bulbs}><meshBasicMaterial color={[3.4,2.1,.95]}/></mesh>
    <points geometry={glow} raycast={()=>null}><pointsMaterial map={hazeTexture()} color={WARM} size={.55} opacity={.42} transparent depthWrite={false} blending={THREE.AdditiveBlending}/></points>
    <pointLight position={[-3.1,3.85,-3.2]} intensity={3.6} distance={4.5} color={WARM}/>
    <pointLight position={[3.75,3.75,-1.6]} intensity={7.5} distance={6} color={WARM}/>
  </>;
}

const PENDANT:Point=[-.36,3.28,.15];
function Pendant(){
  const [x,y,z]=PENDANT;
  const [aim]=useState(()=>{const spot=new THREE.Object3D();spot.position.set(x-.1,0,z-.1);return spot;});
  return <>
    <mesh position={[x,(y+4.69)/2+.1,z]}><cylinderGeometry args={[.01,.01,4.69-y-.2,6]}/><meshStandardMaterial color="#14110e"/></mesh>
    <mesh position={[x,y+.12,z]}><cylinderGeometry args={[.07,.36,.27,40,1,true]}/><meshStandardMaterial color="#26312c" roughness={.38} metalness={.45}/></mesh>
    <mesh position={[x,y+.118,z]}><cylinderGeometry args={[.064,.352,.262,40,1,true]}/><meshStandardMaterial color="#ffe2b4" emissive="#ffb45c" emissiveIntensity={1.5} side={THREE.BackSide}/></mesh>
    <mesh position={[x,y+.27,z]}><cylinderGeometry args={[.035,.07,.07,20]}/><meshStandardMaterial color="#b08a4c" roughness={.3} metalness={.8}/></mesh>
    <mesh position={[x,y+.03,z]}><sphereGeometry args={[.075,20,16]}/><meshBasicMaterial color={[5,3.4,1.8]}/></mesh>
    <Halo pos={[x,y,z]} size={1.7} opacity={.5}/>
    <primitive object={aim}/>
    <spotLight target={aim} position={[x,y-.02,z]} angle={1.13} penumbra={.55} intensity={64} distance={12} decay={2} color="#ffc27a" castShadow shadow-mapSize={[2048,2048]} shadow-camera-near={.3} shadow-camera-far={12} shadow-radius={penumbra(1/.308,2*Math.tan(1.13),.17)} shadow-bias={-.0004} shadow-normalBias={.02}/>
  </>;
}

export function NightWindow(){
  const texture=useMemo(()=>makeTexture((c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,"#060b1c");sky.addColorStop(.55,"#13244a");sky.addColorStop(.82,"#33456b");sky.addColorStop(1,"#4c4c62");
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<150;i++){c.fillStyle=`rgba(225,235,255,${.15+rnd()*.75})`;const r=.5+rnd()*1.1;c.fillRect(rnd()*w,rnd()*h*.66,r,r);}
    const glow=c.createRadialGradient(w*.68,h*.25,8,w*.68,h*.25,150);
    glow.addColorStop(0,"#dfe8ffb0");glow.addColorStop(.2,"#9db7f050");glow.addColorStop(1,"#9db7f000");
    c.fillStyle=glow;c.fillRect(0,0,w,h);
    c.fillStyle="#eef2ff";c.beginPath();c.arc(w*.68,h*.25,23,0,Math.PI*2);c.fill();
    c.fillStyle="#c5cee433";for(const [x,y,r] of [[-7,-5,6],[6,4,8],[-3,10,4]]){c.beginPath();c.arc(w*.68+x,h*.25+y,r,0,Math.PI*2);c.fill();}
    for(const [base,rise,color,phase] of [[.76,.1,"#17223d",.6],[.86,.07,"#0b1224",2.4]] as const){
      c.fillStyle=color;c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x+=6)c.lineTo(x,h*(base-rise*(Math.sin(x/w*5+phase)*.6+Math.sin(x/w*13+phase*2)*.25+Math.sin(x/w*41)*.05)));
      c.lineTo(w,h);c.fill();
    }
    for(let i=0;i<70;i++){c.fillStyle=rnd()<.75?"#ffc774":"#cfe0ff";c.globalAlpha=.35+rnd()*.65;c.fillRect(rnd()*w,h*(.88+rnd()*.11),1.6,1.6);}
    c.globalAlpha=1;
  },768,540),[]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh position={[0,0,.063]}><planeGeometry args={[2.62,1.84]}/><meshBasicMaterial map={texture} color={[1.25,1.25,1.35]}/></mesh>;
}

export function NightLights(){
  return <>
    <ambientLight intensity={.17} color="#8fa3d8"/>
    <hemisphereLight args={["#5d76b8","#4a2f1c",.85]}/>
    <StringLights/>
    <Pendant/>
    <Halo pos={[-3.74,2.42,-2.36]} size={.8}/>
    <pointLight position={[-3.7,2.2,-2.2]} intensity={3.4} distance={3} color={WARM}/>
    <pointLight position={[-2.3,2.1,-2.45]} intensity={1.7} distance={2.4} color="#74c7ff"/>
  </>;
}
