"use client";
import {useState} from "react";
import {Evidence,sources} from "./evidence";
import {ArchivePhoto,type ArchiveId} from "./archive";
import s from "./worlds.module.css";
const performers:{name:string;year:string;description:string;photo?:ArchiveId;source?:string}[]=[
 {name:"The Malkauns Band",year:"2023",description:"Live band performance confirmed in the institute’s annual report.",photo:"night",source:sources.sunrise},
 {name:"DJ Bickx",year:"2023",description:"DJ performance confirmed in the institute’s annual report.",photo:"archive23StageConsole",source:sources.sunrise},
 {name:"Sualkuchi cultural troupe",year:"2023",description:"Regional cultural performances confirmed in the institute’s annual report.",photo:"regionalDance",source:sources.sunrise},
 {name:"Elina Chauhan",year:"2024",description:"Closed the three-day Enchanted Carnival Escapade according to the organiser’s public recap.",source:sources.recap24},
 {name:"Yuvaan 2025",year:"2025",description:"Live performance photographed on 1 March 2025. Performer identities are pending.",photo:"day1RedStage"},
];
export default function Balloons(){
 const [active,setActive]=useState(0);const performer=performers[active];
 return <section className={s.balloons}>
  <div className={s.balloonDecor} aria-hidden="true"><i/><i/><i/></div>
  <header><span>HOUSE OF BALLOONS / ON STAGE</span><h1>Headline<br/> performances</h1></header>
  <div className={s.performerArchive}>
   <article className={s.performerPrint} key={active}>
    {performer.photo?<ArchivePhoto id={performer.photo} className={s.performerPhoto}/>:<div className={s.printType}>YUVAAN<br/><b>{performer.year}</b></div>}
    <div><span>{performer.year} / STAGE ARCHIVE</span><h2>{performer.name}</h2><p>{performer.description}</p>{performer.source&&<Evidence href={performer.source}>{performer.year==="2024"?"Organiser recap":"Institute archive"}</Evidence>}</div>
   </article>
   <nav className={s.setlistStack} aria-label="Select performer">{performers.map((item,i)=><button key={item.name} aria-pressed={active===i} onClick={()=>setActive(i)}><small>STAGE / {item.year}</small><strong>{item.name}</strong><span>↗</span></button>)}</nav>
  </div>
  <small className={s.performerNote}>General stage photographs are identified by edition. Individual performer identities in those images remain unconfirmed.</small>
 </section>
}
