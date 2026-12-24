"use client";
import {useCopy} from "@/components/content/ContentProvider";
import {useState} from "react";
import Link from "next/link";
import Image from "next/image";
import {Credits,Piece} from "./kit";
import {useStage} from "../motion";
import s from "./discovery.module.css";

const inputsCopy:{label:string;title:string;text:string;image:string;alt:string;readout:string;href?:string;action?:string}[]=[
  {label:"Website",title:"This website",text:"Next.js and React, built by students. Events, schedule, gallery, team and merchandise all live here.",image:"site",alt:"Home page of the Yuvaan website",readout:"NEXT 16 / REACT 19",href:"/events",action:"Browse events"},
  {label:"3D room",title:"The Sound Room",text:"The studio you walked in through. Real-time geometry, light and shadow, drawn in your browser with Three.js.",image:"studio",alt:"The interactive 3D studio on the About page",readout:"THREE.JS / R3F"},
  {label:"Game world",title:"The game world",text:"A separate project in the same repository, with its own entrance from the site header.",image:"game",alt:"Opening screen of the Yuvaan game world",readout:"PLAYABLE",href:"/game-world",action:"Enter the game"},
  {label:"Parts bin",title:"Built from parts",text:"The balloons, the television and the chrome above are 3D models rendered for these pages. Paper, metal and brick are photographed surfaces.",image:"parts",alt:"Rendered balloons and television used across the About worlds",readout:"CC0 SCANS / HDRI"},
];
export default function Discovery(){
  const inputs=useCopy(inputsCopy);
  const [active,setActive]=useState(0);
  const item=inputs[active];
  const root=useStage(s,active,({tl,first,q,from,wipe,lines})=>{
    const at=first?.55:0;
    wipe(".scan",at,{from:"top",duration:.75,ease:"power4.inOut"});
    from(".scan img",{scale:1.14,duration:1.2},at);
    tl.to(q(".segments span:first-child"),{duration:.7,scrambleText:{text:item.readout,chars:"0123456789-/",speed:.6},ease:"none"},at+.05);
    from(".bars i",{scaleY:.05,transformOrigin:"50% 100%",duration:.6,stagger:{each:.018,from:"center"}},at+.1);
    lines(".etched h2",at+.15);lines(".etched p",at+.22);from(".etched a",{x:-14,autoAlpha:0},at+.5);
    if(first){
      from(".rack",{y:120,scale:.96,autoAlpha:0,duration:1.1},0);
      from(".chrome",{y:-70,scale:.86,autoAlpha:0,duration:1.2},.15);
      from(".screw",{rotation:-220,scale:0,stagger:.06,duration:.7},.5);
      from(".inputs button",{y:18,autoAlpha:0,stagger:.05},.7);
    }
  },{".scan":"under",".etched":"leave"});
  return <section ref={root} className={s.world}>
    <div className={s.disc} style={{rotate:`${active*74}deg`}} aria-hidden="true"/>
    <div className={s.stage}>
      <h1 className={s.srOnly}>Yuvaan and technology</h1>
      <Piece src="chrome-yuvaan" className={s.chrome}/>
      <div className={s.rack}>
        <i className={s.screw}/><i className={s.screw}/><i className={s.screw}/><i className={s.screw}/>
        <div className={s.display}>
          <div className={s.scan} key={active}><Image src={`/about/project/${item.image}.webp`} alt={item.alt} width={1440} height={810} sizes="(max-width: 800px) 92vw, 56vw" priority/></div>
          <div className={s.segments} aria-hidden="true"><span key={item.readout}>{item.readout}</span><span className={s.bars}>{Array.from({length:18},(_,i)=><i key={i} style={{height:`${24+((i*37+active*53)%70)}%`}}/>)}</span></div>
        </div>
        <div className={s.controls}>
          <div className={s.dialArea}>
            <button className={s.knob} style={{rotate:`${-105+active*70}deg`}} onClick={()=>setActive((active+1)%4)} aria-label="Turn dial to next input"><i/></button>
            <div className={s.inputs} role="group" aria-label="Input">{inputs.map((x,i)=><button key={x.label} data-i={i} aria-pressed={i===active} onClick={()=>setActive(i)}><i/>{x.label}</button>)}</div>
          </div>
          <article data-rise className={s.etched} key={`e${active}`} aria-live="polite"><h2>{item.title}</h2><p>{item.text}</p>{item.href&&<Link href={item.href}>{item.action} →</Link>}</article>
          <div className={s.vents} aria-hidden="true"/>
        </div>
      </div>
    </div>
    <Credits facts={["early"]} notes={["Brushed metal: ambientCG Metal009, CC0. Chrome lettering: original 3D render lit with a Poly Haven HDRI, CC0. Screens: captures of this project."]}/>
  </section>;
}
