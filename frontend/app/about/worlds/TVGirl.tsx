"use client";
import {useState} from "react";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
import {ArchivePhoto,type ArchiveId} from "./archive";
const prints:{title:string;year:string;description:string;photo:ArchiveId;source?:string}[]=[
 {title:"Genesis",year:"2017",description:"The first IIITG yearbook was released at Yuvaan.",photo:"yearbook",source:sources.yearbook},
 {title:"Sunrise",year:"2023",description:"A group photograph on the Yuvaan stage.",photo:"group",source:sources.photos},
 {title:"Day one",year:"2025",description:"A group photograph from the organiser’s DAY1 archive.",photo:"day1Group"},
 {title:"On campus",year:"2025",description:"Students walking together during the festival.",photo:"day2Friends"},
 {title:"The audience",year:"2025",description:"Students gathered together in the audience.",photo:"day2Candid"},
 {title:"Awards",year:"2025",description:"Students posing with awards and the festival banner.",photo:"day2GroupAwards"},
];
export default function TVGirl(){
 const [active,setActive]=useState(0);
 const [original,setOriginal]=useState(false);
 const select=(index:number)=>{setActive(index);setOriginal(false);};
 return <section className={s.tvGirl}><header><span>WHO REALLY CARES / MEMORY ARCHIVE</span><h1>Between<br/> the moments.</h1></header><div className={s.memorySpread}><article className={s.memoryPrint} data-original={original}><span>ARCHIVE REFERENCE / {prints[active].year}</span><ArchivePhoto id={prints[active].photo} className={s.memoryPhoto}/><h2>{prints[active].title}</h2><p>{prints[active].description}</p>{prints[active].source&&<Evidence href={prints[active].source!}>View original report</Evidence>}</article><div className={s.memoryStrip}><span>ARCHIVE CONTACT STRIP</span><nav aria-label="Archive entries">{prints.map((print,i)=><button key={print.title} aria-pressed={active===i} onClick={()=>select(i)}><ArchivePhoto id={print.photo} caption={false}/><b>{print.year}</b><span>{print.title}</span></button>)}</nav><button className={s.printToggle} onClick={()=>setOriginal(!original)} aria-pressed={original}>{original?"Pink / blue print":"Original colour"}</button></div></div></section>
}
