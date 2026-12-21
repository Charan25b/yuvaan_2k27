"use client";
import {useState} from "react";
import Link from "next/link";
import Image from "next/image";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
const pads=[["Website","Next.js · React","The main festival site is built with Next.js and React, with event, schedule, gallery and merchandise routes."],["3D worlds","Three.js · React Three Fiber","The Sound Room uses real-time meshes, lighting, camera controls and selectable physical media."],["Game world","Game experience","The festival website includes a separate game-world entry and project."],["Design & engineering","Culture and technology","The 2016 annual report documents the festival’s historical cultural, technical and sports programme."]];
export default function Discovery(){
 const [active,setActive]=useState(0);
 return <section className={s.discovery}><header><span>DISCOVERY / TECHNOLOGY</span><h1>Culture meets<br/> technology.</h1></header><div className={s.console}><div className={s.consoleTop}><span>YUVAAN / SIGNAL</span><div>{Array.from({length:23},(_,i)=><i key={i} style={{opacity:((i+active*3)%7+2)/9}}/>)}</div></div><div className={s.consoleScreen} key={active}><div className={s.techDiagram} aria-hidden="true"><span>{active===0?"NEXT.JS":active===1?"THREE.JS":active===2?"GAME":"2016"}</span><i/><span>{active===0?"REACT":active===1?"R3F":active===2?"SITE":"CULTURE"}</span><i/><span>{active===3?"TECH":"YUVAAN"}</span></div>{active<2&&<Image src={active===0?"/about/project/site.webp":"/about/project/studio.webp"} width={900} height={520} alt={active===0?"Current Yuvaan festival website":"Current interactive Sound Room scene"} className={s.projectCapture} unoptimized/>}<h2>{pads[active][1]}</h2><p>{pads[active][2]}</p>{active===2&&<Link href="/game-world">Enter game world ↗</Link>}{active===3&&<Evidence href={sources.early}/>}</div><div className={s.consolePads}>{pads.map(([name],i)=><button key={name} aria-pressed={active===i} onClick={()=>setActive(i)}><i/>{name}</button>)}</div></div></section>
}
