"use client";
import {Suspense,useSyncExternalStore} from "react";
import {Canvas} from "@react-three/fiber";
import {Environment} from "@react-three/drei";
import {readWebGLSupport,serverWebGL,subscribeWebGL} from "../webgl";
import s from "./worlds.module.css";
export default function MetalOrb({x,y}:{x:number;y:number}){
 const supported=useSyncExternalStore(subscribeWebGL,readWebGLSupport,serverWebGL);
 return <div className={s.liquidOrb} style={{left:`${x/12}%`,top:`${y/6.8}%`}} aria-hidden="true">
 {supported&&<Canvas className={s.metalCanvas} dpr={[1,1.5]} camera={{position:[0,0,3.5],fov:39}} frameloop="demand" gl={{alpha:true,antialias:true}}>
  <Suspense fallback={null}>
   <Environment files="/about/materials/studio_small_03_1k.hdr" environmentIntensity={1.3}/>
   <mesh><sphereGeometry args={[1,64,48]}/><meshStandardMaterial color="#d9d5df" metalness={1} roughness={.13}/></mesh>
  </Suspense>
 </Canvas>}
 </div>
}
