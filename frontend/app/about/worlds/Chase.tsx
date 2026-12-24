"use client";
import {useCopy} from "@/components/content/ContentProvider";
import {useState} from "react";
import {Shot,type ArchiveId} from "./archive";
import {Credits} from "./kit";
import {usePointerDrift,useStage} from "../motion";
import s from "./chase.module.css";

const scenesCopy:{place:string;id:"outside"|"floor"|"wings";photo:ArchiveId;line:string;text:string;inset?:ArchiveId}[]=[
  {place:"Outside",id:"outside",photo:"campusDusk",line:"The lights come on.",text:"Classes are done. The main building at Bongora goes blue, and the walk to the stage starts here."},
  {place:"The floor",id:"floor",photo:"crowdRed",line:"Nobody is standing still.",text:"First night of Yuvaan 2025, seen from the stage. Bands, then dancing, then whatever the crowd wants next.",inset:"crowdHands"},
  {place:"Side stage",id:"wings",photo:"archive23Backstage",line:"The best seat isn’t a seat.",text:"Sunrise, 2023. Cultural nights ran beside the daytime competitions, and this is what they looked like from the wings.",inset:"archive23RedCrowd"},
];
export default function Chase(){
  const scenes=useCopy(scenesCopy);
  const [active,setActive]=useState(0);
  const scene=scenes[active];
  const root=useStage(s,active,({first,dir,from,wipe,lines})=>{
    wipe(".view",0,{from:dir>0?"right":"left",duration:1.05,ease:"power3.inOut"});
    from(".photo img",{scale:1.18,xPercent:5*dir,duration:1.7},.1);
    lines(".copy h2",.45,{duration:1});lines(".copy p",.6);
    from(".inset",{y:90,rotation:5*dir,autoAlpha:0,duration:1.1},.5);
    from(".stamp",{autoAlpha:0,x:16*dir},.8);
    if(first)from(".signs button",{yPercent:-60,autoAlpha:0,stagger:.09},.5);
  },{".view":"under"});
  usePointerDrift(root,(x,y)=>{root.current?.style.setProperty("--x",x.toFixed(4));root.current?.style.setProperty("--y",y.toFixed(4));});
  return <section ref={root} className={s.world} data-scene={scene.id}>
    <h1 className={s.srOnly}>Yuvaan after dark</h1>
    <div className={s.view} key={scene.id}>
      <Shot id={scene.photo} caption={false} eager sizes="100vw" className={s.photo}/>
      {scene.id==="outside"&&<Shot id={scene.photo} caption={false} sizes="100vw" className={s.wet}/>}
      <div className={s.grade} aria-hidden="true"/>
      <article className={s.copy} aria-live="polite"><h2>{scene.line}</h2><p>{scene.text}</p></article>
      {scene.inset&&<Shot id={scene.inset} className={s.inset} sizes="(max-width: 800px) 60vw, 24vw"/>}
      <p className={s.stamp}>{scene.id==="outside"?"31 Jan 2023, campus":scene.id==="floor"?"1 Mar 2025":"Yuvaan 2023"}</p>
    </div>
    <nav className={s.signs} aria-label="Places after dark">{scenes.map((x,i)=><button key={x.id} aria-pressed={active===i} onClick={()=>setActive(i)}>{x.place}</button>)}</nav>
    <Credits photos={scenes.flatMap(x=>x.inset?[x.photo,x.inset]:[x.photo])} facts={["sunrise"]} notes={["The dusk photograph shows the campus on an ordinary evening, not during the festival."]}/>
  </section>;
}
